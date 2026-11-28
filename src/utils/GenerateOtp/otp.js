import crypto, { randomInt } from "crypto";

export const GenerateOtp = async () => {
  const otp = randomInt(1000, 10000).toString();
  return otp;
};
