# Ammar & Areej

Four invitations each open differently and feature individual faceless portraits, a blessing, a family introduction and a signed note. Each page has its own HTML, browser bundle, note, countdown, sharing image and downloadable invitation. Only the combined invitation lists all three celebrations.

| Invitation | Karachi date and time | Run locally |
| --- | --- | --- |
| Nikah | Saturday 9 January 2027, 8–10 PM, dinner at 9 PM | `npm run dev:nikah` |
| Barat | Thursday 14 January 2027, 8–10 PM | `npm run dev:barat` |
| Valima | Saturday 16 January 2027, 2–4 PM | `npm run dev:valima` |
| All three | Nikah, Barat and Valima | `npm run dev` |

Use Node 24. Run `npm ci` once, then use the Vite URL printed by a development command. Opening the source HTML directly skips the TypeScript build.

## Barat scrolling prototype

On the scroll-animation branch, the first two QR codes open two versions of the same Barat invitation. The enhanced Barat opens directly on the embroidered doors. Tap once to enter, then follow the gold divider into the portrait and the last timetable icon into the illuminated farewell. Schedule jumps to all four timings at #barat-schedule. The event heading remains at #barat and the map at #venue. Append `?motion=classic` to compare the original. Each version remembers its own opening in the current tab. Use Replay at the bottom to start again. Reduced motion skips both the opening and scroll effects.

Check a slow swipe and a fast swipe, reverse through the portrait, tap the schedule and venue shortcuts, and try the map gestures. The other three invitations retain their usual behaviour.

## Phone testing

Connect the computer and phones to the same trusted Wi-Fi network. Run `npm ci`, then `npm run phone`. Open `.phone-links.local.html` in a browser on the computer and scan a QR code. The terminal also prints both Barat versions and the other three links. Keep it running until finished and stop with Ctrl+C. Only the built site is served. If a VPN or virtual adapter is selected, set `PHONE_IP` to your computer's private Wi-Fi IPv4 address before running the command. The QR sheet stays outside the site.

For testing away from home, download the **scroll-phone-test** artifact on a successful GitHub Actions run. Extract it, upload only `dist` to Netlify Drop, then open `phone-links.html` locally and enter the HTTPS site address. The artifact and all test paths are visible to users who can download the artifact. Each review build uses fresh test paths. Use the seeded Netlify build for distribution and to embed the correct public QR code in each saved invitation.

Earlier design references include the [mobile invitations](docs/v3/mobile.jpg), [sharing images](docs/v3/sharing.jpg) and [downloadable cards](docs/v3/downloads.jpg). The mobile views show the first screen after opening.

## Openings

[View the four covers](docs/v4/covers.jpg) or [download the motion comparison](docs/v4/openings.mp4). The video is for review only. Guests load one WebP texture and their own opening component.

| Card | Action | Scroll unlocks | Ends |
| --- | --- | --- | --- |
| Nikah | A pair of lattice screens retract behind the golden arch | 2.3 s | 3.6 s |
| Barat | The two palace doors carry the seal apart | 2.7 s | 4.0 s |
| Valima | The sealed flap lifts and the card slips out | 2.6 s | 3.8 s |
| Combined | A ribbon releases and the album opens from the spine | 2.9 s | 4.2 s |

Tap the cover or use the keyboard. Skip intro and Escape work before and during the sequence. Each invitation remembers its opening for the tab session. Replay from the footer to see it again. Reduced motion and direct event or venue links bypass the cover.

Use `src/opening.ts` for timings, `src/components/openings/` for choreography and `src/heroReveal.ts` for the final transition. After building, run `node scripts/openings.mjs` with Chrome and FFmpeg on PATH to regenerate the comparison in `node_modules/.tmp/openings/`.

## Check all four invitations

```sh
npm test
npm run lint
npm run build
npm run test:browser
npm run preview
```

The browser checks require Chrome and a completed build. They test the four invitations at phone, tablet and desktop widths, using simulated map tiles and a fixed date. Set `CARD_PROOFS=true` in the environment when running `npm run test:browser` to generate review sheets under `node_modules/.tmp/proofs/`.

The build checks the prerendered HTML, event dates, venue details, JS bundles, calendar links and artwork for each invitation. The root and 404 pages point guests back to their message. Use the four URLs printed by the local build or run `npm run links`. Local preview defaults to port 4173. The first local build or links command creates a random key in the ignored file `.invite-seed.local` unless you supply `INVITE_SEED`.

## One Netlify site

1. Set the site's build variable `INVITE_SEED` to a stable random value of at least 32 characters. To use your locally generated paths, use the contents of `.invite-seed.local`. Keep it out of Git. Changing the seed changes all four links.
2. The included `netlify.toml` sets Node 24, runs `npm run build` and publishes `dist`. Netlify supplies the domain. Set `VITE_SITE_URL` only to override it.
3. To print the shareable URLs locally, use the same seed and set `VITE_SITE_URL` to the deployed HTTPS origin in `.env.local`, then run `npm run links`. Open each full link before sharing it. Use the trailing slash.

Share the event-labelled paths `/nikah-<code>/`, `/barat-<code>/`, `/valima-<code>/` and `/wedding-<code>/` (all three events). Each uses the first eight characters of its original code. Previously sent `/invite/<full-code>/` links still open the same card. Keep the same seed for both formats. These links are unlisted and anyone can forward them. The public source includes the dates and venue information. Each card has its own 1200 × 630 sharing image. Social apps may cache their previews.

## Editing

- `src/data/catalogue.ts` holds the names, event details and card selection. Vite injects the selected record through `src/data/selection.ts` at build time.
- Add the approved pair of parent names in `parents` and a family-approved WhatsApp URL in `assistance` when ready. These values would be public. Until then, the messages refer to the families and the sender of the invitation.
- The Nikah uses the written address for Google Maps directions. Add coordinates only after confirming the ground entrance.
- `src/data/timing.ts` controls countdown and UTC calendar files. Timed events start with the first schedule item and end at their confirmed end time. The combined calendar includes the Nikah, Barat and Valima with the same identifiers as their individual calendars.
- The interactive map loads near the venue section. Google Maps directions remain available with scripts disabled. See [asset and map notes](ASSETS.md).
- `scripts/stationery.mjs` renders WebP artwork, sharing images and 1080 × 1500 JPEG invitations when the development server starts or the site builds. Restart the server after editing event data or artwork.
- `docs/v4/` shows the openings and `docs/v3/` shows the interiors. Older captures and `VERIFICATION.md` document the earlier design. None of these are deployed.
