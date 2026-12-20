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
            { tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow, noarchive' } },
            { tag: 'meta', attrs: { name: 'description', content: description } },
            ...Object.entries(tags).map(([property, content]) => ({ tag: 'meta', attrs: { property, content } })),
          ],
        }
      },
    }],
  }
})
