import useSeo from '../lib/useSeo'
import { business } from '../data/locations'

/** Draft based on what the site actually does. The owner should review it. */
export default function Privacy() {
  useSeo({ title: 'Privacy | Brownie Bakers', description: 'How the Brownie Bakers website handles your details.', path: '/privacy' })
  return (
    <div className="page wrap page--narrow prose">
      <p className="eyebrow">Privacy</p>
      <h1 className="h1">Your details and this website</h1>
      <p>This website has no accounts, no online payments, no analytics and no advertising trackers.</p>
      <h2 className="h3">What you type into the order and cake forms</h2>
      <p>
        When you press “Send on WhatsApp”, your name, phone number, order and notes are written into a WhatsApp message to the branch you chose.
        They are not sent to or stored on our web server. Once you send the message, it is handled by the branch on WhatsApp, under WhatsApp's own terms.
      </p>
      <h2 className="h3">Reference photos</h2>
      <p>A photo you choose on the custom cake form is only shown on your own screen as a preview. You attach it yourself in the WhatsApp chat.</p>
      <h2 className="h3">Your order list</h2>
      <p>The items you add are kept in your browser's local storage so they are still there if you refresh. Clearing your browser data removes them.</p>
      <h2 className="h3">Questions</h2>
      <p>Call any branch, or the franchise number {business.franchisePhone}.</p>
    </div>
  )
}
