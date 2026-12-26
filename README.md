# Anantha Digital Studio — integrated static website and admin demo

## Quick start (recommended)

1. Extract the ZIP to a folder.
2. Open PowerShell inside the extracted `anantha-digital-studio-admin-demo` folder.
3. Start a local-only static server:

    python -m http.server 8000 --bind 127.0.0.1

4. In the same browser, open:

   - Website: http://127.0.0.1:8000/index.html
   - Admin: http://127.0.0.1:8000/admin.html

If Python is unavailable, use VS Code's Live Server on your own computer and navigate to the same origin for both pages. You can also open index.html directly, but browser file:// localStorage behaviour can differ. The local server does not deploy the website and is not reachable from other devices.

## Demo login (not a secure authentication system)

- Email: demo@anantha.test
- Password: StudioDemo123!

This intentionally public, client-side demo login is only for demonstrating the workflow; do not use real credentials or customer records. Source code contains the demo credentials.

## Public website
Home, About, Services, Products (Photo frames, Laminations, Flex banners, Albums & Gifts), Gallery (Photos & Video links), Packages and Contact. Light and dark themes, English and Telugu, bundled sample photography, external HTTPS/Google Drive/YouTube/Vimeo media link support, filterable gallery and lightbox, sample pricing and testimonials. An active, non-expired demo offer appears on Home and Packages.

## Admin modules
- Dashboard: live local counts and recent enquiries / booking status.
- Customer enquiries: list, search, filter, add, edit, delete and convert to pending bookings.
- Bookings: create, update status, search, filter and delete sample bookings.
- Booking calendar: interactive monthly calendar, busy/multi-booking indicators, day agenda panel, inline status updates and one-click booking creation for any date.
- Services: create/edit/delete, bilingual description, fallback sample photo or external HTTPS/Google Drive image link, publish/hide.
- Products & flex: manage photo frames, laminations, flex banners, albums & gifts with sizes, starting prices, external image links and publish/hide.
- Packages and pricing: example prices, features, service association, publish/hide.
- Gallery: photo & video entries using external HTTPS/Google Drive image links and YouTube/Vimeo/Drive/MP4/Instagram video links (no heavy local image uploads); category & publish/hide controls.
- Testimonials: bilingual example reviews, rating and publish/hide.
- Offers: demo percentage, code, expiry and publish/hide. No payment or automatic checkout discount.
- Website settings: studio name, location, hours, social and contact details, home headline, JSON export and reset.

## How to demonstrate the integration
1. Sign in to admin and change a service, package or gallery caption.
2. Open (or reload) the relevant public page in the same browser and at the same origin to see changes.
3. In the website Contact page, fill in fictional details, prepare the enquiry and choose "Save demo enquiry to admin". Confirm that this is fictional.
4. Open Customer enquiries in the admin and convert that record to a pending booking.
5. Update its status in Bookings. The Dashboard updates from the local records.

Data is stored only in browser localStorage, scoped to the website origin and browser profile. It is not sent to any remote database, does not sync across devices, and browser clearing or Reset demo data removes local edits. Export JSON provides a local backup for inspection; it does not automatically restore/import. Theme/language preferences are saved locally. Changing admin settings is immediately persisted; reload open public pages to display changes.

## Important before publishing
- Replace all sample photography, testimonial examples, demo prices and demo bookings with approved content. Confirm studio details and replace the temporary lettermark.
- Configure a verified studio WhatsApp number, email and links. Without a WhatsApp number, the public button opens the enquiry page instead; share uses recipient selection.
- Do not use localStorage or demo login for production customer data. Real booking requires backend, secure authentication and authorization, access controls, persistence, privacy and backup policies.
- No payments, automatic discounts, email delivery, booking confirmation or multi-user sync is implemented. This is a client-side prototype.

## Source
- index.html, about.html, services.html, products.html, gallery.html, packages.html, contact.html — public pages
- styles.css, script.js, config.js — public design and interactions
- admin.html, admin.css, admin.js — admin workspace
- demo-seed.js, demo-store.js, demo-public.js — shared data and public content integration
- assets/ — bundled sample images, photo styles and temporary favicon

## Validation
Tested in Chrome with a localhost server at desktop and 390px mobile widths. Validated demo login and incorrect password handling, all admin routes, content persistence and public page updates (services, packages, gallery, testimonials, offers and settings), public enquiry capture, booking conversion and status changes, add/delete/search, gallery filters and lightbox, light/dark and language changes, mobile sidebar, reset and logout. Sample records and credentials are intentionally fictional.
