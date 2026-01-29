import { mailTransporter } from "@/core/config/mailer.config";
import type { SendMailOptions } from "nodemailer";

type MailOptions = {
  to: string;
  subject: string;
  template?: string; // tên template nếu dùng handlebars/pug/ejs
  context?: Record<string, any>; // dữ liệu inject vào template
  text?: string; // plain text
};

export const mailerService = {
  async sendMail(options: MailOptions) {
    const from = process.env.MAIL_FROM;
    if (!from) throw new Error("MAIL_FROM is not defined in .env");

    // Build mail data
    const mailData: SendMailOptions & {
      template?: string;
      context?: Record<string, any>;
    } = {
      from,
      to: options.to,
      subject: options.subject,
    };

    if (options.template) {
      mailData.template = options.template;
      mailData.context = options.context || {};
    } else if (options.text) {
      mailData.text = options.text;
    } else {
      throw new Error(
        "Either `template` or `text` must be provided to sendMail."
      );
    }

    try {
      const info = await mailTransporter.sendMail(mailData);
      console.log("Email sent:", info.messageId);
      return info;
    } catch (error) {
      console.error("Failed to send email:", error);
      throw new Error("Unable to send email");
    }
  },
};
