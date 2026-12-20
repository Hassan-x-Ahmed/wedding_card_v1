// Rasterise the same local type and original art for guests and link unfurlers.
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import opentype from 'opentype.js'
import { eventTime, longDate, celebrations } from '../src/data/wedding.ts'

const font = (family, weight, style = 'normal') =>
  opentype.loadSync('node_modules/@fontsource/' + family + '/files/' + family + '-latin-' + weight + '-' + style + '.woff')
const roman = font('cormorant-garamond', 500)
const italic = font('cormorant-garamond', 500, 'italic')
const label = font('inter', 400)
const palette = {
  nikah: ['#214937', '#f6f6eb', '#967337'],
  barat: ['#561d2b', '#fff2df', '#95632c'],
  valima: ['#1b3049', '#fff4f2', '#93535b'],
  all: ['#38251d', '#fff4e2', '#89612b'],
}

function text(value, x, baseline, size, width, fill, face = roman, letterSpacing = 0) {
  const options = { letterSpacing, kerning: true }
  const scale = Math.min(1, width / face.getAdvanceWidth(value, size, options))
  const path = face.getPath(value, 0, 0, size * scale, options)
  const bounds = path.getBoundingBox()
  return '<path transform="translate(' + (x - (bounds.x1 + bounds.x2) / 2) + ' ' + baseline +
    ')" fill="' + fill + '" d="' + path.toPathData(2) + '"/>'
}

function page(w, h, content) {
  return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' + content + '</svg>')
}

function frame(w, h, ink, paper, gold) {
  const corner = '<path d="M0 80Q3 5 80 0M0 0Q37 2 20 20Q2 37 0 0M10 10L52 52M32 32Q22 4 48 6Q46 18 32 32M32 32Q4 22 6 48Q23 46 32 32"/><circle cx="53" cy="53" r="3"/>'
  return '<rect width="100%" height="100%" fill="' + ink + '"/>' +
    '<rect x="18" y="18" width="' + (w - 36) + '" height="' + (h - 36) + '" fill="' + paper + '"/>' +
    '<g fill="none" stroke="' + gold + '" stroke-width="2">' +
    [31, 40].map(i => '<rect x="' + i + '" y="' + i + '" width="' + (w - 2*i) + '" height="' + (h - 2*i) + '"/>').join('') +
    [[40,40,1,1],[w-40,40,-1,1],[40,h-40,1,-1],[w-40,h-40,-1,-1]].map(([x,y,a,b]) =>
      '<g transform="translate(' + x + ' ' + y + ') scale(' + a + ' ' + b + ')">' + corner + '</g>').join('') + '</g>'
}

export async function stationery(data, output) {
  await mkdir(output, { recursive: true })
  const { card, events, nikah } = data
  const entries = celebrations(data)
  const names = data.names.join(' & ')
  const title = card === 'all' ? 'Wedding celebrations' : entries[0].name
  const source = card === 'all' ? 'public/together.png' : card === 'nikah' ? 'artwork/nikah.png' : 'public/' + card + '.webp'
  const files = []
  async function save(image, name) {
    await image.toFile(output + name)
    files.push(name)
  }
  // One texture per invitation, shared by the moving surfaces and their masks.
  await save(sharp('artwork/openings/' + card + '.png').resize(940).webp({ quality: 88 }), 'opening.webp')
  for (const width of [640,1122]) {
    await save(sharp('public/together.png').resize(width).webp({ quality: 86 }), 'portrait-' + width + '.webp')
  }
  if (nikah) await save(sharp('artwork/nikah.png').resize(820).webp({ quality: 84 }), 'nikah.webp')

  const [ink, paper, gold] = palette[card]
  const heading = (x, y, size, max) => text(title.toUpperCase(), x, y, size, max, gold, label, .19)
  const rule = (x, y) => '<path transform="translate(' + x + ' ' + y +
    ')" stroke="' + gold + '" stroke-width="2" fill="none" d="M-123 0H-10L0 -9L10 0H123M-10 0L0 9L10 0"/>'
  const art = async (width, top, left) => {
    const layer = sharp(source).resize(width)
    if (card === 'nikah' || card === 'all') {
      // Blend only the edge of the paper into the surrounding stock.
      const height = Math.round(width * 1402 / 1122)
      const mask = page(width, height, '<defs><filter id="f"><feGaussianBlur stdDeviation="5"/></filter></defs>' +
        '<rect x="8" y="8" width="' + (width-16) + '" height="' + (height-16) + '" fill="white" filter="url(#f)"/>')
      layer.ensureAlpha().composite([{ input: mask, blend: 'dest-in' }])
    }
    return { input: await layer.png().toBuffer(), top, left }
  }
  const dates = entries.map(e => longDate(e.date).split(', ')[1])
  const day = card === 'all' ? dates.map(s => s.split(' ')[0]).join('  ·  ') + ' ' + dates[0].slice(dates[0].indexOf(' ')+1) : longDate(entries[0].date)
  const range = e => eventTime(e.schedule[0].start) + ' – ' + eventTime(e.end)
  const subtitle = card === 'all' ? entries.map(e => e.name).join('   ·   ') :
    events.length ? range(events[0]) + '   ·   ' + data.city : data.city + ', Pakistan'
  const preview = frame(1200,630,ink,paper,gold) + heading(755,169,28,640) +
    text(names,755,298,106,670,ink) + rule(755,350) + text(day,755,435,47,660,ink,italic) +
    text(subtitle,755,502,26,640,gold,label,.045)
  await save(sharp(page(1200,630,preview)).composite([await art(328,110,80)]).jpeg({quality:90}), 'share-' + card + '.jpg')

  let print = frame(1080,1500,ink,paper,gold) + heading(540,133,29,850) +
    text(names,540,269,128,895,ink) + text(data.copy.invitation,540,341,43,895,ink,italic) + rule(540,943)
  if (card === 'all') {
    entries.forEach((e, index) => {
      const event = events.find(item => item.id === e.id)
      const y = 1022 + index * 131
      print += text(e.name + '  ·  ' + dates[index],540,y,50,930,ink) +
        text(event ? range(event) + '   ·   ' + event.venue.name : 'Time and venue to follow',540,y+47,27,902,gold,label)
    })
  } else {
    print += text(day,540,1053,66,920,ink)
    if (events.length) {
      const e = events[0]
      const parts = e.venue.address.split(', ')
      const middle = Math.ceil(parts.length / 2)
      print += text(range(e),540,1128,35,880,gold,label,.06) +
        text(e.venue.name,540,1230,69,895,ink,italic) +
        [parts.slice(0,middle),parts.slice(middle)].filter(a => a.length).map((line,i) =>
          text(line.join(', '),540,1297+i*42,29,897,ink,label)).join('')
    } else print += text('Time and venue to follow',540,1160,48,850,gold,italic) + rule(540,1250)
  }
  print += text((data.city + ', Pakistan').toUpperCase(),540,1410,24,810,gold,label,.22)
  await save(sharp(page(1080,1500,print)).composite([await art(420,382,330)]).jpeg({quality:93}), 'invitation-' + card + '.jpg')
  return files
}
