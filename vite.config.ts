import { defineConfig, loadEnv, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import { invitationFor, type Card } from './src/data/catalogue.ts'
import { metadata } from './src/data/wedding.ts'

export default defineConfig(({ mode }) => {
  const card = (process.env.INVITE_CARD ?? 'all') as Card
  const data = invitationFor(card)
  const { title, description } = metadata(data)
  const site = process.env.INVITE_PAGE_URL ?? loadEnv(mode, process.cwd()).VITE_SITE_URL
  const url = site ? new URL(site.replace(/\/?$/, '/')) : null
  return {
    appType: 'mpa',
    base: './',
    plugins: [react(), {
      name: 'invitation-metadata',
      enforce: 'pre',
      // Supply only the selected data to the browser bundle and the static HTML.
      load(id) {
        if (normalizePath(id).split('?')[0].endsWith('/src/components/openings/selected.ts')) {
          const opening = { all:'Combined', barat:'Barat', nikah:'Nikah', valima:'Valima' }[card]
          return "export { default } from './" + opening + "Opening'"
        }
        if (normalizePath(id).split('?')[0].endsWith('/src/data/selection.ts')) {
          return 'export const wedding = ' + JSON.stringify(data)
        }
      },
      transformIndexHtml(html) {
        const tags = {
          'og:title': title, 'og:description': description, 'og:type': 'website',
          ...(url && {
            'og:url': url.href, 'og:image': new URL('share-' + card + '.jpg', url).href,
            'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': title,
          }),
        }
        return {
          html: html.replace('<html lang="en">', '<html lang="en" data-card="' + card + '">')
            .replace('<title>Wedding Invitation</title>', '<title>' + title.replaceAll('&', '&amp;') + '</title>'),
          tags: [
            // Protect the first paint while the bundle loads. Leave the static card usable on failure.
            ...[
              { tag:'link', attrs:{rel:'preload', as:'image', href:'./opening.webp', fetchpriority:'high'} },
              { tag:'style', children:'.doors-first,.doors-first body{background:' + (card === 'nikah' ? '#032719' : card === 'valima' ? '#fad1c1' : card === 'all' ? '#2b160e' : '#310309') + '}.doors-first #root>main:only-child{visibility:hidden}' },
              { tag:'script', children:`
                if (!location.hash && new URLSearchParams(location.search).get('motion') !== 'classic'
                    && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
                  let opened = false
                  try { opened = sessionStorage.getItem('invitation-opened:' + location.pathname) === 'yes' } catch {}
                  if (!opened) {
                    document.documentElement.classList.add('doors-first')
                    addEventListener('DOMContentLoaded', () => document.documentElement.classList.remove('doors-first'), {once:true})
                  }
                }` },
            ],
            { tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow, noarchive' } },
            { tag: 'meta', attrs: { name: 'description', content: description } },
            ...Object.entries(tags).map(([property, content]) => ({ tag: 'meta', attrs: { property, content } })),
          ],
        }
      },
    }],
  }
})
