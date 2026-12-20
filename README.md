# Ammar & Areej

Four invitations share a gatefold, a faceless portrait, a blessing and a signed note. Each page has its own HTML, browser bundle, countdown and sharing text. Only the combined invitation lists all three celebrations.

| Invitation | Karachi date and time | Run locally |
| --- | --- | --- |
| Nikah | Saturday 9 January 2027, time and venue to follow | `npm run dev:nikah` |
| Barat | Thursday 14 January 2027, 8–10 PM | `npm run dev:barat` |
| Valima | Saturday 16 January 2027, 2–4 PM | `npm run dev:valima` |
| All three | Nikah, Barat and Valima | `npm run dev` |

Use Node 24. Run `npm ci` once, then use the Vite URL printed by a development command. Opening the source HTML directly skips the TypeScript build.

## Check all four invitations

```sh
npm test
npm run lint
npm run build
npm run preview
```

The build checks the prerendered HTML, event dates, venue details, JS bundles, calendar links and artwork for each invitation. The root and 404 pages point guests back to their message. Use the four URLs printed by the local build or run `npm run links`. Local preview defaults to port 4173. The first local build or links command creates a random key in the ignored file `.invite-seed.local` unless you supply `INVITE_SEED`.

## One Netlify site

1. Set the site's build variable `INVITE_SEED` to a stable random value of at least 32 characters. To use your locally generated paths, use the contents of `.invite-seed.local`. Keep it out of Git. Changing the seed changes all four links.
2. The included `netlify.toml` sets Node 24, runs `npm run build` and publishes `dist`. Netlify supplies the domain. Set `VITE_SITE_URL` only to override it.
3. To print the shareable URLs locally, use the same seed and set `VITE_SITE_URL` to the deployed HTTPS origin in `.env.local`, then run `npm run links`. Open each full link before sharing it. Use the trailing slash.

Paths have the form `/invite/<code>/`. They prevent casual browsing between cards. Anyone who has a link can forward it. The public source includes the dates and venue information. The sharing image is the A|A monogram, with event-specific titles and dates. Social apps may cache their previews.

## Editing

- `src/data/catalogue.ts` holds the names, event details and card selection. Vite injects the selected record through `src/data/selection.ts` at build time.
- The Nikah currently has a date only. The countdown shows whole calendar days, then “Today” for the Karachi date. No placeholder map, time or calendar file is generated. When confirmed, add the timed schedule, end and venue to the event model and replace the date-only section.
- `src/data/timing.ts` controls countdown and UTC calendar files. Timed events start with the first schedule item and end at their confirmed end time.
- The interactive map loads near the venue section. Google Maps directions remain available with scripts disabled. See [asset and map notes](ASSETS.md).
- `docs/` and `VERIFICATION.md` are historical captures and checks for the earlier design. They are excluded from the deployment.
