# XSPARK Innovations landing page

A responsive, futuristic company landing page built with HTML, CSS, vanilla JavaScript and Supabase.

## Project structure

- `index.html` — page content and accessible UI structure
- `css/style.css` — responsive styling, dark/light theme and animations
- `js/app.js` — navigation, slider, FAQ, counters, form and authentication
- `js/config.js` — Supabase and WhatsApp configuration
- `supabase/schema.sql` — database table and insert-only policy

## Run locally

Because the JavaScript uses ES modules, run the project through a local server rather than opening `index.html` directly.

In VS Code, install/use the **Live Server** extension, then right-click `index.html` and choose **Open with Live Server**.

## Connect Supabase

1. Create a project at https://supabase.com/.
2. Open Project Settings → API.
3. Copy the Project URL and the publishable/anon key.
4. Paste them into `js/config.js`:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
5. Open Supabase → SQL Editor and run `supabase/schema.sql`.
6. In Authentication → URL Configuration, add your local development URL and eventual production URL to the allowed redirect URLs.
7. In Authentication → Providers, configure Email as desired.

The browser key is expected to be a Supabase publishable/anon key. Never put a service-role/secret key in frontend code.

## Connect WhatsApp

Edit `WHATSAPP_NUMBER` in `js/config.js`. Use the full international number with digits only, without `+`, spaces or punctuation. Example format: `2348012345678`.

## Before publishing

- Replace the sample project cards and placeholder copy with real projects and approved company details.
- Confirm the public email address and WhatsApp number.
- Add your official logo, favicon and social links.
- Configure Supabase authentication and test sign-up, email confirmation and sign-in.
- Deploy using a static hosting provider such as Netlify, Vercel or GitHub Pages.
- Add the deployed domain to Supabase Authentication URL settings.

## Important functionality notes

- Contact form saves messages into Supabase when configured. Without Supabase configuration it opens the visitor's email application as a fallback.
- Login and registration require a configured Supabase project.
- The page does not include a private admin dashboard. Review enquiries from the Supabase dashboard.
- The testimonials and portfolio entries are clearly sample content and should be replaced with genuine approved material before launch.


## XSPARK official details configured
- Email: xsparkinnovations59@gmail.com
- Phone / WhatsApp: +234 808 597 6469
- Country: Nigeria (no street address supplied)
- LinkedIn: https://www.linkedin.com/in/odewunmi-abdulkareem-879883311
- Audience: Startups and established companies
- Services: Web Development, UI/UX Design, Graphic Design, Data Engineering, Cybersecurity, AI & Automation
- Slogan: Innovate. Build. Transform.
- Logo: `assets/xspark-logo.png`

Instagram, Facebook, X, TikTok, and office address are not displayed because no details were supplied. Supabase URL and publishable/anon key remain placeholders and must be configured separately. The contact form uses the configured company email as a mail-app fallback until Supabase is connected.
