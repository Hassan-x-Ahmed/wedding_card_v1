import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { wedding, type Celebration } from '../data/wedding'
import { motionQuery } from '../opening'

export type Chart = {
  show: (selection?: Celebration) => void
  explore: (active: boolean) => void
  remove: () => void
}

export function createMap(
  node: HTMLElement, initial: Celebration | undefined,
  choose: (event: Celebration) => void, ready: () => void, unavailable: () => void,
): Chart {
  const venues = wedding.events.filter(e => e.venue.coordinates)
  if (!venues.length || location.protocol === 'file:') throw Error('No hosted map')
  const map = L.map(node, {
    zoomControl: false, attributionControl: false, scrollWheelZoom: false, doubleClickZoom: false,
    dragging: false, touchZoom: false, boxZoom: false, zoomAnimation: !matchMedia(motionQuery).matches,
    markerZoomAnimation: true, fadeAnimation: false, zoomSnap: .25, minZoom: 4,
  })
  L.control.zoom({position:'topright'}).addTo(map)
  L.control.attribution({prefix: false}).addTo(map)
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19, keepBuffer: 1, updateWhenIdle: true,
  })
  let broken = false
  tiles.on('loading', () => { broken = false })
  tiles.on('tileerror', () => { broken = true })
  tiles.on('load', () => {
    // Leaflet still uses the layer during its load callback.
    if (broken) queueMicrotask(unavailable)
    else ready()
  })
  const markers = venues.map(event => {
    const content = document.createElement('span')
    const icon = document.querySelector('.marker-source svg, .map-tabs button[aria-label^="' + event.name + '"] svg')
    if (icon) content.appendChild(icon.cloneNode(true))
    const name = document.createElement('b')
    name.textContent = event.name
    content.appendChild(name)
    const marker = L.marker(event.venue.coordinates!, {
      icon: L.divIcon({html: content, className: 'pin ' + event.id, iconSize: [48, 54], iconAnchor: [24, 54]}),
      title: event.name + ' · ' + event.venue.name, autoPanOnFocus: false,
    }).addTo(map)
    marker.on('click', () => choose(event))
    return { marker, event }
  })
  let selected = initial
  const show = (selection?: Celebration, animate = true) => {
    selected = selection
    for (const { marker, event } of markers) {
      marker.setZIndexOffset(event === selected ? 500 : 0)
      const el = marker.getElement()
      if (el) el.tabIndex = !selected || selected === event ? 0 : -1
      el?.classList.toggle('chosen', event === selected)
      el?.setAttribute('aria-pressed', String(selected === event))
    }
    const move = animate && !matchMedia(motionQuery).matches
    const bounds = venues.map(e => e.venue.coordinates!)
    const padding: L.FitBoundsOptions = { paddingTopLeft: [52, 104], paddingBottomRight: [58, 42], maxZoom: 15 }
    if (move) {
      map.stop()
      if (selection?.venue.coordinates) map.flyTo(selection.venue.coordinates, 16, { duration: .5 })
      else map.flyToBounds(bounds, { ...padding, duration: .5 })
    } else if (selection?.venue.coordinates) map.setView(selection.venue.coordinates, 16, { animate:false })
    else map.fitBounds(bounds, { ...padding, animate:false })
  }
  show(initial, false)
  tiles.addTo(map)
  const resize = new ResizeObserver(() => {
    if (!node.clientWidth) return
    map.invalidateSize({pan:false})
    show(selected, false)
  })
  resize.observe(node)
  return {
    show,
    explore(active) {
      if (active) { map.dragging.enable(); map.touchZoom.enable() }
      else { map.dragging.disable(); map.touchZoom.disable() }
    },
    remove() { resize.disconnect(); map.remove(); tiles.off() },
  }
}
