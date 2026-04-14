const Product = require('../models/Product');
const slugify = require('slugify');
const { schedulePrerender } = require('../utils/prerender');
const { generateSeoSuggestions } = require('../services/aiClient');

const ensureBoolean = (value, fallback = false) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lowered = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(lowered)) return true;
    if (['false', '0', 'no', 'off'].includes(lowered)) return false;
  }
  return fallback;
};

const toNumber = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const normaliseCategory = (value = '') => value.trim().toLowerCase();

const buildImageList = (files = []) => files.map(file => `/uploads/${file.filename}`);

const getUploadedFiles = (filesMap = {}, key) => {
  if (!filesMap || typeof filesMap !== 'object') return [];
  const value = filesMap[key];
  return Array.isArray(value) ? value : [];
};

const parseJsonArray = (value, fallback = []) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (_err) {
      return fallback;
    }
  }
  return fallback;
};

const buildColorVariants = (metadata = [], variantImagePaths = []) =>
  metadata
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return null;
      const name = typeof entry.name === 'string' ? entry.name.trim() : '';
      if (!name) return null;
      const hexCode = typeof entry.hexCode === 'string' ? entry.hexCode.trim() : '';
      const index = Number(entry.imageIndex);
      let image = '';
      if (Number.isInteger(index) && index >= 0 && variantImagePaths[index]) {
        image = variantImagePaths[index];
      } else if (typeof entry.image === 'string') {
        image = entry.image;
      }
      if (!image) return null;
      return {
        name,
        hexCode,
        image,
      };
    })
    .filter(Boolean);

const mergeImageCollections = (primary = [], variantPaths = [], colorVariants = []) => {
  const combined = [...primary, ...variantPaths];
  colorVariants.forEach((variant) => {
    if (variant && variant.image) {
      combined.push(variant.image);
    }
  });
  return combined.filter(Boolean);
};

const normaliseSlug = (value = '') => {
  if (!value || typeof value !== 'string') return '';
  const slug = slugify(value, { lower: true, strict: true });
  return slug;
};

const ensureUniqueSlug = async (inputSlug, excludeId = null) => {
  const fallback = Date.now().toString(36);
  const base = normaliseSlug(inputSlug) || fallback;
  let candidate = base;
  let suffix = 1;

  const buildQuery = (value) =>
    excludeId
      ? { slug: value, _id: { $ne: excludeId } }
      : { slug: value };

  // Ensure uniqueness to avoid Mongo duplicate key errors
  while (await Product.exists(buildQuery(candidate))) {
    candidate = `${base}-${suffix++}`;
  }

  return candidate;
};

