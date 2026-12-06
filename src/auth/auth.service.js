import { UserModel } from "../DB/User.model.js";

import { getSignature } from "../utils/tokens/tokens.js";

export const Signup = async (req, res) => {
  const { username, phoneNumber, email, password } = req.body;

  const existes = await UserModel.findOne({ email });
  if (existes) throw new Error("user Already exists");

  const newUser = await UserModel.create({
    username,
    phoneNumber,
    password,
    email,
  });

  return res
    .status(200)
    .json({ message: "user is created succesfully", data: { newUser } });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email, password });
  if (!user) throw new Error("user not found");

  const { AccessToken } = getSignature(user);
  return res
    .status(201)
    .json({ message: "logged in Successfully", AccessToken });
};
