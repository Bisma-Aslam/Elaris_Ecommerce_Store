const Order = require('../models/Order');
const Stripe = require('stripe');

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, { apiVersion: '2023-10-16' })
  : null;

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed'];

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toQuantity = (value, fallback = 1) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.floor(parsed));
};

const normaliseString = (value, fallback = '') => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed || fallback;
  }
  return fallback;
};

const generateOrderNumber = async () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  let attempt = 0;
  while (attempt < 5) {
    attempt += 1;
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `ORD-${datePart}-${suffix}`;
    const exists = await Order.exists({ orderNumber: candidate });
    if (!exists) {
      return candidate;
    }
  }
  return `ORD-${datePart}-${Date.now().toString().slice(-5)}`;
};

const normaliseItems = (rawItems = []) => {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .map((item) => {
      if (!item) return null;
      const productName = normaliseString(item.productName || item.name);
      if (!productName) return null;
      const quantity = toQuantity(item.quantity, 1);
      const price = toNumber(item.price, 0);
      return {
        productId: normaliseString(item.productId || item.backendId || item.id),
        productName,
        productSlug: normaliseString(item.productSlug || item.slug),
        image: normaliseString(item.image),
        quantity,
        price,
      };
    })
    .filter((item) => item !== null);
};

const computePricing = (items, overrides = {}) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxRate = typeof overrides.taxRate === 'number' ? overrides.taxRate : 0.08;
  const tax = overrides.tax !== undefined ? toNumber(overrides.tax, 0) : Number((subtotal * taxRate).toFixed(2));
  const shipping = overrides.shipping !== undefined ? toNumber(overrides.shipping, 0) : subtotal > 1000 ? 0 : 25;
  const total = overrides.total !== undefined ? toNumber(overrides.total, 0) : Number((subtotal + tax + shipping).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    tax,
    shipping,
    total,
    currency: overrides.currency || 'PKR',
  };
};

const normaliseCustomer = (rawCustomer = {}) => {
  const firstName = normaliseString(rawCustomer.firstName || rawCustomer.first_name);
  const lastName = normaliseString(rawCustomer.lastName || rawCustomer.last_name);
  const email = normaliseString(rawCustomer.email);
  if (!firstName || !lastName || !email) {
    return null;
  }
  return {
    firstName,
    lastName,
    email: email.toLowerCase(),
    phone: normaliseString(rawCustomer.phone || rawCustomer.phoneNumber),
  };
};

const normaliseShippingAddress = (raw = {}) => {
  const line1 = normaliseString(raw.line1 || raw.address || raw.addressLine1);
  const line2 = normaliseString(raw.line2 || raw.addressLine2);
  const city = normaliseString(raw.city);
  const state = normaliseString(raw.state || raw.region);
  const postalCode = normaliseString(raw.postalCode || raw.zipCode || raw.postal_code);
  if (!line1 || !city || !state || !postalCode) {
    return null;
  }
  return {
    line1,
    line2,
    city,
    state,
    postalCode,
    country: normaliseString(raw.country, 'Pakistan'),
  };
};

const ensureStripeConfigured = () => {
  if (!stripe) {
    const error = new Error('Stripe is not configured');
    error.status = 500;
    throw error;
  }
  return stripe;
};

const toMinorUnits = (amount) => {
  const numeric = toNumber(amount, 0);
  return Math.round(numeric * 100);
};

const extractStripeChargeDetails = (paymentIntent) => {
  const charge =
    (typeof paymentIntent.latest_charge === 'object' && paymentIntent.latest_charge) ||
    paymentIntent.charges?.data?.[0];

  if (!charge) {
    return {};
  }

  const cardDetails = charge.payment_method_details?.card || {};
  return {
    stripeChargeId: charge.id,
    receiptUrl: charge.receipt_url,
    cardLast4: cardDetails.last4,
    cardBrand: cardDetails.brand,
    cardHolder: charge.billing_details?.name,
  };
};

