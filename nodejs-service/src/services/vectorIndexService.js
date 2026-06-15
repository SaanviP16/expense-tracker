const mongoose = require("mongoose");

/**
 * Creates a MongoDB Atlas Vector Search index on the expenseembeddings collection.
 * The index enables efficient similarity-based retrieval using cosine distance.
 * 
 * Model: Xenova/all-MiniLM-L6-v2 produces 384-dimensional embeddings.
 * Similarity: cosine (normalized vectors, range 0-1).
 *
 * NOTE: This uses the MongoDB Atlas $vectorSearch aggregation stage.
 * For local MongoDB (non-Atlas), the fallback in-memory cosine search is used.
 */
async function createVectorSearchIndex() {
    try {
        const db = mongoose.connection.db;
        if (!db) {
            console.log("⚠️  Database not connected yet, skipping vector index creation");
            return;
        }

        const collection = db.collection("expenseembeddings");

        // Check if the vector search index already exists
        const indexes = await collection.listSearchIndexes().toArray();
        const existingIndex = indexes.find(idx => idx.name === "vector_index");

        if (existingIndex) {
            console.log("✅ Vector search index 'vector_index' already exists");
            return;
        }

        // Create the Atlas Vector Search index
        await collection.createSearchIndex({
            name: "vector_index",
            type: "vectorSearch",
            definition: {
                fields: [
                    {
                        type: "vector",
                        path: "embedding",
                        numDimensions: 384,       // all-MiniLM-L6-v2 output dimension
                        similarity: "cosine"       // cosine similarity for normalized vectors
                    },
                    {
                        type: "filter",
                        path: "expenseId"
                    }
                ]
            }
        });

        console.log("✅ Vector search index 'vector_index' created successfully");

    } catch (error) {
        // Atlas Vector Search may not be available on free tier or local MongoDB
        if (error.codeName === "CommandNotSupported" ||
            error.message.includes("not supported") ||
            error.message.includes("no such command")) {
            console.log("⚠️  MongoDB Atlas Vector Search not available — using in-memory fallback");
        } else {
            console.error("⚠️  Vector index creation error:", error.message);
            console.log("   Falling back to in-memory cosine similarity search");
        }
    }
}

module.exports = { createVectorSearchIndex };
