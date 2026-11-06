# Murillo Renovation website: setup (one time, about 20 minutes)

## 1. Add 3 settings in Vercel

Go to **vercel.com → your murillo-site project → Settings → Environment Variables** and add these:

| Name | What to put |
|---|---|
| `ADMIN_PASSWORD` | Any password you want for murillorenovationllc.com/admin. Make it long. |
| `RESEND_API_KEY` | For booking emails (step 2). |
| `GOOGLE_PLACES_API_KEY` | For Google reviews (step 3). |

`BLOB_READ_WRITE_TOKEN` should already be there from the old site (it stores your photos). If it isn't: Vercel → Storage → your Blob store → Connect to project.

## 2. Booking emails (free)

1. Go to **resend.com** and sign up with **pablomurillo1985@gmail.com**. It has to be the same email the bookings go to.
2. Click **API Keys → Create API Key**, then copy it.
3. Paste it in Vercel as `RESEND_API_KEY`.

Every booking now emails you with the name, day, phone, address, photos, and Call/Text buttons. Turn on Gmail notifications on your phone so you get a ping. If an email ever doesn't come, the booking is still saved in /admin → Bookings.

## 3. Google reviews (free tier)

1. Go to **console.cloud.google.com**, then create a project (name it "Murillo Website").
2. Search for **"Places API (New)"** and click **Enable**. Google will ask you to add a card for billing. This site's usage stays inside Google's free monthly credit, because reviews are only refreshed every 6 hours.
3. Go to **APIs & Services → Credentials → Create credentials → API key**. Copy it.
4. Optional but smart: click the key → **API restrictions → Restrict key → Places API (New)** → Save.
5. Paste it in Vercel as `GOOGLE_PLACES_API_KEY`.
6. After deploying: /admin → **Reviews** → press **Test Google connection**. It finds your business, then hit **Save**.

## 4. Put the new site live

In VS Code, open the **murillo site 20.0** folder:

1. Open the **Source Control** tab on the left (the branch icon).
2. Type a message like `new website` and click **Commit**. If it asks "stage all changes?", click **Yes**.
3. Click **Sync Changes** (or **Push**).

Vercel automatically builds and publishes it in about 1–2 minutes. Your GoDaddy domain is already pointed at Vercel, so you don't need to change anything there.

> Added the Vercel settings **after** pushing? Go to Vercel → Deployments → the latest one → **⋯ → Redeploy** so it picks them up.

## 5. Use your admin

Go to **murillorenovationllc.com/admin** and log in with your password. You can:

- **Bookings**: every estimate request. Call, text or email the customer in one tap, mark it Scheduled or Done, and add private notes.
- **Photos**: drag in as many photos as you want (from your phone too). Pick a category, add a caption, and choose which ones show on the homepage (★) and which show in the moving photo wall at the top ("Top"). Select a bunch at once to move or delete them. You can also add, rename and reorder categories.
- **Website text**: every word on the site, plus services, FAQ, steps, towns, numbers and section photos.
- **Reviews**: Google reviews (you can hide any), plus reviews you add yourself.
- **Settings**: phone, email, hours, Instagram/Facebook, which days you don't do estimates, the time choices, the main color, and the Google search title and description.

Press **Save** (or Ctrl+S) when you're done. Changes go live in a few seconds.

## What changed from the old site

- The old /admin had **no password**. Anyone could change your site. Now it's locked.
- The Zelle payment section was removed.
- The old "Request visit" texts (Twilio) are replaced by the booking page and email alerts.
- The /ai chat page was broken, so it now just goes to the homepage.
- Your 29 existing job photos are already loaded and sorted into the right categories.
