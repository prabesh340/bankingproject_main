import accountModel from "../models/account.model.js";

const createAccount = async (req, res) => {
  const user = req.user;
  const account = await accountModel.create({ user: user._id });
  res.status(201).json({ message: "Account created successfully", account });
};
const getUserAccountsController = async (req, res) => {
  const user = req.user;
  const accounts = await accountModel.find({ user: user._id });
  res.status(200).json({ accounts });
};
const getAccountBalanceController = async (req, res) => {
  const user = req.user;
  const { accountId } = req.params;
  const account = await accountModel.findOne({
    _id: accountId,
    user: user._id,
  });
  if (!account) {
    return res.status(404).json({ message: "Account not found" });
  }
  const balance = await account.getBalance();
  res.status(200).json({ accountId: account._id, balance });
};
export {
  createAccount,
  getUserAccountsController,
  getAccountBalanceController,
};  
