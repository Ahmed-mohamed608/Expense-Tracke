require("dotenv").config();
const express = require("express");
const cors = require("cors");
const dbConnect = require("./config/db-connect");
const transactionRouter = require("./routes/transaction-routes");
const authRouter = require("./routes/auth-routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

dbConnect();

app.use("/api/auth", authRouter);
app.use("/api/transactions", transactionRouter);

if (process.env.VERCEL !== "1") {
  const PORT = process.env.PORT || 3002;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;