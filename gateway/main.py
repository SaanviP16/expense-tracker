from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
    expose_headers=["*"],
)

SPRING_URL = "http://localhost:8081"
NODE_URL = "http://localhost:5000"
@app.get("/health")
def health():
    return {"status": "Gateway is running!"}

@app.options("/{path:path}")
async def options_handler(path: str):
    return JSONResponse(
        content={},
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        }
    )

@app.post("/api/auth/register")
async def register(request: Request):
    body = await request.body()
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{SPRING_URL}/api/auth/register",
            content=body,
            headers={"Content-Type": "application/json"}
        )
    try:
        return JSONResponse(content=r.json(), status_code=r.status_code)
    except:
        return JSONResponse(content={"message": r.text}, status_code=r.status_code)

@app.post("/api/auth/login")
async def login(request: Request):
    body = await request.body()
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{SPRING_URL}/api/auth/login",
            content=body,
            headers={"Content-Type": "application/json"}
        )
    try:
        return JSONResponse(content=r.json(), status_code=r.status_code)
    except:
        return JSONResponse(content={"message": r.text}, status_code=r.status_code)

@app.get("/api/categories")
async def get_categories(request: Request):
    auth = request.headers.get("authorization", "")
    async with httpx.AsyncClient() as client:
        r = await client.get(
            f"{SPRING_URL}/api/categories",
            headers={"Authorization": auth}
        )
    return JSONResponse(content=r.json(), status_code=r.status_code)

@app.get("/api/expenses/summary")
async def summary(request: Request):
    auth = request.headers.get("authorization", "")
    async with httpx.AsyncClient() as client:
        r = await client.get(
            f"{SPRING_URL}/api/expenses/summary",
            headers={"Authorization": auth}
        )
    return JSONResponse(content=r.json(), status_code=r.status_code)

@app.get("/api/expenses/{userId}")
async def get_expenses(request: Request, userId: int):
    auth = request.headers.get("authorization", "")

    async with httpx.AsyncClient() as client:
        r = await client.get(
            f"{SPRING_URL}/api/expenses/{userId}",
            headers={"Authorization": auth}
        )

    return JSONResponse(
        content=r.json(),
        status_code=r.status_code
    )

@app.post("/api/expenses")
async def add_expense(request: Request):
    auth = request.headers.get("authorization", "")
    body = await request.json()

    async with httpx.AsyncClient() as client:

        # Step 1: Save to Spring Boot / PostgreSQL
        spring_response = await client.post(
            f"{SPRING_URL}/api/expenses",
            json=body,
            headers={
                "Authorization": auth,
                "Content-Type": "application/json"
            }
        )

        if spring_response.status_code != 200:
            return JSONResponse(
                content=spring_response.json(),
                status_code=spring_response.status_code
            )

        saved_expense = spring_response.json()

        # Step 2: Save log to Node.js / MongoDB
        mongo_payload = {
            "expenseId": saved_expense["id"],
            "userId": saved_expense["user"]["id"],
            "categoryId": saved_expense["category"]["id"],
            "categoryName": saved_expense["category"]["name"],
            "amount": float(saved_expense["amount"]),
            "description": saved_expense["description"],
            "expenseDate": saved_expense["expenseDate"]
        }

        try:
            await client.post(
                f"{NODE_URL}/api/logs",
                json=mongo_payload
            )
        except Exception as e:
            print("Mongo Log Error:", e)
            
        # Step 3: Create embedding in Node.js (AI layer)
        embedding_payload = {
            "expenseId": saved_expense["id"],
            "text": saved_expense["description"]
        }
    
        try:
           await client.post(
               f"{NODE_URL}/api/embeddings",
               json=embedding_payload
            )
        except Exception as e:
            print("Embedding Error:", e)   
        # Step 4: Save User Activity
        activity_payload = {
            "userId": saved_expense["user"]["id"],
            "action": "CREATE_EXPENSE",
            "details": (
                f"Added expense "
                f"{saved_expense['description']} "
                f"Amount: {saved_expense['amount']}"
            )
        }

        try:
            await client.post(
                f"{NODE_URL}/api/activity",
                json=activity_payload
            )
        except Exception as e:
            print("Activity Error:", e) 
        
        return JSONResponse(
            content=saved_expense,
            status_code=spring_response.status_code
        )
    
    
@app.delete("/api/expenses/{id}")
async def delete_expense(id: str, request: Request):

    auth = request.headers.get("authorization", "")

    async with httpx.AsyncClient() as client:

        # 1. Delete from Spring Boot (SQL)
        spring_res = await client.delete(
            f"{SPRING_URL}/api/expenses/{id}",
            headers={"Authorization": auth}
        )

        # 2. Delete from Node.js (MongoDB logs)
        try:
            await client.delete(
                f"{NODE_URL}/api/logs/{id}"
            )
        except Exception as e:
            print("Mongo Delete Error:", e)

        # 3. Delete embeddings
        try:
            await client.delete(
                f"{NODE_URL}/api/embeddings/{id}"
            )
        except Exception as e:
            print("Embedding Delete Error:", e)

        try:
            return JSONResponse(
                content=spring_res.json(),
                status_code=spring_res.status_code
            )
        except:
            return JSONResponse(
                content={"message": spring_res.text},
                status_code=spring_res.status_code
            )
@app.post("/api/search")
async def search(request: Request):

    body = await request.body()

    async with httpx.AsyncClient() as client:

        r = await client.post(
            "http://localhost:5000/api/search",
            content=body,
            headers={
                "Content-Type":
                "application/json"
            }
        )

    return JSONResponse(
        content=r.json(),
        status_code=r.status_code
    )