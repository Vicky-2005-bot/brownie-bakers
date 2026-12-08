import { useState } from 'react'
import { Check, Copy, Smartphone } from 'lucide-react'
import { upiFor, upiLink } from '../data/payment'
import { rupees } from '../lib/format'
import { waLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './icons'

/**
 * Pay by UPI: QR code, UPI ID and a button that opens the customer's UPI app.
 * The amount starts at the order subtotal and can be changed to the total the branch confirms
 * (GST is extra on many items, so the branch has the final word).
 */
export default function PaySection({ branch, subtotal, gstPending, orderRef }) {
  const upi = upiFor(branch.id)
  const [amount, setAmount] = useState(String(subtotal))
  const [copied, setCopied] = useState(false)
  const value = Number(amount)
  const valid = Number.isFinite(value) && value >= 1 && value <= 100000
  const note = `Brownie Bakers ${orderRef}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(upi.upiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the ID is visible to copy by hand */
    }
  }

  const paidMsg = `Hello Brownie Bakers ${branch.name}! I have paid ${valid ? rupees(value) : ''} by UPI for order ${orderRef}. Sending the payment screenshot here.`

  return (
    <section className="pay" aria-labelledby="pay-title">
      {upi.testMode && <p className="pay__test">Test mode: payments go to the developer's UPI, not the bakery.</p>}
      <div className="pay__grid">
        <div className="pay__qr">
          <img src={upi.qr} alt={`UPI QR code for ${upi.payeeName}`} width="240" height="240" />
          <p className="hand">scan with any UPI app</p>
        </div>
        <div className="pay__body">
          <p className="eyebrow">Step 2 · Pay by UPI</p>
          <h2 id="pay-title" className="h3">Pay when the branch confirms your total</h2>
          <p className="pay__fine">
            {gstPending
              ? 'GST is extra on some items, so wait for the branch to reply with the final amount on WhatsApp, then pay that amount here.'
              : 'Wait for the branch to confirm the amount on WhatsApp, then pay here.'}{' '}
            Your order reference is <strong>{orderRef}</strong>.
          </p>

          <div className="pay__id">
            <span>UPI ID</span>
            <code>{upi.upiId}</code>
            <button type="button" className="icon-btn" onClick={copy} aria-label="Copy UPI ID">
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? 'UPI ID copied' : ''}</span>
          </div>
          <p className="pay__fine">Payee name: {upi.payeeName}</p>

          <div className="field pay__amount">
            <label className="field__label" htmlFor="pay-amt">Amount to pay (₹)</label>
            <input id="pay-amt" type="number" inputMode="decimal" min="1" max="100000" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!valid} />
            <p className="form__fine">Starts at your subtotal {rupees(subtotal)}. Change it to the total the branch confirms.</p>
          </div>

          <div className="stack-actions">
            <a className={`btn btn--accent ${valid ? '' : 'is-disabled'}`} href={valid ? upiLink(upi, value, note) : undefined} aria-disabled={!valid}>
              <Smartphone size={18} /> Pay {valid ? rupees(value) : ''} with UPI app
            </a>
            <a className="btn btn--outline" href={waLink(branch.whatsapp, paidMsg)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} /> I've paid: send screenshot
            </a>
          </div>
          <p className="form__fine">The UPI button works on a phone with GPay, PhonePe, Paytm or BHIM. On a computer, scan the QR with your phone.</p>
        </div>
      </div>
    </section>
  )
}
