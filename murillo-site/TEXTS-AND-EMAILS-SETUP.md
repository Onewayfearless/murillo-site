# Booking texts & emails: setup

Every time someone books an estimate, the site now sends:

| Who | What | Needs |
|---|---|---|
| You | Email with all the details | `RESEND_API_KEY` |
| You + your dad | Text with name, phone, address, day, job and a map link | Twilio (below) |
| Customer | Thank-you text | Twilio (below) |
| Customer | Thank-you email | `RESEND_API_KEY` + `EMAIL_FROM` (below) |

In **/admin → Bookings**, each booking shows a ✓ or ✕ for every message, so you can see what went out.
In **/admin → Settings → Booking** you can add your dad's number, change the thank-you text, or turn things off.

## Texts (Twilio)

You already had a Twilio account from the old site. In **Vercel → Settings → Environment Variables**, make sure these exist:

- `TWILIO_ACCOUNT_SID`: from twilio.com/console
- `TWILIO_AUTH_TOKEN`: from twilio.com/console
- `TWILIO_FROM_NUMBER`: your Twilio phone number, like `+14045551234`

**Important:** US carriers block texts from Twilio numbers that aren't registered.
In Twilio go to **Messaging → Regulatory Compliance**. Then either:

- register your business for **A2P 10DLC** (Brand + Campaign, about $20 one-time plus a small monthly fee, approval takes days to a couple of weeks), **or**
- buy a **toll-free number** and submit **Toll-Free Verification** (often quicker for small businesses).

Until that's approved, texts may show ✕ in admin, but bookings and emails still work.

## Thank-you email to the customer

Resend can only email *other people* from your own domain:

1. In **resend.com → Domains → Add domain**, add `murillorenovationllc.com`.
2. Resend shows a few DNS records. Go to **GoDaddy → My Products → murillorenovationllc.com → DNS** and add each record exactly as shown.
3. Once Resend says **Verified**, add this in Vercel: `EMAIL_FROM` = `Murillo Renovation <hello@murillorenovationllc.com>`
4. Redeploy (Vercel → Deployments → ⋯ → Redeploy).

## Google reviews

These are already built. They show up as soon as `GOOGLE_PLACES_API_KEY` is added (see SETUP.md, step 3). Google only lets websites show 5 reviews at a time. You can add more yourself in /admin → Reviews.
