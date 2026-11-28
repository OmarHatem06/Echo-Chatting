import { UserModel } from "../DB/User.model.js";
import { SendEmailEvent } from "../utils/emails/emailEvent.js";
import { GenerateOtp } from "../utils/GenerateOtp/otp.js";
import { getSignature } from "../utils/tokens/tokens.js";

export const Signup = async (req, res) => {
  const { username, phoneNumber, email, password } = req.body;

  const existes = await UserModel.findOne({ email });
  if (existes) throw new Error("user Already exists");
  const otp = await GenerateOtp();
  const newUser = await UserModel.create({
    username,
    phoneNumber,
    password,
    email,
    ConfirmOTP: otp,
  });
  SendEmailEvent.emit("ConfirmEmail", {
    data: {
      to: email,
      username,
      subject: "OTP Verification",
      confirmOTP: otp,
    },
  });
  return res
    .status(200)
    .json({ message: "user is created succesfully", data: { newUser } });
};

export const confirmOTP = async (req, res) => {
  const { email, otp } = req.body;

  const user = await UserModel.findOne({ email });
  if (!user) throw new Error("user not found");
  const isOtp = user.ConfirmOTP == otp ? true : false;
  if (!isOtp) throw new Error("invalid OTP");
  user.isConfirmed = true;
  await user.save();
  return res.status(200).json({ message: "email is confirmed successfully" });
};
export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email, password, isConfirmed: true });
  if (!user) throw new Error("user not found");

  const { AccessToken } = getSignature(user);
  return res
    .status(201)
    .json({ message: "logged in Successfully", AccessToken });
};
