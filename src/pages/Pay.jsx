import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CircleCheck, Copy, CreditCard, Smartphone } from 'lucide-react'
import { api } from '../lib/api'
import { branches, branchById } from '../data/locations'
import { upiFor, upiLink } from '../data/payment'
import { rupees } from '../lib/format'
import { waLink } from '../lib/whatsapp'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import { WhatsAppIcon } from '../components/icons'
import { Field } from './Order'

/**
 * Pay online. Enter the amount the branch confirmed, then pay through Razorpay (UPI, cards,
 * net banking, wallets) when its keys are set on the server, or by the shop's own UPI (QR or app link). Links like /pay?branch=cumbum&amount=320&ref=BB-123456 prefill it.
 */
export default function Pay() {
  useSeo(seo.pay)
  const [params] = useSearchParams()
  const [branchId, setBranchId] = useState(branchById[params.get('branch')] ? params.get('branch') : '')
  const [amount, setAmount] = useState(params.get('amount') || '')
  const [ref, setRef] = useState(params.get('ref') || '')
  const [copied, setCopied] = useState(false)
  const [rzp, setRzp] = useState(null) // { enabled, testMode } from the server; null while loading
  const [busy, setBusy] = useState(false)
  const [payErr, setPayErr] = useState('')
  const [paid, setPaid] = useState(null) // { paymentId, amount } after a verified Razorpay payment

  useEffect(() => {
    api('/pay/config').then(setRzp, () => setRzp({ enabled: false }))
  }, [])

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

  async function payOnline() {
    if (!valid || !branch || busy) return
    setBusy(true)
    setPayErr('')
    try {
      await loadCheckout()
      const o = await api('/pay/order', { method: 'POST', body: { amount: value, branch: branchId, ref: ref.trim().toUpperCase() || '' } })
      const rz = new window.Razorpay({
        key: o.keyId,
        order_id: o.orderId,
        amount: o.amount,
        currency: o.currency,
        name: 'Brownie Bakers',
        description: note,
        theme: { color: '#C0391B' },
        handler: async (res) => {
          try {
            setPaid(await api('/pay/verify', { method: 'POST', body: res }))
          } catch (e) {
            setPayErr(`Payment received but not confirmed here (${e.message}). Payment ID ${res.razorpay_payment_id}: please send it to your branch on WhatsApp.`)
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      })
      rz.on('payment.failed', (r) => setPayErr(r?.error?.description || 'The payment failed. No money was taken; please try again.'))
      rz.open()
    } catch (e) {
      setPayErr(e.message || 'Could not open the payment window. Please pay by UPI instead.')
    } finally {
      setBusy(false)
    }
  }

  const paidMsg = branch
    ? paid
      ? `Hello Brownie Bakers ${branch.name}! I have paid ${rupees(paid.amount)} online${ref ? ` for order ${ref.trim()}` : ''}. Razorpay payment ID: ${paid.paymentId}.`
      : `Hello Brownie Bakers ${branch.name}! I have paid ${valid ? rupees(value) : ''} by UPI${ref ? ` for order ${ref.trim()}` : ''}. Sending the payment screenshot here.`
    : ''

  return (
    <div className="pay-page">
      <header className="menu-hero">
        <div className="wrap">
          <p className="eyebrow">Pay online</p>
          <h1 className="h1">Pay <em>online</em></h1>
          <p className="menu-hero__lead">
            Pay the amount your branch confirmed on WhatsApp (GST is extra on many items).
            {rzp?.enabled ? ' Pay by UPI, card, net banking or wallet through Razorpay, or scan the shop’s UPI QR code.' : ' Pay with GPay, PhonePe, Paytm or BHIM, then send us the payment screenshot.'}
          </p>
        </div>
      </header>

      <div className="wrap pay-page__body">
        {upi.testMode && <p className="pay__test">Test mode: the UPI QR and app link pay the developer's UPI, not the bakery.</p>}
        {rzp?.testMode && <p className="pay__test">Razorpay test mode: no real money is taken.</p>}

        <div className="pay__grid pay__grid--page">
          <section className="pay pay--qr" aria-labelledby="qr-title">
            <h2 id="qr-title" className="h3">{rzp?.enabled ? 'Or scan the shop’s UPI QR' : 'Scan to pay'}</h2>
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
            {paid ? (
              <div className="pay__done" role="status">
                <CircleCheck size={40} aria-hidden="true" />
                <h2 id="app-title" className="h3">Payment received: {rupees(paid.amount)}</h2>
                <p className="pay__fine">Razorpay payment ID <code>{paid.paymentId}</code>. Your branch can see it too.</p>
              </div>
            ) : (
            <>
            <h2 id="app-title" className="h3">{rzp?.enabled ? 'Pay online' : 'Or pay with your UPI app'}</h2>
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

            {rzp?.enabled && (
              <>
                <button type="button" className="btn btn--primary btn--block" onClick={payOnline} disabled={!valid || !branch || busy}>
                  <CreditCard size={18} /> {busy ? 'Opening Razorpay…' : valid && branch ? `Pay ${rupees(value)}: UPI, card or net banking` : 'Choose your branch and amount'}
                </button>
                {payErr && <p className="field__error" role="alert">{payErr}</p>}
                <p className="form__fine">Secure checkout by Razorpay. This website never sees your card, bank or UPI PIN.</p>
              </>
            )}
            <a className={`btn ${rzp?.enabled ? 'btn--secondary' : 'btn--primary'} btn--block ${valid ? '' : 'is-disabled'}`} href={valid ? upiLink(upi, value, note) : undefined} aria-disabled={!valid}>
              <Smartphone size={18} /> {valid ? `Pay ${rupees(value)} with UPI app` : 'Enter an amount to pay'}
            </a>
            <p className="form__fine">Opens GPay, PhonePe, Paytm or BHIM on your phone with the amount filled in. On a computer, scan the QR with your phone instead.</p>
            </>
            )}

            {branch ? (
              <a className="btn btn--secondary btn--block" href={waLink(branch.whatsapp, paidMsg)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={18} /> {paid ? `Tell ${branch.name} on WhatsApp` : `I've paid: send screenshot to ${branch.name}`}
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

/** Razorpay's checkout script, loaded only when someone presses Pay. */
let checkoutP
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  checkoutP ||= new Promise((resolve, reject) => {
    const sc = document.createElement('script')
    sc.src = 'https://checkout.razorpay.com/v1/checkout.js'
    sc.onload = () => resolve()
    sc.onerror = () => {
      checkoutP = null
      reject(new Error('Could not load Razorpay. Check your connection, or pay by UPI instead.'))
    }
    document.head.appendChild(sc)
  })
  return checkoutP
}
