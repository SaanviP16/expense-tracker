/**
 * Search Controller — Semantic Vector Search for Expenses
 * 
 * Implements two search strategies:
 *   1. MongoDB Atlas $vectorSearch (primary) — server-side ANN search, O(log n)
 *   2. In-memory cosine similarity (fallback) — for local/non-Atlas MongoDB
 *
 * Also implements intent classification to route natural-language queries
 * to the appropriate analytical handler (high spending, unusual expenses, etc.).
 *
 * Similarity metric: Cosine Similarity
 *   cos(A,B) = (A·B) / (||A|| × ||B||)
 *   Range: [-1, 1] for general vectors, [0, 1] for normalized embeddings
 */

const mongoose = require("mongoose");
const ExpenseEmbedding = require("../models/ExpenseEmbedding");
const ExpenseLog = require("../models/ExpenseLog");
const { getEmbedding } = require("../services/embeddingService");

// ─────────────────────────────────────────────
// Cosine Similarity (in-memory fallback)
// ─────────────────────────────────────────────
function cosineSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a.length !== b.length) return 0;

    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        magA += a[i] * a[i];
        magB += b[i] * b[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) return 0;

    return dot / (magA * magB);
}

// ─────────────────────────────────────────────
// Dot Product Similarity (alternative metric)
// ─────────────────────────────────────────────
function dotProductSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a.length !== b.length) return 0;

    let dot = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
    }
    return dot;
}

// ─────────────────────────────────────────────
// Euclidean Distance (alternative metric)
// ─────────────────────────────────────────────
function euclideanDistance(a, b) {
    if (!a || !b) return Infinity;
    if (a.length !== b.length) return Infinity;

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        const diff = a[i] - b[i];
        sum += diff * diff;
    }
    return Math.sqrt(sum);
}

// ─────────────────────────────────────────────
// Intent Classification
// ─────────────────────────────────────────────
// Classifies natural language queries into intent categories
// to provide smarter, more contextual search results.
const INTENT_PATTERNS = [
    {
        intent: "high_spending",
        patterns: [
            /high\s*spend/i,
            /most\s*expensive/i,
            /biggest\s*expense/i,
            /highest\s*(cost|amount|spend)/i,
            /top\s*spend/i,
            /where\s*(am|do)\s*i\s*spend\s*(the\s*)?most/i
        ]
    },
    {
        intent: "unusual",
        patterns: [
            /unusual/i,
            /abnormal/i,
            /outlier/i,
            /anomal/i,
            /unexpected/i,
            /surprising/i,
            /out\s*of\s*(the\s*)?ordinary/i
        ]
    },
    {
        intent: "recent",
        patterns: [
            /this\s*month/i,
            /this\s*week/i,
            /today/i,
            /yesterday/i,
            /recent/i,
            /latest/i,
            /last\s*\d+\s*(day|week|month)/i
        ]
    },
    {
        intent: "category_search",
        patterns: [
            /food|grocery|groceries/i,
            /transport|travel|uber|cab/i,
            /entertainment|movie|netflix/i,
            /health|medical|hospital|doctor/i,
            /rent|housing|apartment/i,
            /shopping|clothes|amazon/i,
            /utility|bill|electric|water|gas/i,
            /education|tuition|book|course/i
        ]
    }
];

function classifyIntent(query) {
    for (const { intent, patterns } of INTENT_PATTERNS) {
        for (const pattern of patterns) {
            if (pattern.test(query)) {
                return intent;
            }
        }
    }
    return "general"; // Default: pure semantic search
}

// ─────────────────────────────────────────────
// Atlas Vector Search ($vectorSearch aggregation)
// ─────────────────────────────────────────────
async function atlasVectorSearch(queryEmbedding, limit = 10) {
    const db = mongoose.connection.db;
    const collection = db.collection("expenseembeddings");

    const results = await collection.aggregate([
        {
            $vectorSearch: {
                index: "vector_index",
                path: "embedding",
                queryVector: queryEmbedding,
                numCandidates: limit * 10,  // Over-fetch for better recall
                limit: limit
            }
        },
        {
            $project: {
                expenseId: 1,
                text: 1,
                score: { $meta: "vectorSearchScore" }
            }
        }
    ]).toArray();

    return results;
}

