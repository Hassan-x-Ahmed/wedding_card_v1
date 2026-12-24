// Use the same stable code for shared links, social previews and phone QR codes.
export function guestRoute(card, code) {
  const label = card === 'all' ? 'wedding' : card
  return label + '-' + code.slice(0, 8) + '/'
}
