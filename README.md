# Bitterroot Valley Cleaning: website

Plain HTML and CSS. No builder, no plugins, nothing to install. Edit a file on GitHub, save, and the live site updates in about a minute.

## Pages

| File | Page | What's on it |
|---|---|---|
| `index.html` | Home | "Let us do the cleaning for you!", what needs cleaning, our promises, Comprehensive Cleaning Solutions (all 8 services in matching cards, specialties first and marked), See us in action (floor video), about us, towns we serve, live Google reviews, how it works, Book Now form |
| `services.html` | Services | Specialties first, then more business services and home services, Hillyard products, common questions |
| `about.html` | About | Ethan and Elena, our promises, our specialists, our crew at work gallery, out in the community gallery, how it works |
| `contact.html` | Contact | Book Now message form, phone, address, service area, map, review links |
| `book.html` | Book or get a quote | Carpet cleaning: pick an open time. Every other service: quote request. Both go to CrewMount. |
| `404.html` | Not found | Shown for old or broken links |

Links like `bitterrootcleaning.com/services`, `/about`, `/contact` and `/book` work on GitHub Pages, so the old site's addresses keep working.

## Photos

Landscape photos work best; resize to about 1600 px wide (under 500 KB) so the site stays fast on phones. To swap one, upload a photo with the same file name. On GitHub: open the folder, then **Add file → Upload files**.

| File | Where it shows | Now |
|---|---|---|
| `assets/img/hero-mountains.jpg` (and `hero-mountains-1200.jpg`, a smaller copy for phones) | Behind the logo at the top of the home page | Snowy mountains (Pexels, free to use) |
| `assets/img/team.jpg` | Home page, "Dependable cleaners you can count on" | Team around the table |
| `assets/img/owners.jpg` | About page, next to Ethan and Elena | Family in the wildflowers (black and white) |
| `assets/img/hillyard.png` | Services page, Hillyard logo | Hillyard logo |
| `assets/img/professional-cleaning-supplies.jpg` | Services page, Hillyard section | Supply room |
| `assets/img/services/office-cleaning.jpg` | Office Cleaning (home and Services) | Office with a desk and shelves (Pexels, free to use) |
| `assets/img/services/floor-maintenance.jpg` | Floor Maintenance | Shiny hardwood next to the yellow counter |
| `assets/img/services/carpet-cleaning.jpg` | Carpet Cleaning | Empty room with fresh carpet (Pexels, free to use) |
| `assets/img/services/post-construction-cleaning.jpg` | Post Construction Cleaning | New houses on a job site (Pexels, free to use) |
| `assets/img/services/aviation-cleaning.jpg` | Aviation Cleaning | Private jet cabin (Pexels, free to use) |
| `assets/img/services/home-cleaning.jpg` | Home Cleaning | Living room with a brick fireplace (Pexels, free to use) |
| `assets/img/services/vacation-rental-cleaning.jpg` | Vacation Rental Cleaning | Rental hallway with a suitcase (Pexels, free to use) |
| `assets/img/services/move-out-in-cleaning.jpg` | Move Out/In Cleaning | Moving boxes in a kitchen (Pexels, free to use) |
| `assets/img/bitterroot-mountains-sunset.jpg` (and `-800.jpg` for phones) | Behind the Book Now form at the bottom of Home, Services and About | Mountains at sunset over a field (Pexels, free to use) |
| `assets/img/bitterroots-best-2026-carpet-cleaner.png` | Bitterroot's Best 2026 Carpet Cleaner badge: home page top, the Carpet Cleaning card, the Services page and the carpet booking form | Ravalli Republic winner logo. Next year, upload the new logo with this same name and change "2026" in `index.html`, `services.html` and `book.html` |
| `assets/img/og-image.jpg` | Picture shown when the site is shared on Facebook or in a text (1200 × 630) | Logo, phone number and the hardwood floor job |

**Specialists (About page):** square headshots in `assets/img/team/` (brianna, maggie, dream, kayla, marykathryn, maddy, aniyah, anthony). Raquel and Carson show their first letter until they have photos: save theirs as `assets/img/team/raquel.jpg` and `carson.jpg`, then in `about.html` replace their `<span class="avatar" …>` line with an `<img …>` line copied from someone else's card and change the name.

**See us in action (home page video):** `assets/video/floor-scrubbing-bitterroot-valley.mp4` plays muted on a loop, and `floor-scrubbing-bitterroot-valley.jpg` is the still shown while it loads. It only downloads when someone scrolls to it. To swap it, keep new clips short (10 to 15 seconds), upright, MP4 (H.264), and under about 5 MB.

