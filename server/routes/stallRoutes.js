const express = require("express");
const router = express.Router();
const stallController = require("../controllers/stallController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.use(verifyToken, requireRole("VENDOR"));

router.get("/", stallController.getMyStall);
router.patch("/status", stallController.setMyStallStatus);

module.exports = router;
