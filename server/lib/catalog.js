import { getSetting } from '../db.js'

export function productRow(p) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    category: p.category_id,
    price: p.price_paise == null ? null : p.price_paise / 100,
    pricePaise: p.price_paise,
    image: p.image,
    available: Boolean(p.available),
    featured: Boolean(p.featured),
    verified: Boolean(p.verified),
    sort: p.sort,
  }
}

export function listCategories(db) {
  return db.prepare('SELECT id, label FROM categories ORDER BY sort, label').all()
}

export function publicSettings(db, cfg) {
  const features = getSetting(db, 'features')
  const ordering = getSetting(db, 'ordering')
  const paymentsLive = features.onlineOrdering && features.onlinePayments && cfg.razorpay.enabled
  return {
    business: getSetting(db, 'business'),
    features: {
      ...features,
      // what the storefront can actually offer right now
      onlinePayments: paymentsLive,
      payAtStore: features.onlineOrdering && (features.payAtStore || !paymentsLive),
    },
    ordering: {
      deliveryFeePaise: ordering.deliveryFeePaise,
      freeDeliveryAbovePaise: ordering.freeDeliveryAbovePaise,
      minOrderPaise: ordering.minOrderPaise,
      leadTimeHours: ordering.leadTimeHours,
      deliveryNote: ordering.deliveryNote,
      maxQtyPerItem: ordering.maxQtyPerItem,
    },
    razorpayKeyId: paymentsLive ? cfg.razorpay.keyId : null,
  }
}

export function orderView(db, order, { admin = false } = {}) {
  const items = db
    .prepare('SELECT product_id, name, unit_price_paise, qty, line_total_paise FROM order_items WHERE order_id = ? ORDER BY id')
    .all(order.id)
    .map((i) => ({ productId: i.product_id, name: i.name, unitPricePaise: i.unit_price_paise, qty: i.qty, lineTotalPaise: i.line_total_paise }))
  const base = {
    publicId: order.public_id,
    status: order.status,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    subtotalPaise: order.subtotal_paise,
    deliveryFeePaise: order.delivery_fee_paise,
    totalPaise: order.total_paise,
    fulfilment: order.fulfilment,
    branchId: order.branch_id,
    scheduledDate: order.scheduled_date,
    scheduledTime: order.scheduled_time,
    customerName: order.customer_name,
    createdAt: order.created_at,
    items,
  }
  if (!admin) return base
  return {
    ...base,
    id: order.id,
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email,
    address: order.address,
    notes: order.notes,
    razorpayOrderId: order.razorpay_order_id,
    razorpayPaymentId: order.razorpay_payment_id,
    paidAt: order.paid_at,
    updatedAt: order.updated_at,
  }
}

export const ORDER_STATUSES = ['pending_payment', 'placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled', 'expired']
export const PAYMENT_STATUSES = ['unpaid', 'paid', 'failed', 'refunded']
