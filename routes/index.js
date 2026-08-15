const express = require("express");
const router = express.Router();

const authRouter = require("./auth");
const analyzeRouter = require("./analyze");

router.use("/", authRouter);
router.use("/", analyzeRouter);

router.get("/", (req, res) => res.render("home"));

module.exports = router;
