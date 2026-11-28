import { sendEmail } from "./sendEmail.js";
import { EventEmitter } from "node:events";
import { generateOtpTemplate } from "./HTMLtemplate.js";

export const SendEmailEvent = new EventEmitter();

/*SendEmailEvent.on("ConfirmEmail", async ({ data }) => {
  data.html = generateOtpTemplate({
    email: data.to,
    username: data.username,
    subject: data.subject,
    otp: data.confirmOTP,
  });

  await sendEmail(data);
});*/
