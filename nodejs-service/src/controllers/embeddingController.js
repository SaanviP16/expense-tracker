const ExpenseEmbedding =
require("../models/ExpenseEmbedding");

const {
    getEmbedding
} = require("../services/embeddingService");

exports.createEmbedding =
async (req, res) => {

    console.log("inside create embedding");

    try {

        const {
            expenseId,
            text
        } = req.body;

        const embedding =
        await getEmbedding(text);

        console.log(
            "Embedding Length:",
            embedding.length
        );

        const result =
        await ExpenseEmbedding.create({

            expenseId,
            text,
            embedding
        });

        res.status(201).json(result);

    } catch(error) {

        res.status(500).json({
            message:error.message
        });
    }
};

exports.getEmbeddings =
async (req, res) => {

    try {

        const data =
        await ExpenseEmbedding.find();

        res.json(data);

    } catch(error) {

        res.status(500).json({
            message:error.message
        });
    }
};