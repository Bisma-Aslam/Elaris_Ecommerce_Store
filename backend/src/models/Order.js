const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, trim: true },
    productName: { type: String, required: true, trim: true },
    productSlug: { type: String, trim: true },
    image: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    customer: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      phone: { type: String, trim: true },
    },
    shippingAddress: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, default: 'Pakistan', trim: true },
    },
    items: {
      type: [orderItemSchema],
      validate: [
        (items) => Array.isArray(items) && items.length > 0,
        'Order must contain at least one item',
      ],
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      tax: { type: Number, required: true, min: 0 },
      shipping: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
      currency: { type: String, default: 'PKR' },
    },
    payment: {
      method: { type: String, default: 'card' },
      status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'paid' },
      cardLast4: { type: String, trim: true },
      cardHolder: { type: String, trim: true },
      cardBrand: { type: String, trim: true },
      stripePaymentIntentId: { type: String, trim: true },
      stripeChargeId: { type: String, trim: true },
      receiptUrl: { type: String, trim: true },
    },
    notes: { type: String, trim: true },
    source: { type: String, default: 'storefront', trim: true },
  },
  {
    timestamps: true,
    minimize: true,
  }
);

orderSchema.index({ orderNumber: 1 }, { unique: true });

module.exports = mongoose.model('Order', orderSchema);
