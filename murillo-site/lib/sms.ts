import { toE164 } from "./messages";

/** Sends one text with Twilio. Returns "ok" or an error message (never throws). */
export async function sendSms(to: string, body: string): Promise<string> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER || process.env.TWILIO_PHONE_NUMBER;
  const service = process.env.TWILIO_MESSAGING_SERVICE_SID;
  if (!sid || !token || (!from && !service)) return "Twilio isn't set up (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER)";
  const num = toE164(to);
  if (!num) return `bad number: ${to}`;
  const form = new URLSearchParams({ To: num, Body: body.slice(0, 1500) });
  if (service) form.set("MessagingServiceSid", service);
  else form.set("From", toE164(from!) || from!);
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });
    if (res.ok) return "ok";
    const data = await res.json().catch(() => ({}));
    return `Twilio ${res.status}: ${data.message || "error"}`;
  } catch (e) {
    return String(e);
  }
}
