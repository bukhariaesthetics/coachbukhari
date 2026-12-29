# Coach Bukhari

VSL funnel: watch the video, answer a few questions, book a free call, pay by transfer after the call.
Next.js on Vercel, Supabase for data and payment screenshots.

## Pages
- `/` sales page, `/book` application and slot picker, `/booked/[token]` confirmation
- `/pay/[token]` private payment page. It opens only after an admin creates the link.
- `/admin` bookings, payments, packages, results, call hours, video and account details

## Setup
1. Apply `supabase/migrations` to the Supabase project.
2. Set the variables in `.env.example` in Vercel, then redeploy.
3. In `/admin`, set call hours, the video and payment details, then edit and publish packages.

Without the Supabase variables the site runs as a preview: booking is off and search engines are told not to index it.

## Commands
`npm run dev`, `npm test`, `npm run typecheck`, `npm run build`

## Lead alerts

Create a free account at resend.com with the coach's email, make an API key, and add it in Vercel as
`RESEND_API_KEY`, then redeploy. Alerts go to `ALERT_EMAIL`, or `ADMIN_EMAIL` when that is empty. Without a
verified domain, Resend only delivers to the email the Resend account was created with. Admin, Settings has a
"Send a test email" button.