// ─────────────────────────────────────────────
// In-Memory Fallback Search
// ─────────────────────────────────────────────
async function inMemorySearch(queryEmbedding, limit = 10, metric = "cosine") {
    const docs = await ExpenseEmbedding.find();

    const results = docs.map(doc => {
        let score;
        switch (metric) {
            case "dotProduct":
                score = dotProductSimilarity(queryEmbedding, doc.embedding);
                break;
            case "euclidean":
                // Convert distance to similarity (lower distance = higher similarity)
                score = 1 / (1 + euclideanDistance(queryEmbedding, doc.embedding));
                break;
            case "cosine":
            default:
                score = cosineSimilarity(queryEmbedding, doc.embedding);
                break;
        }

        return {
            expenseId: doc.expenseId,
            text: doc.text,
            score
        };
    });

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
}

// ─────────────────────────────────────────────
// Enrich results with full expense data
// ─────────────────────────────────────────────
async function enrichResults(results) {
    const enriched = [];

    for (const result of results) {
        // Try to find matching expense log for additional metadata
        let expenseDetails = null;

        if (result.expenseId) {
            try {
                // expenseId might be an ObjectId or a number
                expenseDetails = await ExpenseLog.findById(result.expenseId);
                if (!expenseDetails) {
                    expenseDetails = await ExpenseLog.findOne({
                        expenseId: result.expenseId
                    });
                }
            } catch (e) {
                // Silently continue if lookup fails
            }
        }

        enriched.push({
            expenseId: result.expenseId,
            text: result.text,
            similarityScore: parseFloat(result.score.toFixed(4)),
            ...(expenseDetails && {
                category: expenseDetails.categoryName,
                amount: expenseDetails.amount,
                description: expenseDetails.description,
                date: expenseDetails.expenseDate
            })
        });
    }

    return enriched;
}

// ─────────────────────────────────────────────
// Main Search Handler
// ─────────────────────────────────────────────
/**
 * POST /api/search
 * Body: { "query": "high spending on food", "limit": 5, "metric": "cosine" }
 * 
 * Accepts natural language queries, generates embedding, and performs
 * semantic similarity search against stored expense embeddings.
 */
