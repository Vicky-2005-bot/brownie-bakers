import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../state/StoreContext'
import NotFound from './NotFound'

/**
 * Policy pages required by payment gateways (Razorpay KYC asks for Terms, Privacy,
 * Refunds/Cancellations, Shipping/Delivery and Contact). Text is generated from the
 * business settings. Have the owner review it before launch.
 */
const UPDATED = '7 December 2026'

function docs(b, f, o) {
  const name = b.legalName || b.name
  const contact = [b.email && `email ${b.email}`, b.whatsappNumber && `WhatsApp +${b.whatsappNumber}`].filter(Boolean).join(' or ') || 'the phone numbers listed on our Contact section'
  const branches = b.branches.map((x) => `${x.name}${x.address ? ` (${x.address})` : ''}`).join(', ')
  return {
    terms: {
      title: 'Terms & Conditions',
      body: [
        ['About us', `This website is operated by ${name}, a bakery with branches in ${branches}, ${b.region}. By using this website or placing an order you agree to these terms.`],
        ['Products and prices', 'All products are freshly made. Photos are for illustration; actual products may vary slightly in decoration and colour. Prices are in Indian Rupees and include applicable taxes unless stated otherwise. Items marked “Price on request” are quoted individually.'],
        ['Orders', 'An order is confirmed once we accept it (you will see the status change to “Confirmed”, or we will call or message you). We may decline or cancel an order, for example if an item is unavailable, the requested time cannot be met, or the details provided are incomplete. If you have paid online for an order we cancel, you receive a full refund.'],
        ['Payment', f.onlinePayments ? 'Online payments are processed securely by Razorpay. We never see or store your card or UPI credentials.' : 'Payment is collected at pickup or delivery.'],
        ['Allergens', 'Our kitchen handles wheat, dairy, eggs, nuts and soy. Even eggless products may contain traces. Tell us about any allergy in the order notes before ordering.'],
        ['Custom cakes', 'Custom and celebration cakes may need advance notice and an advance payment. Designs are recreated as closely as possible, but handmade items may differ from reference pictures.'],
        ['Liability', 'Our liability for any order is limited to the amount paid for that order. Perishable products should be stored as advised and consumed within the recommended time.'],
        ['Contact', `Questions about these terms: ${contact}.`],
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      body: [
        ['What we collect', 'When you order, enquire or leave a review we collect only what you give us: your name, mobile number, optional email, delivery address (for delivery orders), order details and any notes or messages.'],
        ['Why we use it', 'To prepare, confirm and hand over your order, contact you about it, answer your enquiries, and keep the records we are required to keep by law. We do not sell your data or use it for third-party advertising.'],
        ['Payments', 'Online payments are handled by Razorpay Software Pvt. Ltd. Your card, UPI or bank details go directly to Razorpay and are governed by their privacy policy. We receive only a payment reference and status.'],
        ['Cookies', 'The public site uses no tracking or advertising cookies. Your cart is stored in your own browser (local storage). The staff admin area uses one essential sign-in cookie.'],
        ['How long we keep it', 'Order records are kept for as long as required for accounting and tax purposes (generally up to 8 years). Enquiries and reviews can be deleted on request.'],
        ['Your rights', `You can ask to see, correct or delete your personal data, subject to legal record-keeping requirements. Contact us via ${contact}.`],
        ['Security', 'Data is stored on secured servers, transmitted over HTTPS, and accessible only to authorised staff.'],
      ],
    },
    refunds: {
      title: 'Refunds & Cancellations',
      body: [
        ['Cancelling an order', `You can cancel an order free of charge before it is marked “Being prepared”. Contact your branch on ${contact} with your order number as soon as possible. Once preparation has started, orders cannot be cancelled because our products are made fresh to order.`],
        ['Custom cakes', 'Custom and celebration cake orders can be cancelled with a full refund up to 24 hours before the requested time. After that, any advance paid may be retained to cover ingredients and work already done.'],
        ['Problems with your order', 'If something is wrong (wrong item, missing item or quality issue), tell us within 24 hours of pickup or delivery with your order number and, if possible, a photo. We will offer a replacement or a refund for the affected items.'],
        ['How refunds are paid', 'Approved refunds for online payments are issued to the original payment method through Razorpay. They typically reach you within 5–7 working days, depending on your bank. Cash payments are refunded in cash or by UPI.'],
        ['Failed payments', 'If money was deducted but your order shows “Payment not completed”, the amount is automatically refunded by Razorpay/your bank, usually within 5–7 working days. Contact us with the payment reference if you need help.'],
      ],
    },
    shipping: {
      title: 'Pickup & Delivery Policy',
      body: [
        ['Pickup', `Orders can be collected from our branches: ${branches}. Please bring your order number. We'll confirm the pickup time by phone or WhatsApp.`],
        ['Delivery', f.delivery ? `We deliver locally around our branches. ${o.deliveryFeePaise ? `A delivery fee of ₹${o.deliveryFeePaise / 100} applies${o.freeDeliveryAbovePaise ? ` (free above ₹${o.freeDeliveryAbovePaise / 100})` : ''}.` : ''} ${o.deliveryNote || ''} Delivery times are estimates and may vary with traffic and weather.` : 'We currently offer pickup only. For special arrangements, contact us on WhatsApp.'],
        ['Preparation time', `Most items need at least ${o.leadTimeHours || 4} hours' notice. Custom cakes may need 1–2 days. We'll tell you if the time you choose isn't possible.`],
        ['Shipping', 'We do not ship outside our local area, because our products are fresh and perishable.'],
      ],
    },
  }
}

export default function Legal() {
  const { doc } = useParams()
  const { business, features, ordering } = useStore()
  const page = docs(business, features, ordering)[doc]
  useEffect(() => {
    if (page) document.title = `${page.title} | ${business.name}`
  }, [page, business.name])
  if (!page) return <NotFound />
  return (
    <section className="page">
      <div className="container narrow prose">
        <p className="eyebrow">Policies</p>
        <h1 className="display-2 page__title">{page.title}</h1>
        <p className="muted">Last updated {UPDATED}</p>
        {page.body.map(([h, t]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{t}</p>
          </section>
        ))}
      </div>
    </section>
  )
}
