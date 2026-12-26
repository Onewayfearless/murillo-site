# How booking alerts work

When someone books:

1. **You get an email** with everything about the job. (Needs `RESEND_API_KEY` in Vercel. Free.)
2. That email has two buttons: **Text them a thank-you** and **Text this job to** your dad.
   Each one opens your phone's texting app with the message already written. You press send.
   It's free because it goes out from your own phone.
3. The same buttons are in **/admin → Bookings**.

Add your dad's number in **/admin → Settings → Booking**. Don't put it in the code: the GitHub repo is public.

## Optional, costs money: fully automatic texts

Upgrade Twilio, get a number approved for business texting, put it in Vercel as `TWILIO_FROM_NUMBER`,
then turn on **Send texts automatically** in /admin → Settings → Booking.
(The number in there now, +1 833-348-7949, isn't on your Twilio account anymore.)

## Optional, free: thank-you email to customers

Resend only emails other people from your own domain. Verify murillorenovationllc.com in Resend, then add
`EMAIL_FROM` = `Murillo Renovation <hello@murillorenovationllc.com>` in Vercel.
