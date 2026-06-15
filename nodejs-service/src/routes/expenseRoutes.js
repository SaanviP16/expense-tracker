const express = require("express");
const router = express.Router();

const {
    createExpenseLog,
    getAllExpenseLogs,
    deleteExpense
} = require("../controllers/expenseController");

/**
 * Get all expense logs
 */
router.get("/", getAllExpenseLogs);

/**
 * Create expense log
 */
router.post("/", createExpenseLog);

/**
 * Delete expense log
 */
router.delete("/:id", deleteExpense);

module.exports = router;