# Golden Gatefold V2 review

## Result

Local work based on GitHub `test` at `e94701e`. Both confirmed schedules, room-free venue addresses and Karachi times are preserved. No deployment or GitHub update.

- A clean install, all 11 Node tests, lint and production build passed. The production page ran under `/wedding_card/`. A separate example-domain build verified absolute image URLs and subpath resolution. The final build has no invented public origin.
- Cold mobile-sized Chrome test with gzip transferred 434,115 bytes including the cover, scripts and five local font files. Leaflet, tile requests and the note illustration were absent from that initial transfer. Transfer figures vary with browser and cache.
- The 3.8-second opening was captured at 25 frames per second. The names stayed visible through the unfolding. At 2.48 seconds the page was scrollable, at 3.6 seconds the overlay was still settling, and by 3.92 seconds it was removed. A fake-timer test covers the independent 4.6-second recovery deadline.
- Verified keyboard open, Escape, rapid taps, early skip, changing reduced motion, immediate details, cover-to-venues, replay, refresh and deep links. Missing artwork, fonts, storage, delayed JavaScript, disabled JavaScript and blocked tiles all left event details and directions usable.
- Checked 320 × 568, 390 × 844, 430 × 932, 844 × 390 landscape, 768 × 1024, 1440 × 900 and a 720 × 450 CSS viewport at double density approximating 200% desktop zoom. No horizontal page overflow. Desktop Chrome 159, including touch emulation, was used. Native browser zoom, physical iOS Safari, Android Chrome and WhatsApp were unavailable.
- Browser time set to Los Angeles reproduced the four start and end transitions without reload. The automated cases include one minute before, at and after each boundary. Returning to a backgrounded tab recomputes from the current instant.
- Verified both markers and tabs, direct Valima load, overview, browser history, recenter, keyboard zoom, fullscreen focus return, rotation and one-finger page scrolling. Both clipboard results matched the address shown. Blocked tiles produced the text fallback with no page error.
- Downloaded and parsed both calendar files with ical.js. Times, full locations and URLs matched the data. Barat runs 15:00–17:00 UTC on 14 January 2027, Valima 09:00–11:00 UTC on 16 January. Both Google Maps direction links opened with the correct business names. See ASSETS.md for the change to the Valima destination label.

## Checks still needed before release

Confirm guest entrance pins, the deployment URL and the optional personal wording. The map markers represent listed properties. No gate, route, arrival estimate, RSVP destination or real portrait was invented. Check the deployed invitation and sharing crop on the actual phones and messaging apps used by guests. No messages were sent.
