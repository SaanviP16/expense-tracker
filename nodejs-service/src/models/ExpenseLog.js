const mongoose = require("mongoose");

const ExpenseLogSchema = new mongoose.Schema({

    expenseId: {
        type: Number,
        required: true
    },

    userId: {
        type: Number,
        required: true
    },

    categoryId: {
        type: Number,
        required: true
    },

    categoryName: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    description: {
        type: String
    },

    expenseDate: {
        type: Date,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model(
    "ExpenseLog",
    ExpenseLogSchema
);