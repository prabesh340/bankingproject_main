import accountModel from "../models/account.model.js";
import transactionModel from "../models/transaction.model.js";
import ledgerModel from "../models/ledger.model.js";
import mongoose from "mongoose";
import { sendTransactionEmail } from "../services/email.service.js";

const createTransaction = async (req, res) => {
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;
  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message:
        "fromAccount, toAccount, amount, and idempotencyKey are required",
    });
  }

  const fromUserAccount = await accountModel.findOne({ _id: fromAccount });
  const toUserAccount = await accountModel.findOne({ _id: toAccount });
  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({ message: "One or both accounts not found" });
  }

  const isTransactionExists = await transactionModel.findOne({
    idempotencyKey: idempotencyKey,
  });
  if (isTransactionExists) {
    if (isTransactionExists.status === "COMPLETED") {
      return res.status(200).json({
        message: "Transaction already completed",
        transaction: isTransactionExists,
      });
    }
    if (isTransactionExists.status === "PENDING") {
      return res.status(200).json({
        message: "Transaction is pending",
        transaction: isTransactionExists,
      });
    }
    if (isTransactionExists.status === "FAILED") {
      return res.status(500).json({
        message: "Transaction Processing Failed, Please try again",
        transaction: isTransactionExists,
      });
    }
    if (isTransactionExists.status === "REVERSED") {
      return res.status(500).json({
        message: "Transaction was reversed, Please try again",
      });
    }
  }

  if (
    fromUserAccount.status !== "ACTIVE" ||
    toUserAccount.status !== "ACTIVE"
  ) {
    return res.status(400).json({
      message:
        "Both fromAccount and toAccount must be active to process the transaction",
    });
  }

  const balance = await fromUserAccount.getBalance();
  if (balance < amount) {
    return res.status(400).json({
      message: `Insufficient balance. Current balance is ${balance}. Required amount is ${amount}.`,
    });
  }
  let transaction;
  try {
    const session = await mongoose.startSession();
    session.startTransaction();

    transaction = (
      await transactionModel.create(
        [{
          fromAccount,
          toAccount,
          amount,
          idempotencyKey,
          status: "PENDING",
        }],
        { session },
      )
    )[0];
    const debitLedgerEntry = await ledgerModel.create(
      [
        {
          account: fromAccount,
          amount: amount,
          transaction: transaction._id,
          type: "debit",
        },
      ],
      { session },
    );
    const creditLedgerEntry = await ledgerModel.create(
      [
        {
          account: toAccount,
          amount: amount,
          transaction: transaction._id,
          type: "credit",
        },
      ],
      { session },
    );

    await transactionModel.findOneAndUpdate(
      {
        _id: transaction._id,
      },
      {
        status: "COMPLETED",
      }, 
      { session },
    );

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    return res.status(400).json({
      message:
        "Transaction is Pending due to an some issue, Please retry after some time",
        error: error.message,
    });
  }
  await sendTransactionEmail(
    req.user.email,
    req.user.name,
    amount,
    toUserAccount._id,
  );

  res
    .status(201)
    .json({ message: "Transaction completed successfully", transaction });
};
const createSystemTransaction = async (req, res) => {
  const { toAccount, amount, idempotencyKey } = req.body;
  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "toAccount, amount, and idempotencyKey are required",
    });
  }

  const toUserAccount = await accountModel.findOne({ _id: toAccount });
  if (!toUserAccount) {
    return res.status(400).json({ message: "toAccount not found" });
  }
  const fromUserAccount = await accountModel.findOne({
    user: req.user._id,
  });
  if (!fromUserAccount) {
    return res.status(400).json({ message: "System account not found" });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  const transaction = new transactionModel({
    fromAccount: fromUserAccount._id,
    toAccount,
    amount,
    idempotencyKey,
    status: "PENDING",
  });

  const debitLedgerEntry = await ledgerModel.create(
    [
      {
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "debit",
      },
    ],
    { session },
  );

  const creditLedgerEntry = await ledgerModel.create(
    [
      {
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "credit",
      },
    ],
    { session },
  );
  transaction.status = "COMPLETED";
  await transaction.save({ session });

  await session.commitTransaction();
  session.endSession();
  return res.status(201).json({
    message: "System transaction completed successfully",
    transaction,
  });
};
export { createTransaction, createSystemTransaction };
