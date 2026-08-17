interface LeadNotificationInput {
  to: string;
  botName: string;
  name: string;
  email: string;
  phone?: string | null;
  message?: string | null;
  sourceUrl?: string | null;
}

/**
 * Sends a "new lead" email via Resend's REST API. Uses fetch directly instead
 * of the Resend SDK to avoid an extra dependency for a single API call.
 *
 * Fails soft: if RESEND_API_KEY isn't configured, or the request fails, this
 * logs and returns false rather than throwing — a lead should still be saved
 * to the database even if the notification email couldn't be sent.
 */
export async function sendLeadNotification(input: LeadNotificationInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY not configured — skipping lead notification email.');
    return false;
  }

  if (!input.to) {
    console.warn('No notification_email configured for this bot — skipping lead notification email.');
    return false;
  }

  // Resend's shared testing sender that works without verifying a domain.
  // Set RESEND_FROM_EMAIL once a domain is verified in Resend for real sending.
  const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

  const html = `
    <div style="font-family: sans-serif; font-size: 14px; color: #1E293B;">
      <h2 style="margin-bottom: 4px;">New lead from ${escapeHtml(input.botName)}</h2>
      <table style="border-collapse: collapse; margin-top: 12px;">
        <tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Name</td><td>${escapeHtml(input.name)}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Email</td><td>${escapeHtml(input.email)}</td></tr>
        ${input.phone ? `<tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Phone</td><td>${escapeHtml(input.phone)}</td></tr>` : ''}
        ${input.sourceUrl ? `<tr><td style="padding: 4px 12px 4px 0; color: #64748B;">Page</td><td>${escapeHtml(input.sourceUrl)}</td></tr>` : ''}
      </table>
      ${input.message ? `<p style="margin-top: 16px; color: #64748B;">Message:</p><p>${escapeHtml(input.message)}</p>` : ''}
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Lead Notifications <${from}>`,
        to: [input.to],
        subject: `New lead: ${input.name} (${input.botName})`,
        html,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error('Resend lead notification failed:', res.status, errBody);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Resend lead notification error:', err);
    return false;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}