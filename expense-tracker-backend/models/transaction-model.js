const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, "Transaction description is required"],
      trim: true,
      minlength: [3, "Description must be at least 3 characters long"],
      maxlength: [100, "Description cannot exceed 100 characters"],
    },

    amount: {
      type: Number,
      required: [true, "Transaction amount is required"],
      min: [0, "Amount cannot be negative"],
    },

    type: {
      type: String,
      required: [true, "Transaction type is required"],
      trim: true,
      enum: {
        values: ["expense", "income"],
        message: "Type must be either expense or income",
      },
    },

    category: {
      type: String,
      required: [true, "Transaction category is required"],
      trim: true,
      enum: {
        values: [
          "food",
          "transport",
          "shopping",
          "entertainment",
          "salary",
          "other",
        ],
        message: "Please provide a valid category",
      },
    },

    date: {
      type: Date,
      required: [true, "Transaction date is required"],
      default: Date.now,
    },

    image: {
      type: String,
      default: "",
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Transaction must belong to a user"],
    },
  },
  {
    timestamps: true,
  }
);

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;