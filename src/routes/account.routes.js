import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  createAccount,
  getUserAccountsController,
  getAccountBalanceController,
} from "../controllers/account.controller.js";

const router = express.Router();

/**
 * -POST /api/accounts/create
 * -Create a new account for the authenticated user
 */
router.post("/create", authMiddleware, createAccount);

router.get("/", authMiddleware, getUserAccountsController);

router.get("/balance/:accountId", authMiddleware, getAccountBalanceController);

export default router;
