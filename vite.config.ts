import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { title, description } from './src/data/wedding.ts'

export default defineConfig(({ mode }) => {
  const site = loadEnv(mode, process.cwd()).VITE_SITE_URL
  const url = site ? new URL(site.replace(/\/?$/, '/')) : null
  return {
    base: url?.pathname ?? './',
    plugins: [react(), {
      name: 'invitation-metadata',
      transformIndexHtml(html) {
        const tags = {
          'og:title': title, 'og:description': description, 'og:type': 'website',
          ...(url && {
            'og:url': url.href, 'og:image': new URL('share.jpg', url).href,
            'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': title,
          }),
        }
        return {
          html: html.replace('<title>Wedding Invitation</title>', '<title>' + title.replaceAll('&', '&amp;') + '</title>'),
          tags: [
            { tag: 'meta', attrs: { name: 'description', content: description } },
            ...Object.entries(tags).map(([property, content]) => ({ tag: 'meta', attrs: { property, content } })),
          ],
        }
      },
    }],
  }
})
