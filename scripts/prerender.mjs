// Keep the invitation, links and calendar files usable even if the JS bundle fails.
import { readFile, writeFile } from 'node:fs/promises'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({
  mode: 'production', appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { InvitationHero, Blessing, Note, Closing } = await server.ssrLoadModule('/src/components/Stationery.tsx')
  const { Celebrations } = await server.ssrLoadModule('/src/components/Details.tsx')
  const { VenueMap } = await server.ssrLoadModule('/src/components/VenueMap.tsx')
  const markup = renderToStaticMarkup(h('main', null, h(InvitationHero),
    h('div', { className: 'spread' }, h(Blessing), h(Note), h(Celebrations), h(VenueMap, { staticOnly:true }), h(Closing))))
  const page = await readFile(process.env.INVITE_OUTPUT + '/index.html', 'utf8')
  const fallback = markup.replaceAll('src="/', 'src="./').replaceAll('url(/', 'url(./')
    .replaceAll('srcSet="/', 'srcSet="./').replaceAll('srcset="/', 'srcset="./')
    .replaceAll(', /portrait-', ', ./portrait-').replaceAll('href="/invitation-', 'href="./invitation-')
  await writeFile(process.env.INVITE_OUTPUT + '/index.html', page.replace('<div id="root"></div>', () => '<div id="root">' + fallback + '</div>'))
} finally {
  await server.close()
}
