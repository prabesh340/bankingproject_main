import blackListedModel from "../models/blackList.model.js";
import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ message: "Unauthorized access, token missing" });
  }
  const blacklistToken = await blackListedModel.findOne({ token: token });
  if (blacklistToken) {
    return res
      .status(401)
      .json({ message: "Unauthorized access, token is blacklisted" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.userId);
    if (!user) {
      return res
        .status(401)
        .json({ message: "Unauthorized access, user not found" });
    }
    req.user = user;
    return next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Unauthorized access, invalid token" });
  }
};

const systemAuthMiddleware = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ message: "Unauthorized access, token missing" });
  }
    const blacklistToken = await blackListedModel.findOne({ token: token });
  if (blacklistToken) {
    return res
      .status(401)
      .json({ message: "Unauthorized access, token is blacklisted" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.userId).select("+systemUser");
    if (!user.systemUser) {
      return res
        .status(403)
        .json({ message: "Forbidden access, not a system user" });
    }
    req.user = user;
    return next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Unauthorized access, invalid token" });
  }
};
export { authMiddleware, systemAuthMiddleware };
