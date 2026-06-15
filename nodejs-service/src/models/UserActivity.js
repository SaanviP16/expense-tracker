const mongoose = require("mongoose");

const UserActivitySchema = new mongoose.Schema({

    userId: {
        type: Number,
        required: true
    },

    action: {
        type: String,
        required: true
    },

    details: {
        type: String
    },

    timestamp: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model(
    "UserActivity",
    UserActivitySchema
);