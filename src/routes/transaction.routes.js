import  { Router } from "express";
import { authMiddleware, systemAuthMiddleware } from "../middlewares/auth.middleware.js";
import { createTransaction,createSystemTransaction } from "../controllers/transaction.controller.js";

const transactionRouter = Router();



transactionRouter.post("/",authMiddleware,createTransaction)



transactionRouter.post("/system/initial-funds",systemAuthMiddleware,createSystemTransaction)
export default transactionRouter;