exports.searchExpenses = async (req, res) => {
    try {
        const { query, limit = 5, metric = "cosine" } = req.body;

        if (!query) {
            return res.status(400).json({
                success: false,
                message: "Query is required"
            });
        }

        // Step 1: Classify user intent
        const intent = classifyIntent(query);
        console.log(`🔍 Query: "${query}" | Intent: ${intent} | Metric: ${metric}`);

        // Step 2: Generate query embedding
        const queryEmbedding = await getEmbedding(query);

        // Step 3: Perform vector search (Atlas or fallback)
        let results;
        let searchMethod;

        try {
            results = await atlasVectorSearch(queryEmbedding, parseInt(limit));
            searchMethod = "atlas_vector_search";
        } catch (atlasError) {
            console.log("⚠️  Atlas Vector Search unavailable, using in-memory fallback");
            results = await inMemorySearch(queryEmbedding, parseInt(limit), metric);
            searchMethod = "in_memory_cosine";
        }

        // Step 4: Enrich results with expense metadata
        const enrichedResults = await enrichResults(results);

        // Step 5: Generate intent-based insights
        const insights = await generateInsights(intent, enrichedResults);

        res.json({
            success: true,
            query,
            intent,
            searchMethod,
            similarityMetric: metric,
            resultCount: enrichedResults.length,
            insights,
            results: enrichedResults
        });

    } catch (error) {
        console.error("Search error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ─────────────────────────────────────────────
// Compare All Three Similarity Metrics
// ─────────────────────────────────────────────
/**
 * POST /api/search/compare
 * Body: { "query": "expensive food" }
 * 
 * Runs the same query with cosine, dot product, and euclidean metrics
 * and returns side-by-side comparison of rankings.
 */
exports.compareMetrics = async (req, res) => {
    try {
        const { query, limit = 5 } = req.body;

        if (!query) {
            return res.status(400).json({
                success: false,
                message: "Query is required"
            });
        }

        const queryEmbedding = await getEmbedding(query);

        const [cosineResults, dotResults, euclideanResults] = await Promise.all([
            inMemorySearch(queryEmbedding, parseInt(limit), "cosine"),
            inMemorySearch(queryEmbedding, parseInt(limit), "dotProduct"),
            inMemorySearch(queryEmbedding, parseInt(limit), "euclidean")
        ]);

        res.json({
            success: true,
            query,
            comparison: {
                cosine: {
                    description: "cos(A,B) = (A·B) / (||A|| × ||B||). Range [0,1] for normalized vectors. Best for semantic similarity regardless of magnitude.",
                    results: cosineResults
                },
                dotProduct: {
                    description: "A·B = Σ(aᵢ × bᵢ). Equivalent to cosine for normalized vectors. Faster computation.",
                    results: dotResults
                },
                euclidean: {
                    description: "d(A,B) = √Σ(aᵢ-bᵢ)². Converted to similarity via 1/(1+d). Sensitive to vector magnitude.",
                    results: euclideanResults
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ─────────────────────────────────────────────
// Intent-Based Insights Generation
// ─────────────────────────────────────────────
async function generateInsights(intent, results) {
    const insights = {
        type: intent,
        message: ""
    };

    switch (intent) {
        case "high_spending": {
            const amounts = results
                .filter(r => r.amount)
                .map(r => r.amount);
            const total = amounts.reduce((s, a) => s + a, 0);
            const max = Math.max(...amounts, 0);

            insights.message = `Found ${results.length} matching expenses. ` +
                `Total: ₹${total.toLocaleString()}. ` +
                `Highest: ₹${max.toLocaleString()}.`;
            insights.totalAmount = total;
            insights.highestAmount = max;
            break;
        }

        case "unusual": {
            const amounts = results
                .filter(r => r.amount)
                .map(r => r.amount);
            const avg = amounts.length > 0
                ? amounts.reduce((s, a) => s + a, 0) / amounts.length
                : 0;
            const outliers = results.filter(r => r.amount && r.amount > avg * 1.5);

            insights.message = `Found ${results.length} semantically similar expenses. ` +
                `Average amount: ₹${avg.toFixed(0)}. ` +
                `${outliers.length} potential outlier(s) detected (>1.5× average).`;
            insights.averageAmount = parseFloat(avg.toFixed(2));
            insights.outlierCount = outliers.length;
            break;
        }

        case "recent": {
            insights.message = `Found ${results.length} recent expense matches. ` +
                `Results sorted by semantic relevance to your query.`;
            break;
        }

        case "category_search": {
            const categories = [...new Set(results.filter(r => r.category).map(r => r.category))];
            insights.message = `Found ${results.length} expenses across categories: ${categories.join(", ") || "N/A"}.`;
            insights.categories = categories;
            break;
        }

        default:
            insights.message = `Found ${results.length} semantically relevant expenses for your query.`;
    }

    return insights;
}

// ─────────────────────────────────────────────
// Bulk Embed Existing Expense Logs
// ─────────────────────────────────────────────
/**
 * POST /api/search/bulk-embed
 * 
 * Generates embeddings for all expense logs that don't have one yet.
 * Useful for backfilling embeddings after initial data import.
 */
exports.bulkEmbed = async (req, res) => {
    try {
        // Get all expense logs
        const allLogs = await ExpenseLog.find();

        // Get already embedded expense IDs
        const existingEmbeddings = await ExpenseEmbedding.find({}, { expenseId: 1 });
        const embeddedIds = new Set(existingEmbeddings.map(e => String(e.expenseId)));

        // Filter out already embedded
        const toEmbed = allLogs.filter(log => !embeddedIds.has(String(log._id)));

        console.log(`📦 Bulk embedding: ${toEmbed.length} new logs (${embeddedIds.size} already embedded)`);

        let created = 0;
        const errors = [];

        for (const expense of toEmbed) {
            try {
                const text = `Category: ${expense.categoryName}. ` +
                    `Description: ${expense.description || "No description"}. ` +
                    `Amount: ${expense.amount} rupees.`;

                const embedding = await getEmbedding(text);

                await ExpenseEmbedding.create({
                    expenseId: expense._id,
                    text,
                    embedding
                });

                created++;
            } catch (err) {
                errors.push({
                    expenseId: expense._id,
                    error: err.message
                });
            }
        }

        res.json({
            success: true,
            message: `Bulk embedding complete`,
            totalLogs: allLogs.length,
            alreadyEmbedded: embeddedIds.size,
            newlyEmbedded: created,
            errors: errors.length > 0 ? errors : undefined
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};