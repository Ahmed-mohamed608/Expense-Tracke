require("dotenv").config();
const express = require("express");
const dbConnect = require("./config/db-connect");
const transactionRouter = require("./routes/transaction-routes");
const authRouter = require("./routes/auth-routes"); // NEW

const app = express();

app.use(express.json());

app.use("/uploads", express.static("uploads"));

dbConnect();

app.use("/api/auth", authRouter); // NEW
app.use("/api/transactions", transactionRouter);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});