const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  getProfile,
  getAllUsers,
} = require("../controllers/auth-controllers");

const { protect, restrictTo } = require("../middlewares/protect");

router.post("/signup", signup);
router.post("/login", login);

router.get("/profile", protect, getProfile);
router.get("/users", protect, restrictTo("admin"), getAllUsers);

module.exports = router;