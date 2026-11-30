import nodemailer from 'nodemailer';

/**
 * Send an email using configured SMTP credentials.
 */
export const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject,
    html,
  });
};

/**
 * Build branded HTML email template.
 */
export const buildEmailTemplate = ({ title, bodyHtml }) => {
  const agency = process.env.AGENCY_NAME || "Patel's Media";
  return `
    <div style="font-family: 'Inter', Arial, sans-serif; background:#0a0a0a; color:#ffffff; padding:32px;">
      <div style="max-width:520px; margin:0 auto; background:#141414; border:1px solid #262626; border-radius:12px; padding:28px;">
        <h2 style="color:#f59e0b; margin-top:0;">${agency}</h2>
        <h3 style="color:#ffffff; margin-bottom:16px;">${title}</h3>
        <div style="color:#d1d5db; line-height:1.6; font-size:15px;">
          ${bodyHtml}
        </div>
        <hr style="border:none; border-top:1px solid #262626; margin:24px 0;" />
        <p style="color:#6b7280; font-size:12px; margin:0;">
          © ${new Date().getFullYear()} ${agency}. All rights reserved.
        </p>
      </div>
    </div>
  `;
};
