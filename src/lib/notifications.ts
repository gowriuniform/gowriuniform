const RESEND_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || "Gowri Uniforms <onboarding@resend.dev>";
const WA_TOKEN = process.env.WHATSAPP_TOKEN; // Interakt / Twilio / Meta token
const WA_PHONE_ID = process.env.WHATSAPP_PHONE_ID; // Meta phone number ID

export type NotifyPayload = {
  toEmail?: string | null;
  toPhone?: string | null; // E.164 or Indian 10-digit
  subject: string;
  text: string;
  html?: string;
};

function normalisePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `91${digits.slice(1)}`;
  return digits.length >= 10 ? digits : null;
}

export async function sendEmail(to: string, subject: string, text: string, html?: string) {
  if (!RESEND_KEY) {
    console.log("[notify] RESEND_API_KEY missing — skipped email to", to);
    return { skipped: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [to],
      subject,
      text,
      html: html || `<p>${text.replace(/\n/g, "<br/>")}</p>`,
    }),
  });
  const data = await res.json();
  if (!res.ok) console.error("[notify] email failed", data);
  return data;
}

export async function sendWhatsApp(toPhone: string, text: string) {
  const phone = normalisePhone(toPhone);
  if (!phone) return { skipped: true, reason: "bad phone" };
  if (!WA_TOKEN || !WA_PHONE_ID) {
    console.log("[notify] WhatsApp keys missing — skipped to", phone);
    return { skipped: true };
  }

  // Meta Cloud API style (works with Interakt / WATI / direct Meta once approved)
  const res = await fetch(`https://graph.facebook.com/v20.0/${WA_PHONE_ID}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${WA_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "text",
      text: { body: text.slice(0, 1000) },
    }),
  });
  const data = await res.json();
  if (!res.ok) console.error("[notify] WhatsApp failed", data);
  return data;
}

export async function notify(payload: NotifyPayload) {
  const results: Record<string, unknown> = {};
  if (payload.toEmail) {
    results.email = await sendEmail(payload.toEmail, payload.subject, payload.text, payload.html);
  }
  if (payload.toPhone) {
    results.whatsapp = await sendWhatsApp(payload.toPhone, payload.text);
  }
  return results;
}

export function orderConfirmationText(opts: {
  name?: string | null;
  orderId: string;
  total: number;
  items?: string[];
}) {
  const who = opts.name ? `Hi ${opts.name},` : "Hi,";
  const lines = opts.items?.length ? `\n\nItems:\n${opts.items.map((i) => `\u2022 ${i}`).join("\n")}` : "";
  return `${who}\n\nYour Gowri Uniforms order is confirmed.\nOrder ID: ${opts.orderId.slice(0, 8)}\nTotal: ₹${opts.total.toLocaleString("en-IN")}${lines}\n\nWe'll update you when it ships.\n\n— Gowri Uniforms`;
}
