import { rupees } from './format'

/** wa.me link with a pre-written message. */
export const waLink = (number, text) => `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

/**
 * The order message sent to the chosen branch. The subtotal is the sum of menu prices.
 * No GST is calculated: the menu says GST is extra but gives no rate, so the branch
 * confirms the final amount.
 */
export function orderMessage({ ref, payByUpi, name, phone, branch, method, when, notes, lines, subtotal, gstExtra, gstUnconfirmed }) {
  const out = [
    'Hello Brownie Bakers! I would like to place an order.',
    ref ? `Order ref: ${ref}` : null,
    '',
    `Name: ${name}`,
    phone ? `Phone: ${phone}` : null,
    `Branch: ${branch.name}`,
    `Pickup or delivery: ${method}`,
    when ? `Wanted on: ${when}` : null,
    '',
    'Order:',
    ...lines.map((l, i) => `${i + 1}. ${l.item.name}${l.size ? ` (${l.size})` : ''} x ${l.qty} = ${rupees(l.total)}`),
    '',
    `Subtotal: ${rupees(subtotal)}`,
    gstExtra ? 'GST is extra on some items. Please confirm the final amount.' : null,
    !gstExtra && gstUnconfirmed ? 'Please confirm whether GST applies and the final amount.' : null,
    notes ? `\nNotes: ${notes}` : null,
    payByUpi ? '\nI would like to pay by UPI once you confirm the total.' : null,
    '',
    'Sent from the Brownie Bakers website.',
  ]
  return out.filter((l) => l !== null).join('\n')
}

export function customCakeMessage(f) {
  return [
    'Hello Brownie Bakers! I would like a custom cake.',
    '',
    `Name: ${f.name}`,
    `Phone: ${f.phone}`,
    `Cake type: ${f.type}`,
    `Flavour: ${f.flavour}`,
    `Weight: ${f.weight}`,
    `Needed on: ${new Date(f.date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`,
    `Pickup or delivery: ${f.method}`,
    `Branch: ${f.branch.name}`,
    f.message ? `\nDetails: ${f.message}` : null,
    f.hasImage ? '\nI will send my reference photo in this chat.' : null,
    '',
    'Please let me know the price and if the date is available.',
    'Sent from the Brownie Bakers website.',
  ]
    .filter((l) => l !== null)
    .join('\n')
}

export const branchHello = (branch) =>
  `Hello Brownie Bakers ${branch.name}! I would like to place an order.`
