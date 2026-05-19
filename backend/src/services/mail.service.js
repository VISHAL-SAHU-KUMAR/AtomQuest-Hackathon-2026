import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export async function sendNotification({ to, subject, text }) {
  if (!env.smtpHost || !to) return;

  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
  });

  await transporter.sendMail({ from: env.mailFrom, to, subject, text });
}

