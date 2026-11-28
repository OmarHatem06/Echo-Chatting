import { ACCESS_TOKEN_SECRET } from "../Config/Config.service.js";
import { UserModel } from "../DB/User.model.js";
import { VerifyToken } from "../utils/tokens/tokens.js";

export const decodeToken = async (authorization) => {
  const token = authorization;
  if (!token) throw new Error("token is required");
  const decoded = VerifyToken({ token, secret: ACCESS_TOKEN_SECRET });

  const user = await UserModel.findOne({ _id: decoded.sub });
  if (!user) throw new Error("user not found");

  return user;
};

export const Authentication = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    const user = await decodeToken(authorization);
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};
