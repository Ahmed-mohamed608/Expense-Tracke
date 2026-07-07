const express = require("express");
const router = express.Router();

const {
  getAllTransactions,
  createTransaction,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getMonthlyReport,
} = require("../controllers/transaction-controllers");

const upload = require("../middlewares/upload");
const { protect } = require("../middlewares/protect");

router.use(protect);

router.route("/monthly-report").get(getMonthlyReport);

router
  .route("/")
  .get(getAllTransactions)
  .post(upload.single("image"), createTransaction);

router
  .route("/:id")
  .get(getTransactionById)
  .patch(upload.single("image"), updateTransaction)
  .delete(deleteTransaction);

module.exports = router;