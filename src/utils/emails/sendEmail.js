import { createTransport } from "nodemailer";
import { EMAIL_PASS, EMAIL_USER } from "../../Config/Config.service.js";

export const sendEmail = async (data) => {
  const transporter = createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });

  transporter.sendMail({
    from: `"no-reply" <${EMAIL_USER}>`,
    ...data,
  });
};