const buildPaymentRecord = async (paymentInput = {}, pricing = {}) => {
  const baseRecord = {
    method: normaliseString(paymentInput.method, stripe ? 'stripe' : 'card'),
    status: paymentInput.status && PAYMENT_STATUSES.includes(paymentInput.status) ? paymentInput.status : 'paid',
    cardLast4: normaliseString(paymentInput.cardLast4 || paymentInput.last4),
    cardHolder: normaliseString(paymentInput.cardHolder || paymentInput.nameOnCard),
    cardBrand: normaliseString(paymentInput.cardBrand || paymentInput.brand),
  };

  const intentId = normaliseString(
    paymentInput.stripePaymentIntentId || paymentInput.paymentIntentId || paymentInput.intentId
  );

  if (!intentId) {
    return baseRecord;
  }

  const stripeClient = ensureStripeConfigured();
  const paymentIntent = await stripeClient.paymentIntents.retrieve(intentId, {
    expand: ['latest_charge'],
  });

  const expectedAmount = toMinorUnits(pricing.total || 0);
  if (expectedAmount <= 0) {
    const error = new Error('Order total must be greater than zero');
    error.status = 400;
    throw error;
  }

  if (paymentIntent.amount !== expectedAmount) {
    const error = new Error('Payment amount does not match order total');
    error.status = 400;
    throw error;
  }

  if (paymentIntent.status !== 'succeeded') {
    const error = new Error('Payment has not completed');
    error.status = 400;
    throw error;
  }

  const chargeDetails = extractStripeChargeDetails(paymentIntent);

  return {
    method: 'stripe',
    status: 'paid',
    cardLast4: chargeDetails.cardLast4 || baseRecord.cardLast4,
    cardHolder: chargeDetails.cardHolder || baseRecord.cardHolder,
    cardBrand: chargeDetails.cardBrand || baseRecord.cardBrand,
    stripePaymentIntentId: paymentIntent.id,
    stripeChargeId: chargeDetails.stripeChargeId,
    receiptUrl: chargeDetails.receiptUrl,
  };
};

exports.getAll = async (req, res, next) => {
  try {
    const query = {};
    if (req.query?.email) {
      query['customer.email'] = normaliseString(req.query.email).toLowerCase();
    }
    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

exports.createPaymentIntent = async (req, res, next) => {
  try {
    if (!stripe) {
      return res.status(500).json({ message: 'Payment processing is not configured' });
    }

    const payload = req.body || {};
    const items = normaliseItems(payload.items);
    if (!items.length) {
      return res.status(400).json({ message: 'Order items are required' });
    }

    const pricing = computePricing(items, payload.pricing || payload.summary || {});
    if (!Number.isFinite(pricing.total) || pricing.total <= 0) {
      return res.status(400).json({ message: 'Order total must be greater than zero' });
    }

    const customer = normaliseCustomer(payload.customer || payload.contact) || {};
    const intent = await ensureStripeConfigured().paymentIntents.create({
      amount: toMinorUnits(pricing.total),
      currency: normaliseString(pricing.currency, 'PKR').toLowerCase() || 'pkr',
      automatic_payment_methods: { enabled: true },
      receipt_email: customer.email || undefined,
      metadata: {
        subtotal: String(pricing.subtotal),
        tax: String(pricing.tax),
        shipping: String(pricing.shipping),
      },
      description: `Elaris order for ${customer.email || 'guest customer'}`,
    });

    res.status(201).json({
      clientSecret: intent.client_secret,
      paymentIntentId: intent.id,
      amount: pricing.total,
      currency: pricing.currency || 'PKR',
      pricing,
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const payload = req.body || {};
    const items = normaliseItems(payload.items);
    if (!items.length) {
      return res.status(400).json({ message: 'Order items are required' });
    }

    const customer = normaliseCustomer(payload.customer || payload.contact);
    if (!customer) {
      return res.status(400).json({ message: 'Customer information is incomplete' });
    }

    const shippingAddress = normaliseShippingAddress(payload.shippingAddress || payload.shipping || payload.address);
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is incomplete' });
    }

    const pricing = computePricing(items, payload.pricing || payload.summary || {});
    const paymentInput = payload.payment || {};
    const paymentRecord = await buildPaymentRecord(paymentInput, pricing);

    const order = await Order.create({
      orderNumber: await generateOrderNumber(),
      status: payload.status && ORDER_STATUSES.includes(payload.status) ? payload.status : 'pending',
      customer,
      shippingAddress,
      items,
      pricing,
      payment: paymentRecord,
      notes: normaliseString(payload.notes),
      source: normaliseString(payload.source, 'storefront'),
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body || {};
    if (!status || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    if (paymentStatus && PAYMENT_STATUSES.includes(paymentStatus)) {
      order.payment.status = paymentStatus;
    }
    await order.save();

    res.json(order);
  } catch (error) {
    next(error);
  }
};
