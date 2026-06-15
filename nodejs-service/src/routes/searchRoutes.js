const express = require("express");
const router = express.Router();

const {
    searchExpenses,
    compareMetrics,
    bulkEmbed
} = require("../controllers/searchController");

/**
 * @swagger
 * /api/search:
 *   post:
 *     summary: Semantic search expenses
 *     description: >
 *       Accepts a natural language query, generates a vector embedding,
 *       and performs similarity-based retrieval from MongoDB.
 *       Uses MongoDB Atlas Vector Search ($vectorSearch) when available,
 *       otherwise falls back to in-memory cosine similarity.
 *     tags: [Vector Search]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [query]
 *             properties:
 *               query:
 *                 type: string
 *                 example: "high spending on food"
 *               limit:
 *                 type: integer
 *                 default: 5
 *                 example: 5
 *               metric:
 *                 type: string
 *                 enum: [cosine, dotProduct, euclidean]
 *                 default: cosine
 *     responses:
 *       200:
 *         description: Search results with similarity scores and intent classification
 *       400:
 *         description: Query is required
 *       500:
 *         description: Server error
 */
router.post("/", searchExpenses);

/**
 * @swagger
 * /api/search/compare:
 *   post:
 *     summary: Compare similarity metrics
 *     description: >
 *       Runs the same query with all three similarity metrics
 *       (cosine, dot product, euclidean) and returns side-by-side
 *       comparison of rankings.
 *     tags: [Vector Search]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [query]
 *             properties:
 *               query:
 *                 type: string
 *                 example: "unusual expenses"
 *               limit:
 *                 type: integer
 *                 default: 5
 *     responses:
 *       200:
 *         description: Comparison of cosine, dot product, and euclidean results
 */
router.post("/compare", compareMetrics);

/**
 * @swagger
 * /api/search/bulk-embed:
 *   post:
 *     summary: Bulk generate embeddings
 *     description: >
 *       Generates embeddings for all expense logs that don't have
 *       an embedding yet. Useful for backfilling after data import.
 *     tags: [Vector Search]
 *     responses:
 *       200:
 *         description: Bulk embedding results with counts
 */
router.post("/bulk-embed", bulkEmbed);

module.exports = router;