/**
 * UPI payment details shown on the Order page after an order is sent.
 *
 * TESTING ONLY: this is the developer's own UPI ID, used to check that payments work.
 * Replace it with the bakery's UPI ID, payee name and QR code (public/assets/pay/upi-qr.png)
 * before the site goes to the client or goes live. A branch can have its own UPI by adding
 * an entry under `byBranch` with the branch id from locations.js.
 */
export const payment = {
  enabled: true,
  testMode: true,
  upiId: 'vijayk68746-1@okicici',
  payeeName: 'Vijay Kumar',
  qr: '/assets/pay/upi-qr.png',
  byBranch: {},
}

export const upiFor = (branchId) => ({ ...payment, ...(payment.byBranch[branchId] || {}) })

/** upi://pay link. Opens GPay / PhonePe / Paytm / BHIM on a phone with the amount filled in. */
export function upiLink({ upiId, payeeName }, amount, note) {
  const q = new URLSearchParams({ pa: upiId, pn: payeeName, cu: 'INR' })
  if (amount) q.set('am', Number(amount).toFixed(2))
  if (note) q.set('tn', note.slice(0, 50))
  return `upi://pay?${q.toString().replace(/\+/g, '%20').replace(/%40/g, '@')}`
}
