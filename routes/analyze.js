const express = require("express");
const router = express.Router();
const analyzeController = require("../controllers/analyzeController");
const { isAuthenticated } = require("../middleware/auth");

router.get("/analyze", isAuthenticated, analyzeController.getAnalyze);
router.post("/analyze", isAuthenticated, analyzeController.postAnalyze);

module.exports = router;
