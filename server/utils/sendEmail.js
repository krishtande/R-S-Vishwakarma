import nodemailer from 'nodemailer';

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const PLACEHOLDER_CREDENTIALS = new Set([
  'your_email@gmail.com',
  'your_app_password',
  'your-email@gmail.com',
  'your-app-password',
  'changeme',
  'example@example.com',
]);

const isPlaceholderValue = (val = '') => {
  const normalized = String(val || '').trim().toLowerCase();
  if (!normalized) return true;
  if (PLACEHOLDER_CREDENTIALS.has(normalized)) return true;
  return normalized.startsWith('your_') || normalized.endsWith('@example.com');
};

export const isEmailServiceConfigured = () => {
  const smtpUser = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || process.env.EMAIL_PASS || '').trim();
  return !isPlaceholderValue(smtpUser) && !isPlaceholderValue(smtpPass);
};

/**
 * Builds Nodemailer transport configuration exclusively from environment variables.
 * Supports either custom SMTP (SMTP_HOST/SMTP_PORT/SMTP_SECURE) or Gmail service credentials.
 */
export const createEmailTransporter = () => {
  const smtpUser = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || process.env.EMAIL_PASS || '').trim();

  if (isPlaceholderValue(smtpUser) || isPlaceholderValue(smtpPass)) {
    return null;
  }

  const smtpHost = (process.env.SMTP_HOST || process.env.EMAIL_HOST || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);
  const smtpSecure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : smtpPort === 465;

  const transportConfig = smtpHost
    ? {
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        ...(process.env.SMTP_IGNORE_TLS === 'true' ? { ignoreTLS: true } : {}),
        auth: { user: smtpUser, pass: smtpPass },
      }
    : {
        service: (process.env.SMTP_SERVICE || 'gmail').trim(),
        auth: { user: smtpUser, pass: smtpPass },
      };

  return nodemailer.createTransport(transportConfig);
};

/**
 * Sends a contact/quote email notification to the business owner using env configuration.
 * Returns { sent: boolean, status: 'sent' | 'not_configured' | 'failed', error?: string }.
 */
export const sendContactEmailNotification = async ({
  name,
  email,
  phone,
  service,
  message,
  type = 'Message',
}) => {
  const smtpUser = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  const recipient = (
    process.env.NOTIFY_EMAIL ||
    process.env.EMAIL_TO ||
    process.env.ADMIN_EMAIL ||
    process.env.EMAIL_USER ||
    smtpUser
  ).trim();

  if (!recipient) {
    return { sent: false, status: 'not_configured' };
  }

  const transporter = createEmailTransporter();
  if (!transporter) {
    console.warn(
      '[Contact Email] Notification skipped: SMTP_USER/EMAIL_USER or SMTP_PASS/EMAIL_PASS not configured.'
    );
    return { sent: false, status: 'not_configured' };
  }

  const fromAddress =
    (process.env.SMTP_FROM || process.env.EMAIL_FROM || '').trim() ||
    `"R.S. Vishwakarma & Company" <${smtpUser}>`;

  const subject =
    type === 'Quote' && service
      ? `[R.S. Vishwakarma] Free Quote Request: ${service} (${name})`
      : `[R.S. Vishwakarma] New ${type} from ${name}`;
  const submittedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const textBody = [
    `New ${type} received from your website.`,
    '',
    `Name: ${name}`,
    `Phone: ${phone || 'N/A'}`,
    `Email: ${email || 'Not provided'}`,
    ...(service ? [`Service: ${service}`] : []),
    `Type: ${type}`,
    `Received: ${submittedAt} (IST)`,
    '',
    type === 'Quote' ? 'Project Details:' : 'Message:',
    message,
  ].join('\n');

  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone || 'N/A');
  const safeEmail = escapeHtml(email || 'Not provided');
  const safeService = service ? escapeHtml(service) : '';
  const safeType = escapeHtml(type);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F9F7F5; border: 1px solid #E8DFD5; border-radius: 12px; overflow: hidden;">
      <div style="background: #1F1F1F; color: #FFFFFF; padding: 20px 24px; border-bottom: 3px solid #C8A97E;">
        <h2 style="margin: 0; font-size: 18px; color: #C8A97E;">R.S. Vishwakarma &amp; Company</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #E5E7EB;">New Website ${safeType} Notification</p>
      </div>
      <div style="padding: 24px; background: #FFFFFF; color: #333333;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; font-weight: bold; width: 110px; color: #5D4037;">Name:</td><td style="padding: 6px 0;">${safeName}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold; color: #5D4037;">Phone:</td><td style="padding: 6px 0;"><a href="tel:${escapeHtml(phone)}" style="color: #5D4037;">${safePhone}</a></td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold; color: #5D4037;">Email:</td><td style="padding: 6px 0;">${email ? `<a href="mailto:${safeEmail}" style="color: #5D4037;">${safeEmail}</a>` : safeEmail}</td></tr>
          ${safeService ? `<tr><td style="padding: 6px 0; font-weight: bold; color: #5D4037;">Service:</td><td style="padding: 6px 0;"><strong>${safeService}</strong></td></tr>` : ''}
          <tr><td style="padding: 6px 0; font-weight: bold; color: #5D4037;">Submitted:</td><td style="padding: 6px 0;">${escapeHtml(submittedAt)} (IST)</td></tr>
        </table>
        <div style="margin-top: 18px; padding: 14px 16px; background: #F9F7F5; border-left: 4px solid #C8A97E; border-radius: 6px;">
          <p style="margin: 0 0 6px; font-weight: bold; font-size: 13px; color: #5D4037;">${type === 'Quote' ? 'Project Details:' : 'Message:'}</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6;">${safeMessage}</p>
        </div>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      ...(email ? { replyTo: email } : {}),
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true, status: 'sent' };
  } catch (err) {
    console.error('[Contact Email] Failed to send notification:', err.message);
    return { sent: false, status: 'failed', error: err.message };
  }
};

