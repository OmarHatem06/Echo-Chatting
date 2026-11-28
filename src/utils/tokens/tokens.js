import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_EXPIRE,
  ACCESS_TOKEN_SECRET,
} from "../../Config/Config.service.js";
export const GenerateToken = ({ payload, secret, options }) => {
  try {
    return jwt.sign(payload, secret, options);
  } catch (error) {
    return error;
  }
};

export const VerifyToken = ({ token, secret }) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    return error;
  }
};

export const getSignature = (user) => {
  const payload = {
    sub: user._id,
  };
  console.log(ACCESS_TOKEN_SECRET);
  const options = {
    expiresIn: Number(ACCESS_TOKEN_EXPIRE),
  };
  const secret = ACCESS_TOKEN_SECRET;

  const AccessToken = GenerateToken({ payload, secret, options });

  return { AccessToken };
};
