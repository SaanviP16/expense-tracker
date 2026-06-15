const express = require("express");
const router = express.Router();

const {
    monthlySummary,
    highSpending,
    unusualExpenses
} = require("../controllers/analyticsController");

router.get("/monthly", monthlySummary);
router.get("/high-spending", highSpending);
router.get("/unusual", unusualExpenses);

module.exports = router;