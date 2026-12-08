let loading
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.async = true
    s.onload = () => resolve(window.Razorpay)
    s.onerror = () => {
      loading = null
      reject(new Error('Could not load the payment window. Check your connection and try again.'))
    }
    document.head.appendChild(s)
  })
  return loading
}

/** Opens Razorpay Checkout; resolves with the handler response, rejects if dismissed or failed. */
export async function payWithRazorpay(payment, { description, themeColor = '#24130F' } = {}) {
  const Razorpay = await loadRazorpay()
  return new Promise((resolve, reject) => {
    const rzp = new Razorpay({
      key: payment.keyId,
      order_id: payment.razorpayOrderId,
      amount: payment.amount,
      currency: payment.currency,
      name: payment.name,
      description,
      image: `${location.origin}/brand/logo-192.png`,
      prefill: payment.prefill,
      theme: { color: themeColor },
      handler: resolve,
      modal: { ondismiss: () => reject(Object.assign(new Error('Payment was cancelled.'), { dismissed: true })), confirm_close: true },
    })
    rzp.on('payment.failed', (r) => reject(new Error(r?.error?.description || 'Payment failed. Please try again.')))
    rzp.open()
  })
}
