import nodemailer from 'nodemailer';

interface LeadInput {
  botName: string;
  name: string;
  email: string;
  phone?: string | null;
  message?: string | null;
  sourceUrl?: string | null;
}

let cachedTransporter: ReturnType<typeof nodemailer.createTransport> | null = null;

/**
 * Gmail SMTP transporter, built once and reused across invocations.
 * Requires a Gmail App Password (not the regular account password) —
 * see .env.example for setup instructions.
 */
function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  return cachedTransporter;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function leadDetailsHtml(lead: LeadInput): string {
  return `
    <table style="border-collapse: collapse; margin-top: 12px;">
      <tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Name</td><td>${escapeHtml(lead.name)}</td></tr>
      <tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Email</td><td>${escapeHtml(lead.email)}</td></tr>
      ${lead.phone ? `<tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Phone</td><td>${escapeHtml(lead.phone)}</td></tr>` : ''}
      ${lead.sourceUrl ? `<tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Page</td><td>${escapeHtml(lead.sourceUrl)}</td></tr>` : ''}
    </table>
    ${lead.message ? `<p style="margin-top: 16px; color: #64748B;">Message:</p><p>${escapeHtml(lead.message)}</p>` : ''}
  `;
}

/**
 * Notifies the business owner that a new lead came in.
 * Fails soft: logs and returns false rather than throwing — a lead should
 * still be saved even if the notification email couldn't be sent.
 */
export async function sendLeadNotification(to: string, lead: LeadInput): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('GMAIL_USER / GMAIL_APP_PASSWORD not configured — skipping lead notification email.');
    return false;
  }
  if (!to) return false;

  try {
    await transporter.sendMail({
      from: `"${lead.botName} Leads" <${process.env.GMAIL_USER}>`,
      to,
      subject: `New lead: ${lead.name} (${lead.botName})`,
      html: `
        <div style="font-family: sans-serif; font-size: 14px; color: #1E293B;">
          <h2 style="margin-bottom: 4px;">New lead from ${escapeHtml(lead.botName)}</h2>
          ${leadDetailsHtml(lead)}
        </div>
      `,
    });
    return true;
  } catch (err) {
    console.error('Gmail lead notification error:', err);
    return false;
  }
}

/**
 * Sends a short confirmation to the visitor's own email, acknowledging their
 * submission. Fails soft, same as above — never blocks lead capture.
 */
export async function sendLeadConfirmation(lead: LeadInput): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) return false;

  try {
    await transporter.sendMail({
      from: `"${lead.botName}" <${process.env.GMAIL_USER}>`,
      to: lead.email,
      subject: `Thanks for reaching out to ${lead.botName}`,
      html: `
        <div style="font-family: sans-serif; font-size: 14px; color: #1E293B;">
          <p>Hi ${escapeHtml(lead.name)},</p>
          <p>Thanks for reaching out to <strong>${escapeHtml(lead.botName)}</strong> — we received your details and will be in touch soon.</p>
          ${lead.message ? `<p style="color: #64748B;">Your message:</p><p>${escapeHtml(lead.message)}</p>` : ''}
        </div>
      `,
    });
    return true;
  } catch (err) {
    console.error('Gmail lead confirmation error:', err);
    return false;
  }
}