**Out in the community (About page):** photos in `assets/img/community/` (events, fairs and fun on the job). Wide ones span two spots in the grid.

**Our crew at work (About page):** photos in `assets/img/gallery/`. Their file names include the town and service, which helps Google.

## Booking, quotes and messages (CrewMount)

- **Carpet cleaning** on the Book page shows open times from CrewMount, which checks Ethan's and Anthony's jobs on both businesses and leaves drive time between towns. Requests wait on CrewMount's **Bookings** tab for your approval.
- **Every other service** on the Book page sends a quote request to CrewMount's **Requests** tab, marked "Website". Tap **Add as new client**, pick a time, and approve. The customer gets a confirmation.
- **Google reviews** on the home page come live from Google through CrewMount: your star rating, review count and up to 5 reviews (Google picks which). Switch them on in CrewMount → **Bookings → Booking settings → Google reviews on your website** and pick your Google listing. If they're off, or the month's lookup limit is reached, the section shows buttons to read and leave reviews on Google instead.
- **The Book Now form** (bottom of Home, Services and About, and on the Contact page) sends a message to CrewMount's **Requests** tab, marked "Website message". You get a notification and an email you can reply to, and the customer gets a "We got your message" email if they gave their address. It's switched on with **Contact form** in CrewMount → Bookings → Website and booking settings.
- Hours, towns, minutes per room, the services on the quote form and the message wording are all set in CrewMount → **Bookings → Booking settings**. Nothing on the website needs to change.
- `assets/js/site.js` has the CrewMount address (`crewmountUrl`) and this business's account (`crewmountAccount: "main"`). Leave them as they are.

## Phone and email

The site shows (406) 304-0542 (call or text) and cleaningbitterroot@gmail.com. To change either everywhere, press `.` on the repository page to open the web editor, then use Search → Replace across all files (also update `phone` in `assets/js/site.js`).

## Search engines (SEO)

Already done on every page: its own title and description, a link to its main address, sharing previews for Facebook and texts, business details Google reads (name, address, phone, service area, services, founders), breadcrumbs, and on the Services page a question-and-answer list Google can show in results. `sitemap.xml` lists the pages and `robots.txt` points search engines to it.

After the site is live:
1. Add it to **Google Search Console** (search.google.com/search-console), verify with your domain, and submit `https://www.bitterrootcleaning.com/sitemap.xml`.
2. In your **Google Business Profile**, set the website to `https://www.bitterrootcleaning.com` and make the address match the site exactly (274 Old Corvallis Road, Suite L, Hamilton, MT 59840) and the phone (406) 304-0542.
3. Ask happy customers for Google reviews. The site links to your reviews from the home and contact pages.

## Phones

On phones a yellow **Call** button floats in the bottom-right corner of every page (it dials (406) 304-0542). It's the `call-fab` link near the end of each page; change the number there along with the others.

## Motion

The home page headline and picture animate in, sections rise in as you scroll, photos start with a dull film that a squeegee wipes away as they scroll into view (then a few sparkles pop), section headings get a yellow swipe underneath, the towns band slides, cards lift when you point at them, and the review stars pop in. It all stops for visitors whose phone or computer is set to reduce motion. The styles are in the "MOTION" and "CLEANING MOTION" parts of `assets/css/style.css`; the wipe and sparkles are at the end of `assets/js/site.js`.

## Publish it (GitHub Pages)

1. Create a repository on GitHub (for example `bitterroot-website`) and upload everything in this folder, including `CNAME`.
2. Repository **Settings → Pages** → Source: *Deploy from a branch*, branch `main`, folder `/ (root)` → Save.
3. Check it at the `github.io` address GitHub shows.
4. Point the domain at it where your DNS lives:
   - `www` → **CNAME** → `YOUR-GITHUB-USERNAME.github.io`
   - `bitterrootcleaning.com` → **A records** → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Back in Settings → Pages, tick **Enforce HTTPS** when it's offered.
5. Cancel the old website plan only after the new site is live on your domain.

## Everyday edits

On GitHub, open a file → pencil icon → change the text → **Commit changes**. Change words between the tags and leave the `<…>` parts alone.

- **Phone number everywhere:** press `.` on the repository page to open the web editor, then Search → Replace across all files.
- **Add a specialist:** in `about.html`, copy one `<li …>…</li>` card in the specialists list, change the name, role and photo file. Three per row looks best.
- **Change colors:** top of `assets/css/style.css`.
