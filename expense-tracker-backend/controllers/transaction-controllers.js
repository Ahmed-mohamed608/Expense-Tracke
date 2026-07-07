const Transaction = require("../models/transaction-model");

const getAllTransactions = async (req, res) => {
  try {
    let queryObj = { ...req.query };

    const excludedFields = ["page", "limit", "sort"];
    excludedFields.forEach((field) => delete queryObj[field]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(
      /\b(gt|gte|lt|lte)\b/g,
      (match) => `$${match}`
    );
    queryObj = JSON.parse(queryStr);

    queryObj.user = req.user.id;

    let query = Transaction.find(queryObj);

    if (req.query.sort) {
      query = query.sort(req.query.sort.split(",").join(" "));
    } else {
      query = query.sort("-createdAt");
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalItems = await Transaction.countDocuments(queryObj);

    query = query.skip(skip).limit(limit);

    const transactions = await query;

    res.status(200).json({
      status: "success",
      currentPage: page,
      itemsPerPage: limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      count: transactions.length,
      data: {
        transactions,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        status: "fail",
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        transaction,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

const createTransaction = async (req, res) => {
  try {
    const type = req.body.type?.toLowerCase();
    const category = req.body.category?.toLowerCase();

    const newTransaction = await Transaction.create({
      ...req.body,
      type,
      category,
      image: req.file ? req.file.filename : "",
      user: req.user.id,
    });

    res.status(201).json({
      status: "success",
      message: "Transaction added successfully",
      data: {
        transaction: newTransaction,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

const updateTransaction = async (req, res) => {
  try {
    if (req.body.type) req.body.type = req.body.type.toLowerCase();
    if (req.body.category) req.body.category = req.body.category.toLowerCase();
    if (req.file) req.body.image = req.file.filename;

    delete req.body.user;

    const updatedTransaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedTransaction) {
      return res.status(404).json({
        status: "fail",
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Transaction updated successfully",
      data: {
        transaction: updatedTransaction,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const deletedTransaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!deletedTransaction) {
      return res.status(404).json({
        status: "fail",
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Transaction deleted successfully",
      data: {
        transaction: deletedTransaction,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

const getMonthlyReport = async (req, res) => {
  try {
    const report = await Transaction.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: { year: { $year: "$date" }, month: { $month: "$date" } },
          income: { $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] } },
          expense: { $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          income: 1,
          expense: 1,
          balance: { $subtract: ["$income", "$expense"] },
          status: {
            $cond: [
              { $gte: [{ $subtract: ["$income", "$expense"] }, 0] },
              "Saved",
              "Deficit",
            ],
          },
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    res.status(200).json({
      status: "success",
      data: {
        report,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getMonthlyReport,
};