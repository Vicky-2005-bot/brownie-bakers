import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Copy, Smartphone } from 'lucide-react'
import { branches, branchById } from '../data/locations'
import { upiFor, upiLink } from '../data/payment'
import { rupees } from '../lib/format'
import { waLink } from '../lib/whatsapp'
import useSeo from '../lib/useSeo'
import { WhatsAppIcon } from '../components/icons'
import { Underline } from '../components/Doodles'
import { Field } from './Order'

/**
 * Pay online by UPI. A page of its own: scan the QR, or enter the amount the branch
 * confirmed and open a UPI app. Links like /pay?branch=cumbum&amount=320&ref=BB-123456 prefill it.
 */
export default function Pay() {
  useSeo({
    title: 'Pay Online by UPI | Brownie Bakers',
    description: 'Pay for your Brownie Bakers order by UPI: GPay, PhonePe, Paytm or BHIM. Scan the QR or pay the amount your branch confirmed.',
    path: '/pay',
  })
  const [params] = useSearchParams()
  const [branchId, setBranchId] = useState(branchById[params.get('branch')] ? params.get('branch') : '')
  const [amount, setAmount] = useState(params.get('amount') || '')
  const [ref, setRef] = useState(params.get('ref') || '')
  const [copied, setCopied] = useState(false)

  const branch = branchById[branchId]
  const upi = upiFor(branchId)
  const value = Number(amount)
  const valid = amount !== '' && Number.isFinite(value) && value >= 1 && value <= 100000
  const note = `Brownie Bakers${ref ? ` ${ref.trim()}` : ''}${branch ? ` ${branch.name}` : ''}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(upi.upiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the ID is on screen to copy by hand */
    }
  }

  const paidMsg = branch
    ? `Hello Brownie Bakers ${branch.name}! I have paid ${valid ? rupees(value) : ''} by UPI${ref ? ` for order ${ref.trim()}` : ''}. Sending the payment screenshot here.`
    : ''

  return (
    <div className="pay-page">
      <header className="menu-hero">
        <div className="wrap">
          <p className="eyebrow">Pay online</p>
          <h1 className="h1">Pay by <span className="hl">UPI<Underline /></span></h1>
          <p className="menu-hero__lead">
            Pay for your order with GPay, PhonePe, Paytm or BHIM. Please pay the amount your branch confirmed on WhatsApp
            (GST is extra on many items), then send us the payment screenshot.
          </p>
        </div>
      </header>

      <div className="wrap pay-page__body">
        {upi.testMode && <p className="pay__test">Test mode: payments go to the developer's UPI, not the bakery.</p>}

        <div className="pay__grid pay__grid--page">
          <section className="pay pay--qr" aria-labelledby="qr-title">
            <h2 id="qr-title" className="h3">Scan to pay</h2>
            <img src={upi.qr} alt={`UPI QR code for ${upi.payeeName}`} width="260" height="260" />
            <p className="hand">scan with any UPI app</p>
            <div className="pay__id">
              <span>UPI ID</span>
              <code>{upi.upiId}</code>
              <button type="button" className="icon-btn" onClick={copy} aria-label="Copy UPI ID">
                {copied ? <Check size={18} /> : <Copy size={18} />}
              </button>
              <span className="sr-only" aria-live="polite">{copied ? 'UPI ID copied' : ''}</span>
            </div>
            <p className="pay__fine">Payee name: {upi.payeeName}</p>
          </section>

          <section className="form pay__form" aria-labelledby="app-title">
            <h2 id="app-title" className="h3">Or pay with your UPI app</h2>
            <Field id="p-branch" label="Your branch">
              <select id="p-branch" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                <option value="">Choose your branch</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </Field>
            <Field id="p-amount" label="Amount to pay (₹)" error={amount !== '' && !valid ? 'Enter an amount between ₹1 and ₹1,00,000.' : null}>
              <input id="p-amount" type="number" inputMode="decimal" min="1" max="100000" step="1" placeholder="Amount the branch confirmed" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={amount !== '' && !valid} />
            </Field>
            <Field id="p-ref" label="Order reference (optional)">
              <input id="p-ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. BB-123456" maxLength={20} />
            </Field>

            <a className={`btn btn--accent btn--block ${valid ? '' : 'is-disabled'}`} href={valid ? upiLink(upi, value, note) : undefined} aria-disabled={!valid}>
              <Smartphone size={18} /> {valid ? `Pay ${rupees(value)} with UPI app` : 'Enter an amount to pay'}
            </a>
            <p className="form__fine">Opens GPay, PhonePe, Paytm or BHIM on your phone with the amount filled in. On a computer, scan the QR with your phone instead.</p>

            {branch ? (
              <a className="btn btn--outline btn--block" href={waLink(branch.whatsapp, paidMsg)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={18} /> I've paid: send screenshot to {branch.name}
              </a>
            ) : (
              <p className="form__fine">Choose your branch to send the payment screenshot on WhatsApp.</p>
            )}
          </section>
        </div>

        <p className="pay-page__more">
          Haven't ordered yet? <Link to="/menu" className="text-link">Browse the menu</Link> or <Link to="/order" className="text-link">send your order</Link> first.
          You can also pay at the branch.
        </p>
      </div>
    </div>
  )
}
