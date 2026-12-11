import { Link } from 'react-router-dom'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import { business } from '../data/locations'

/**
 * DRAFT for the owner to review and change: it describes how ordering works on this site.
 * Items marked "owner to confirm" in docs/MENU_VERIFICATION.md must be settled before launch.
 * Not legal advice.
 */
export default function Terms() {
  useSeo(seo.terms)
  return (
    <div className="page wrap page--narrow prose">
      <p className="eyebrow">Terms</p>
      <h1 className="h1">Orders, payments and refunds</h1>

      <h2 className="h3">How ordering works</h2>
      <p>
        Sending your order from this website starts a WhatsApp conversation with the branch you chose. Your order is confirmed only when the
        branch replies on WhatsApp with the total and the pickup or delivery time.
      </p>

      <h2 className="h3">Prices and GST</h2>
      <p>
        Prices are taken from our printed menu card. Where the menu card says “GST extra”, GST is added to the price shown. The branch confirms the
        final total before you pay. If a price on the website differs from the price at the counter, the branch will tell you before confirming.
      </p>

      <h2 className="h3">Custom cakes</h2>
      <p>
        Custom cake prices depend on the design, weight and decorations, so the branch quotes a price on WhatsApp. Please send your enquiry early;
        the branch will tell you if the date you want is possible.
      </p>

      <h2 className="h3">Paying by UPI</h2>
      <p>
        Please pay only the amount the branch confirmed, and send the payment screenshot in the same WhatsApp chat. You can also pay at the branch.
      </p>

      <h2 className="h3">Changes, cancellations and refunds</h2>
      <p>
        To change or cancel an order, message or call the branch as early as possible. If you cancel before the branch starts preparing your order,
        any amount you paid is refunded to the same UPI account. Once a cake or food order has been prepared, it cannot be cancelled or refunded. If
        something is wrong with your order, tell the branch the same day and they will make it right.
      </p>

      <h2 className="h3">Questions</h2>
      <p>Call any branch, or the franchise number {business.franchisePhone}. See also our <Link to="/privacy" className="text-link">privacy policy</Link>.</p>

      <h2 className="h3">The seller</h2>
      <p>{business.name}, {business.region}. GSTIN {business.gstin}. For franchise enquiries call {business.franchisePhone}.</p>
    </div>
  )
}
