const express = require("express");
const router = express.Router();

const {
    createEmbedding,
    getEmbeddings
} = require("../controllers/embeddingController");

router.post("/", createEmbedding);
router.get("/", getEmbeddings);

module.exports = router;