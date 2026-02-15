import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { sendRegisterEmail } from "../services/email.service.js";
import blackListedModel from "../models/blackList.model.js";
/**
 * - user register controller
 * -  POST /api/auth/register
 */
const userRegister = async (req, res) => {
  const { email, name, password } = req.body;
  const isExists = await userModel.findOne({
    email: email,
  });
  if (isExists) {
    return res.status(422).json({
      message: "User already exists with this email.",
      status: "failed",
    });
  }

  const user = await userModel.create({
    email,
    password,
    name,
  });
  const token = jwt.sign(
    {
      userId: user._id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "3d",
    },
  );
  res.cookie("token", token);
  res.status(201).json({
    user: {
      userId: user._id,
      email: user.email,
      name: user.name,
    },
    message: "User registered successfully.",
    status: "success",
  });
  await sendRegisterEmail(user.email, user.name);
};
/**
 * - user login controller
 * -  POST /api/auth/login
 */
const userLogin = async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel
    .findOne({
      email: email,
    })
    .select("+password");
  if (!user) {
    return res.status(401).json({
      message: "Email or password is INVALID",
    });
  }
  const isvalidPassword = await user.comparePassword(password);
  if (!isvalidPassword) {
    return res.status(401).json({
      message: "Email or password is INVALID",
    });
  }
  const token = jwt.sign(
    {
      userId: user._id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "3d",
    },
  );
  res.cookie("token", token);
  res.status(200).json({
    user: {
      userId: user._id,
      email: user.email,
      name: user.name,
    },
    message: "User logined in successfully.",
    status: "success",
  });
};

const userLogout = async (req, res) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(200).json({
      message: "User logged out successfully.",
      status: "success",
    });
  }
  res.clearCookie("token");
  await blackListedModel.create({
    token: token,
  });
  res.status(200).json({
    message: "User logged out successfully.",
    status: "success",
  });
};
export { userRegister, userLogin, userLogout };
