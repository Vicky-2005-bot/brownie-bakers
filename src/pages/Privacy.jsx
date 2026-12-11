import { Link } from 'react-router-dom'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import { business } from '../data/locations'

/** Draft based on what the site actually does (checked against the code). The owner should review it; it is not legal advice. */
export default function Privacy() {
  useSeo(seo.privacy)
  return (
    <div className="page wrap page--narrow prose">
      <p className="eyebrow">Privacy</p>
      <h1 className="h1">Your details and this website</h1>
      <p>This website has no customer accounts, no analytics and no advertising trackers, and sets no cookies for visitors.</p>

      <h2 className="h3">When you send an order or a cake enquiry</h2>
      <p>
        Your name, phone number (if you give one), branch, the items or cake details and your notes go two places: into the WhatsApp message to the
        branch you chose, and into the bakery's order list on our web server, so the staff can keep track of orders. Nothing else is collected.
      </p>
      <p>
        The order list is stored with our hosting provider, Netlify, and only the bakery's staff can open it, after signing in. We use your details
        only to prepare and hand over your order. We do not sell them or use them for marketing. Orders are kept for 12 months and then deleted automatically.
      </p>
      <p>Messages you send on WhatsApp are handled by the branch on WhatsApp, under WhatsApp's own terms.</p>

      <h2 className="h3">Technical records</h2>
      <p>
        To stop spam and repeated sign-in attempts, the server keeps a short-lived, scrambled code made from your internet connection's address
        (not the address itself). These codes expire within an hour and are deleted daily. Our host, Netlify, also keeps standard web server logs
        for a limited time to run and protect the service.
      </p>

      <h2 className="h3">Reference photos</h2>
      <p>A photo you choose on the custom cake form is only shown on your own screen as a preview. It is not uploaded; you attach it yourself in the WhatsApp chat.</p>

      <h2 className="h3">Paying by UPI</h2>
      <p>
        The Pay Online page opens your own UPI app (GPay, PhonePe, Paytm or BHIM) or shows a QR code. The payment happens inside your UPI app and bank;
        this website never sees your UPI PIN, bank or card details. Card, net banking, wallet and UPI payments made with the Pay online button are handled by Razorpay
        (Razorpay Software Private Limited) under its own privacy policy; we receive the payment ID and amount, not your card or bank details.
      </p>

      <h2 className="h3">Your order list in the browser</h2>
      <p>The items you add are kept in your browser's local storage so they are still there if you refresh. Clearing your browser data removes them.</p>

      <h2 className="h3">Your choices</h2>
      <p>To see, correct or delete the details from an order, call the branch you ordered from or the franchise number {business.franchisePhone}.</p>
      <p>See also our <Link to="/terms" className="text-link">terms, orders and refunds</Link>.</p>
      <p className="form__fine">Last updated: 8 December 2026.</p>
    </div>
  )
}
