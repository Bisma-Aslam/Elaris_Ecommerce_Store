const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    image: { type: String, default: '' },
    images: { type: [String], default: [] },
    category: { type: String, required: true, trim: true },
    subCategory: { type: String, default: '', trim: true },
    stock: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['active', 'inactive', 'out_of_stock', 'draft'],
      default: 'active',
    },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    isNew: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    imageAlt: { type: String, trim: true },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    seoKeywords: { type: String, trim: true },
    seoTags: { type: [String], default: [] },
    colorVariants: {
      type: [
        new mongoose.Schema(
          {
            name: { type: String, required: true, trim: true },
            hexCode: { type: String, trim: true },
            image: { type: String, required: true, trim: true },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  {
    timestamps: true,
    suppressReservedKeysWarning: true,
  }
);

module.exports = mongoose.model('Product', productSchema);