/**
 * Sends a 6-digit Admin Password Reset OTP via SMTP.
 */
export const sendPasswordResetOtpEmail = async ({
  to,
  name = 'Administrator',
  otpCode,
  expiresInMinutes = 10,
}) => {
  const transporter = createEmailTransporter();
  if (!transporter || !to) {
    return { sent: false, status: 'not_configured' };
  }

  const smtpUser = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  const fromAddress =
    (process.env.SMTP_FROM || process.env.EMAIL_FROM || '').trim() ||
    `"R.S. Vishwakarma & Company" <${smtpUser}>`;

  const safeName = escapeHtml(name);
  const safeOtp = escapeHtml(otpCode);

  const textBody = [
    `Hello ${name},`,
    '',
    'We received a request to reset your R.S. Vishwakarma & Company Admin Portal password.',
    `Your verification code is: ${otpCode}`,
    '',
    `This code expires in ${expiresInMinutes} minutes.`,
    'If you did not request this password reset, you can safely ignore this email.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #F9F7F5; border: 1px solid #E8DFD5; border-radius: 14px; overflow: hidden;">
      <div style="background: #1A1613; color: #FFFFFF; padding: 22px 26px; border-bottom: 3px solid #C8A97E;">
        <h2 style="margin: 0; font-size: 18px; color: #C8A97E; letter-spacing: 0.4px;">R.S. Vishwakarma &amp; Company</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #D4CCC2;">Admin Password Reset Verification</p>
      </div>
      <div style="padding: 28px 26px; background: #FFFFFF; color: #2B2520;">
        <p style="margin: 0 0 12px; font-size: 15px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #524B44;">
          Use the 6-digit verification code below to reset your Admin Portal password.
          This code will expire in <strong>${expiresInMinutes} minutes</strong>.
        </p>
        <div style="margin: 22px 0; padding: 18px; background: #FAF7F2; border: 1px dashed #C8A97E; border-radius: 10px; text-align: center;">
          <span style="font-family: 'Courier New', monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1F1B18;">${safeOtp}</span>
        </div>
        <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #7C7268;">
          For your security, never share this code with anyone. If you did not request a password reset, please ignore this email.
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to,
      subject: `[R.S. Vishwakarma Admin] Password Reset Code: ${otpCode}`,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true, status: 'sent' };
  } catch (err) {
    console.error('[Password Reset Email] Failed to send OTP:', err.message);
    return { sent: false, status: 'failed', error: err.message };
  }
};
