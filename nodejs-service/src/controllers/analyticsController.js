const ExpenseLog = require("../models/ExpenseLog");

exports.monthlySummary = async (req, res) => {
    try {
        const expenses = await ExpenseLog.find();

        const summary = {};

        expenses.forEach(expense => {
            const category = expense.categoryName;

            summary[category] =
                (summary[category] || 0) + expense.amount;
        });

        res.json(summary);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

exports.highSpending = async (req, res) => {
    try {
        const expenses = await ExpenseLog.find();

        const totals = {};

        expenses.forEach(expense => {
            const category = expense.categoryName;

            totals[category] =
                (totals[category] || 0) + expense.amount;
        });

        const sorted =
            Object.entries(totals)
                .sort((a, b) => b[1] - a[1]);

        res.json(sorted);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

exports.unusualExpenses = async (req, res) => {
    try {
        const expenses = await ExpenseLog.find();

        const avg =
            expenses.reduce(
                (sum, e) => sum + e.amount,
                0
            ) / expenses.length;

        const unusual =
            expenses.filter(
                e => e.amount > avg * 2
            );

        res.json(unusual);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};