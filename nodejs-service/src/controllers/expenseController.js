const ExpenseLog =
require("../models/ExpenseLog");

const ExpenseEmbedding =
require("../models/ExpenseEmbedding");

const {
    getEmbedding
} = require("../services/embeddingService");

/**
 * CREATE EXPENSE + STORE EMBEDDING
 */
exports.createExpenseLog =
async (req, res) => {

    try {

        const expense =
        await ExpenseLog.create(req.body);

        const text =
`Category: ${expense.categoryName}.
Description: ${expense.description}.
Amount: ${expense.amount} rupees.`;

        const embedding =
        await getEmbedding(text);

        await ExpenseEmbedding.create({
            expenseId: expense._id.toString(),
            text,
            embedding
        });

        res.status(201).json(expense);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

/**
 * GET ALL EXPENSES
 */
exports.getAllExpenseLogs =
async (req, res) => {

    try {

        const expenses =
        await ExpenseLog.find();

        res.json(expenses);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

/**
 * DELETE EXPENSE + DELETE EMBEDDING
 */
exports.deleteExpense =
async (req, res) => {

    try {

        const id = req.params.id;

        // 1. Delete expense from SQL/Mongo
        const deletedExpense =
        await ExpenseLog.findByIdAndDelete(id);

        if (!deletedExpense) {

            return res.status(404).json({
                message: "Expense not found"
            });
        }
       console.log("DELETE ID RECEIVED:", req.params.id);
        // 2. Delete embedding using correct ID
        await ExpenseEmbedding.deleteOne({
            expenseId: deletedExpense._id.toString()
        });

        res.json({
            message: "Deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};