exports.getAll = async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    res.json(p);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      subCategory,
      stock,
      status,
      rating,
      reviews,
      isNew,
      isBestSeller,
      inStock,
      imageUrl,
      imageAlt,
      seoTitle,
      seoDescription,
      seoKeywords,
      seoTags,
      colorVariants: rawColorVariants,
      slug: requestedSlug,
    } = req.body;

    const imageUploads = buildImageList(getUploadedFiles(req.files, 'images'));
    const variantUploads = buildImageList(getUploadedFiles(req.files, 'variantImages'));
    const colorVariantsMetadata = parseJsonArray(rawColorVariants);
    const colorVariants = buildColorVariants(colorVariantsMetadata, variantUploads);
    const uploads = mergeImageCollections(imageUploads, variantUploads, colorVariants);
    const image = uploads[0] || imageUrl || req.body.image || '';
    const parsedStock = toNumber(stock, 0);
    const slugSource = requestedSlug || name;
    const slug = await ensureUniqueSlug(slugSource, null);

    const product = new Product({
      name,
      slug,
      description,
      price: toNumber(price, 0),
      originalPrice: originalPrice !== undefined ? toNumber(originalPrice, undefined) : undefined,
      image,
      images: uploads,
      category: normaliseCategory(category),
      subCategory: normaliseCategory(subCategory || req.body.sub_category),
      stock: parsedStock,
      status: status || (parsedStock > 0 ? 'active' : 'out_of_stock'),
      rating: rating !== undefined ? toNumber(rating, 4.5) : undefined,
      reviews: reviews !== undefined ? toNumber(reviews, 0) : undefined,
      isNew: ensureBoolean(isNew),
      isBestSeller: ensureBoolean(isBestSeller),
      inStock: ensureBoolean(inStock, parsedStock > 0),
      imageAlt,
      seoTitle,
      seoDescription,
      seoKeywords,
      seoTags: parseJsonArray(seoTags, []).map((tag) => String(tag).trim()).filter(Boolean),
      colorVariants,
    });

    await product.save();
    res.status(201).json(product);
    schedulePrerender();
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Not found' });

    const {
      name,
      description,
      price,
      originalPrice,
      category,
      subCategory,
      stock,
      status,
      rating,
      reviews,
      isNew,
      isBestSeller,
      inStock,
      imageUrl,
      imageAlt,
      seoTitle,
      seoDescription,
      seoKeywords,
      seoTags,
      colorVariants: rawColorVariants,
      slug: requestedSlug,
    } = req.body;

    const previousName = existing.name;
    const trimmedName = typeof name === 'string' ? name.trim() : undefined;
    if (trimmedName) {
      existing.name = trimmedName;
    }

    if (requestedSlug !== undefined) {
      const slugSource = requestedSlug || existing.name || previousName;
      existing.slug = await ensureUniqueSlug(slugSource, existing._id);
    } else if (trimmedName && trimmedName !== previousName) {
      existing.slug = await ensureUniqueSlug(existing.name, existing._id);
    }

    if (description !== undefined) existing.description = description;
    if (price !== undefined) existing.price = toNumber(price, existing.price);
    if (originalPrice !== undefined) existing.originalPrice = toNumber(originalPrice, existing.originalPrice);
    if (category !== undefined) existing.category = normaliseCategory(category);
    if (subCategory !== undefined || req.body.sub_category !== undefined) {
      existing.subCategory = normaliseCategory(subCategory || req.body.sub_category);
    }
    if (stock !== undefined) {
      const parsedStock = toNumber(stock, existing.stock);
      existing.stock = parsedStock;
      // Automatically update stock-related flags when values provided
      if (inStock === undefined) {
        existing.inStock = parsedStock > 0;
      }
      if (status === undefined && parsedStock === 0) {
        existing.status = 'out_of_stock';
      }
    }
    if (status !== undefined) existing.status = status;
    if (rating !== undefined) existing.rating = toNumber(rating, existing.rating);
    if (reviews !== undefined) existing.reviews = toNumber(reviews, existing.reviews);
    if (isNew !== undefined) existing.isNew = ensureBoolean(isNew, existing.isNew);
    if (isBestSeller !== undefined) existing.isBestSeller = ensureBoolean(isBestSeller, existing.isBestSeller);
    if (inStock !== undefined) existing.inStock = ensureBoolean(inStock, existing.inStock);
    if (imageAlt !== undefined) existing.imageAlt = imageAlt;
    if (seoTitle !== undefined) existing.seoTitle = seoTitle;
    if (seoDescription !== undefined) existing.seoDescription = seoDescription;
    if (seoKeywords !== undefined) existing.seoKeywords = seoKeywords;
    if (seoTags !== undefined) {
      existing.seoTags = parseJsonArray(seoTags, []).map((tag) => String(tag).trim()).filter(Boolean);
    }

    const imageUploads = buildImageList(getUploadedFiles(req.files, 'images'));
    const variantUploads = buildImageList(getUploadedFiles(req.files, 'variantImages'));
    const colorVariantsMetadata = parseJsonArray(rawColorVariants);
    const newColorVariants = buildColorVariants(colorVariantsMetadata, variantUploads);

    if (newColorVariants.length) {
      existing.colorVariants = newColorVariants;
    }

    const uploads = mergeImageCollections(imageUploads, variantUploads, existing.colorVariants || []);
    if (uploads.length) {
      existing.images = uploads;
      existing.image = uploads[0];
    } else if (imageUrl || req.body.image) {
      existing.image = imageUrl || req.body.image;
    }

    await existing.save();
    res.json(existing);
    schedulePrerender();
  } catch (err) {
    next(err);
  }
};

exports.enhanceWithAi = async (req, res, next) => {
  try {
    const payload = {
      name: req.body.name,
      category: req.body.category,
      subCategory: req.body.subCategory,
      price: req.body.price,
      materials: req.body.materials,
      gemstones: req.body.gemstones,
      occasion: req.body.occasion,
      audience: req.body.audience,
      tone: req.body.tone,
      highlights: req.body.highlights,
      keywords: req.body.keywords,
      userKeywords: req.body.userKeywords,
      tags: req.body.tags,
      description: req.body.description,
    };

    const result = await generateSeoSuggestions(payload);
    if (process.env.NODE_ENV !== 'test') {
      console.log('[AI] suggestions ready', {
        name: payload.name,
        category: payload.category,
        metaTitle: result?.suggestions?.metaTitle,
        slug: result?.suggestions?.slug,
        keywordSample: Array.isArray(result?.suggestions?.keywords)
          ? result.suggestions.keywords.slice(0, 5)
          : [],
      });
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};