import nodemailer from "nodemailer";
import { join } from "path";
import hbs from "nodemailer-express-handlebars";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
  throw new Error("SMTP configuration is missing in .env");
}

// 1. Tạo transporter
export const mailTransporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465, // true for 465, false for other ports
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

// 2. Setup template engine
const handlebarOptions = {
  viewEngine: {
    extName: ".hbs",
    partialsDir: join(process.cwd(), "templates/email"),
    defaultLayout: false,
  },
  viewPath: join(process.cwd(), "templates/email"),
  extName: ".hbs",
};

mailTransporter.use("compile", hbs(handlebarOptions));
