import  { Router } from "express";
import { userRegister ,userLogin,userLogout} from "../controllers/auth.controller.js";

 
const router = Router();
/* POST /api/auth/register */
router.post("/register",userRegister)

/* POST /api/auth/login */
router.post("/login",userLogin)

router.post("/logout", userLogout)
export default router;