# Ammar & Areej | Our Beginning

A two-day wedding invitation with a live Karachi map. This edition includes a 3.8-second gatefold, a jasmine-arch portrait, signed note, and illustrated timelines. The design review and videos below document the earlier V2 layout.

[Design review](docs/review.html) · [Opening](docs/opening.mp4) · [Full walkthrough](docs/walkthrough.mp4) · [Verification](VERIFICATION.md) · [Sources](ASSETS.md)

## Run locally

With Node 24 or later, run the following from the project folder.

```sh
npm ci
npm test
npm run lint
npm run build
npm run preview
```

After building, run `node scripts/review.mjs` to serve `dist/` on localhost. The street map needs internet access. A selectable diagram plots the two venue locations when tiles are unavailable or the standalone HTML preview is opened from disk. The directions links open Google Maps.

For development use `npm run dev`. For a future public build, set `VITE_SITE_URL` to the full HTTPS site URL with its base path. This supplies absolute Open Graph URLs and Vite's asset base. With no URL configured, the site uses relative paths. The production build prerenders both events and the venue addresses into the HTML.

## Review links

| Fragment | Destination |
| --- | --- |
| Bare URL | First visit opens the gatefold. Reduced motion and previous visits in the same tab skip it. |
| `#blessing` | Bismillah and verse |
| `#our-beginning` | Portrait and signed note |
| `#events`, `#barat`, `#valima` | Celebration schedules |
| `#barat-venue`, `#valima-venue` | Address and actions for the requested day |
| `#venue` | Overview with both venues |
| `#map-barat`, `#map-valima` | Individual venue selection and street map |

## Editing

- `src/components/InvitationCover.tsx` controls the seal and panel timing. Scroll access returns at 2.05 seconds. The rest of the sequence is decorative.
- `src/motion.ts` registers one-time entrances and scroll progress. `src/motion.css` defines the artwork and keyframes. Reduced motion and JavaScript-free views display the finished layout.

- `src/data/wedding.ts` owns the names, optional note, events, timezone, coordinates, original pins, verified place IDs and optional RSVP. Use offset-qualified dates in ascending order. The first scheduled item starts each celebration. The confirmed end controls rollover and calendar duration.
- `src/data/timing.ts` handles countdown and UTC iCalendar generation. `src/data/venues.ts` owns map fragments and date formatting.
- `src/components/VenueMap.tsx` keeps selections, accessible controls and the address fallback independent of the lazy Leaflet map in `streetMap.ts`. Production tiles are requested only near the section.
- `public/share.jpg` is the dedicated 1200 × 630 preview. Update the artwork if names, dates or city change.
- See [asset and map terms](ASSETS.md) before deploying. No deployment, invitations or chargeable services are configured.
