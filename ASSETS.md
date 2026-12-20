# Artwork and source inventory

## Project artwork

The inherited artwork comes from [the original project at 9d15d91](https://github.com/Hassan-x-Ahmed/wedding_card/tree/9d15d91/public). The repository supplied the artwork. Its original artist and external redistribution terms were not identified.

- `public/monogram.png` is the supplied A|A wreath. A CSS filter improves its contrast on dark stock.
- `public/paper-texture.webp` is the supplied paper grain, fitted once to each print surface.
- `public/pavilion.webp` isolates the pavilion from `thank-you.webp` at x 326, y 987, width 372, height 265. The closing copy is live HTML.
- `src/components/Engraving.tsx` and `Ornaments.tsx` contain original linework, including the arch, jasmine, chandeliers and seven schedule illustrations. The closing seal uses CSS lighting around the original monogram. `public/lattice.svg` supplies the blind impression. No real-property illustration was attempted.
- `public/together.png` is the faceless edit of the gold jasmine-arch portrait, created with OpenAI image generation. The source photographs are excluded from the project.
- `public/barat.webp` and `public/valima.webp` are the approved faceless illustrations for the two celebrations. Both were created with OpenAI image generation using the couple's outfit references and optimized to transparent 720 × 900 WebP images.
- `artwork/nikah.png` is an original faceless illustration made with OpenAI image generation. Ivory, gold and sage are an illustration concept. The ceremony outfits and location are unconfirmed.
- `scripts/stationery.mjs` creates responsive 640 and 1122 pixel WebP versions of the portrait, an 820 pixel Nikah image, and a distinct JPEG download and link preview per invitation. Only selected images are copied to each production directory. The favicon is a drawn SVG.
- `src/components/Stationery.tsx` contains the hand-drawn signature paths. The review sheets in `docs/v3/` show Chrome renders and generated JPEGs. Map views retain OpenStreetMap attribution.

## Opening artwork

The four text-free textures under `artwork/openings/` were created with OpenAI image generation using the approved concepts and A|A wreath. The monograms are part of the artwork. All other wording and controls are live. The build selects the appropriate artwork and creates one 940 pixel wide WebP per invitation. The cover geometry, masking, light effects and album ribbon are drawn in CSS and SVG. Keep the image proportions and the hinge positions aligned when changing the sources. The comparison in `docs/v4/` records the built site at 25 frames per second using Chrome's simulated clock.

## Local fonts

Fontsource packages supply local font files. Their SIL Open Font License 1.1 texts and notices are in `public/licenses/`.

| Font | Creator and upstream source | Files in use |
| --- | --- | --- |
| [Cormorant Garamond](https://fontsource.org/fonts/cormorant-garamond) | [The Cormorant Project Authors](https://github.com/CatharsisFonts/Cormorant) | Latin medium, upright and italic |
| [Inter](https://fontsource.org/fonts/inter) | [The Inter Project Authors](https://github.com/rsms/inter) | Latin regular |
| [Amiri](https://fontsource.org/fonts/amiri) | [The Amiri Project Authors](https://github.com/aliftype/amiri) | Arabic regular |
| [Pinyon Script](https://fontsource.org/fonts/pinyon-script) | [The PinyonScript Project Authors](https://github.com/SorkinType/Pinyon) | Latin regular, signature fallback |

## Venue evidence

The couple supplied the addresses and schedules. These property markers do not identify a guest entrance.

- La Grande Marquee. [Waze](https://www.waze.com/live-map/directions/pk/sindh/karachi/la-grande-marquee?to=place.ChIJF8YSyrs_sz4R45PFtZKxuL0) and [Jashn](https://jashn.pk/vendor/la-grande-marquee-karachi) match the Rashid Minhas Road property near Lucky One Mall. The Open Location Code reference implementation recovered W3QP+Q5Q with the Karachi locality as 7JP9W3QP+Q5Q, centred at 24.9394625, 67.085484375. The original short code plus the place ID opened La Grande Marquee in Google Maps.
- The Sapphire Banquet. The [D-5 Block J listing](https://halls.com.pk/listing/marriage-halls-in-karachi/sapphire-banquet-karachi/) links to the [Google Maps place](https://maps.app.goo.gl/YhCLmVJ7soJ6MHsK8) at 24.9528076, 67.0557227. [Jashn](https://jashn.pk/vendor/sapphire-banquet-karachi) independently confirms the address. Coordinate-only directions were labelled as a nearby shop. The destination now uses the verified listing name and address plus its Google Place ID. Browser testing confirmed the result as Sapphire Banquet, D5, Block J. The original coordinates stay in the model as pin and fallback.
- The [Google Maps directions helper](https://developers.google.com/maps/documentation/urls/get-started) supplies only a destination and property ID. All controls and calendar URLs share this helper. Origin choice is left to the guest and Maps.

## Map service and privacy

[Leaflet](https://leafletjs.com/) is bundled locally under BSD-2-Clause. See `public/licenses/leaflet.txt`. The base map is [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), data under ODbL. The OSM Foundation's standard raster tiles are fetched directly over HTTPS according to the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). Keep attribution visible, transmit the normal browser referrer, and respect HTTP caching. Browser captures are review materials only. No tiles are packaged for offline use.

The current endpoint in `src/components/streetMap.ts` requires no account, key or subscription. It is a community-funded, best-effort service with no availability guarantee. For high-volume use select a provider with sufficient capacity and update its attribution and access requirements. No paid service was activated. Requests to the tile service expose normal web request information and the visible map region. The application does not request geolocation, perform live geocoding or send guest details. Use an HTTP origin for the live map. The local file preview and network failures fall back to address text and directions.
