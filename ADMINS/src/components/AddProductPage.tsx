import { useState, useEffect, useRef, useCallback, useMemo, type ChangeEvent, type FormEvent } from 'react';
import { useApp, type CreateProductInput } from '../contexts/AppContext';
import type { Product } from '../types';
import { X, Upload, ImageIcon, Plus, ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { toast } from 'sonner';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { slugify, stripHtml } from '../utils/seo';
import { enhanceProductSeo } from '../services/api';
import { formatCurrency } from '../utils/currency';

type CategoryOption = {
  value: string;
  label: string;
  subCategories: Array<{ value: string; label: string }>;
};

const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    value: 'rings',
    label: 'Rings',
    subCategories: [
      { value: 'engagement', label: 'Engagement Rings' },
      { value: 'wedding', label: 'Wedding Bands' },
      { value: 'promise', label: 'Promise Rings' },
      { value: 'cocktail', label: 'Cocktail Rings' },
      { value: 'vintage', label: 'Vintage Rings' },
    ],
  },
  {
    value: 'necklaces',
    label: 'Necklaces',
    subCategories: [
      { value: 'diamond', label: 'Diamond Necklaces' },
      { value: 'pearl', label: 'Pearl Necklaces' },
      { value: 'chains', label: 'Chain Necklaces' },
      { value: 'pendant', label: 'Pendant Necklaces' },
      { value: 'statement', label: 'Statement Necklaces' },
    ],
  },
  {
    value: 'earrings',
    label: 'Earrings',
    subCategories: [
      { value: 'studs', label: 'Stud Earrings' },
      { value: 'hoops', label: 'Hoop Earrings' },
      { value: 'drops', label: 'Drop Earrings' },
      { value: 'chandelier', label: 'Chandelier Earrings' },
      { value: 'vintage', label: 'Vintage Earrings' },
    ],
  },
  {
    value: 'bracelets',
    label: 'Bracelets',
    subCategories: [
      { value: 'tennis', label: 'Tennis Bracelets' },
      { value: 'pearl', label: 'Pearl Bracelets' },
      { value: 'chains', label: 'Chain Bracelets' },
      { value: 'charm', label: 'Charm Bracelets' },
      { value: 'bangles', label: 'Bangle Sets' },
      { value: 'cuff', label: 'Cuff Bracelets' },
    ],
  },
];

const DEFAULT_COLOR_HEX = '#D97706';
const SEO_DESCRIPTION_LIMIT = 160;
type ProductStatus = Product['status'];

type ColorVariantForm = {
  id: string;
  name: string;
  hexCode: string;
  imageFile: File | null;
  previewUrl: string;
};

type ProductFormState = {
  name: string;
  price: string;
  originalPrice: string;
  stock: string;
  category: string;
  subCategory: string;
  description: string;
  status: ProductStatus;
  isNew: boolean;
  isBestSeller: boolean;
  inStock: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoTags: string[];
  slug: string;
  imageAlt: string;
};

type AiSuggestionPayload = {
  metaTitle?: string;
  metaDescription?: string;
  description?: string;
  simpleDescription?: string;
  keywords?: string[];
  longTailKeywords?: string[];
  tags?: string[];
  slug?: string;
};

const createInitialFormState = (): ProductFormState => ({
  name: '',
  price: '',
  originalPrice: '',
  stock: '',
  category: '',
  subCategory: '',
  description: '',
  status: 'active',
  isNew: false,
  isBestSeller: false,
  inStock: true,
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  seoTags: [],
  slug: '',
  imageAlt: '',
});

const createEmptyVariantDraft = (): ColorVariantForm => ({
  id: '',
  name: '',
  hexCode: DEFAULT_COLOR_HEX,
  imageFile: null,
  previewUrl: '',
});

const splitCommaSeparated = (value?: string) => {
  if (!value) return [];
  return value
    .split(/,|\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
};

const mergeUniqueStrings = (...groups: Array<string[]>) => {
  const seen = new Set<string>();
  const result: string[] = [];
  groups.forEach((group) => {
    group.forEach((entry) => {
      const normalised = entry.trim();
      if (!normalised) return;
      const key = normalised.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      result.push(normalised);
    });
  });
  return result;
};

const buildTagListFromKeywords = (keywords: string[], limit = 12) =>
  keywords
    .map((keyword) =>
      keyword
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    )
    .filter(Boolean)
    .slice(0, limit);

const formatAiDescription = (value?: string) => {
  if (!value) return '';
  if (/<p|<br\/?/i.test(value)) {
    return value;
  }
  return value
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${block}</p>`)
    .join('');
};

const buildSlugCandidate = (...values: Array<string | undefined>) => {
  for (const value of values) {
    const slug = slugify(value);
    if (slug) return slug;
  }
  return '';
};

const ensureText = (value?: string, fallback = '') => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) return trimmed;
  }
  return fallback;
};

const pickTextCandidate = (...values: Array<string | undefined>) => {
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const trimmed = value.trim();
    if (trimmed) {
      return trimmed;
    }
  }
  return '';
};

const applyAiSuggestions = (
  prev: ProductFormState,
  suggestions: AiSuggestionPayload,
  keywordSeeds: string[],
  slugEditedManually: boolean
): ProductFormState => {
  const aiKeywords = Array.isArray(suggestions.keywords) ? suggestions.keywords : [];
  const aiLongTail = Array.isArray(suggestions.longTailKeywords) ? suggestions.longTailKeywords : [];
  const aiTags = Array.isArray(suggestions.tags) ? suggestions.tags : [];

  const mergedKeywords = mergeUniqueStrings(
    splitCommaSeparated(prev.seoKeywords),
    keywordSeeds,
    aiKeywords,
    aiLongTail
  );

  const generatedTagsSource =
    aiTags.length > 0 ? aiTags : mergeUniqueStrings(aiKeywords, aiLongTail, keywordSeeds);
  const generatedTags = buildTagListFromKeywords(generatedTagsSource);
  const mergedTags = mergeUniqueStrings(prev.seoTags, generatedTags).slice(0, 12);

  const candidateSlug =
    slugEditedManually && prev.slug
      ? prev.slug
      : buildSlugCandidate(
          suggestions.slug,
          suggestions.metaTitle,
          suggestions.simpleDescription,
          prev.name,
          prev.seoTitle
        );

  const descriptionSource =
    pickTextCandidate(suggestions.description, suggestions.simpleDescription, suggestions.metaDescription) ||
    prev.description;
  const seoDescriptionSource =
    pickTextCandidate(
      suggestions.metaDescription,
      suggestions.simpleDescription,
      suggestions.description,
      stripHtml(prev.seoDescription)
    ) || prev.seoDescription;

  const formattedDescription = descriptionSource ? formatAiDescription(descriptionSource) : prev.description;
  const formattedSeoDescription = seoDescriptionSource ? formatAiDescription(seoDescriptionSource) : prev.seoDescription;
  const nextSeoTitle = ensureText(suggestions.metaTitle, prev.seoTitle || prev.name);
  const nextImageAlt = ensureText(prev.imageAlt, nextSeoTitle || prev.name);

  return {
    ...prev,
    seoTitle: nextSeoTitle,
    seoDescription: formattedSeoDescription,
    seoKeywords: mergedKeywords.join(', '),
    seoTags: mergedTags,
    description: formattedDescription,
    imageAlt: nextImageAlt,
    slug: candidateSlug || prev.slug || slugify(prev.name),
  };
};

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['link'],
    ['clean'],
  ],
};

const quillFormats = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'list',
  'bullet',
  'align',
  'link',
];

export function AddProductPage() {
  const { addProduct, setCurrentPage } = useApp();

  const [formData, setFormData] = useState<ProductFormState>(() => createInitialFormState());
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [colorVariants, setColorVariants] = useState<ColorVariantForm[]>([]);
  const [variantDraft, setVariantDraft] = useState<ColorVariantForm>(() => createEmptyVariantDraft());
  const variantImageInputRef = useRef<HTMLInputElement>(null);

  const [tagInput, setTagInput] = useState('');
  const [aiKeywordHints, setAiKeywordHints] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [slugEditedManually, setSlugEditedManually] = useState(false);

  const selectedCategoryOption = useMemo(
    () => CATEGORY_OPTIONS.find((option) => option.value === formData.category),
    [formData.category]
  );
  const selectedSubCategoryOption = useMemo(
    () => selectedCategoryOption?.subCategories.find((option) => option.value === formData.subCategory),
    [selectedCategoryOption, formData.subCategory]
  );

  const plainSeoDescription = useMemo(() => stripHtml(formData.seoDescription), [formData.seoDescription]);
  const seoDescriptionLength = plainSeoDescription.length;
  const isSeoDescriptionOverLimit = seoDescriptionLength > SEO_DESCRIPTION_LIMIT;

  const discountPercentage = useMemo(() => {
    const price = parseFloat(formData.price);
    const original = parseFloat(formData.originalPrice);
    if (!price || !original || original <= price) return 0;
    return Math.round(((original - price) / original) * 100);
  }, [formData.price, formData.originalPrice]);

  const handleOpenFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (imageUrl && imageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageUrl);
    }
    const preview = URL.createObjectURL(file);
    setImageFile(file);
    setImageUrl(preview);
  };

  const handleRemoveImage = useCallback(() => {
    if (imageUrl && imageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl('');
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [imageUrl]);

  const resetVariantDraft = useCallback((revokePreview = true) => {
    setVariantDraft((prev) => {
      if (revokePreview && prev.previewUrl && prev.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(prev.previewUrl);
      }
      return createEmptyVariantDraft();
    });
    if (variantImageInputRef.current) {
      variantImageInputRef.current.value = '';
    }
  }, []);

  const handleVariantDraftChange = (field: 'name' | 'hexCode', value: string) => {
    setVariantDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleVariantImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setVariantDraft((prev) => {
      if (prev.previewUrl && prev.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(prev.previewUrl);
      }
      return { ...prev, imageFile: file, previewUrl: preview };
    });
  };

  const handleAddColorVariant = () => {
    const name = variantDraft.name.trim();
    if (!name) {
      toast.error('Enter a variant name first');
      return;
    }
    if (!variantDraft.imageFile) {
      toast.error('Upload an image for this variant');
      return;
    }
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
    setColorVariants((prev) => [...prev, { ...variantDraft, id }]);
    resetVariantDraft(false);
  };

  const handleRemoveVariant = useCallback((variantId: string) => {
    setColorVariants((prev) => {
      const target = prev.find((variant) => variant.id === variantId);
      if (target?.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((variant) => variant.id !== variantId);
    });
  }, []);

  const addTag = () => {
    const value = tagInput.trim();
    if (!value) return;
    setFormData((prev) => {
      if (prev.seoTags.some((existing) => existing.toLowerCase() === value.toLowerCase())) {
        return prev;
      }
      return { ...prev, seoTags: [...prev.seoTags, value] };
    });
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      seoTags: prev.seoTags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSlugInputChange = (value: string) => {
    setSlugEditedManually(true);
    setFormData((prev) => ({ ...prev, slug: slugify(value) }));
  };

  const handleGenerateSlug = () => {
    const candidate = buildSlugCandidate(formData.name, formData.seoTitle, formData.slug, Date.now().toString());
    if (!candidate) {
      toast.error('Add a product name to generate a slug');
      return;
    }
    setSlugEditedManually(true);
    setFormData((prev) => ({ ...prev, slug: candidate }));
  };

  useEffect(() => {
    if (slugEditedManually) return;
    setFormData((prev) => {
      const autoSlug = slugify(prev.name || '');
      if (prev.slug === autoSlug) {
        return prev;
      }
      return { ...prev, slug: autoSlug };
    });
  }, [formData.name, slugEditedManually]);

  const resetForm = useCallback(() => {
    setFormData(createInitialFormState());
    setAiKeywordHints('');
    setTagInput('');
    setSlugEditedManually(false);
    setColorVariants((prev) => {
      prev.forEach((variant) => {
        if (variant.previewUrl && variant.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(variant.previewUrl);
        }
      });
      return [];
    });
    resetVariantDraft();
    handleRemoveImage();
  }, [handleRemoveImage, resetVariantDraft]);

  const handleEnhanceWithAi = useCallback(async () => {
    if (!formData.name.trim()) {
      toast.error('Add a product name so AI has context');
      return;
    }

    setIsEnhancing(true);
    try {
      const baseKeywords = splitCommaSeparated(formData.seoKeywords);
      const hintKeywords = splitCommaSeparated(aiKeywordHints);
      const keywordSeeds = mergeUniqueStrings(baseKeywords, hintKeywords);

      const response = await enhanceProductSeo({
        name: formData.name,
        category: formData.category,
        subCategory: formData.subCategory,
        price: formData.price,
        keywords: keywordSeeds,
        userKeywords: hintKeywords,
        tags: formData.seoTags,
        description: stripHtml(formData.description),
      });

      const suggestions = response?.data?.suggestions as AiSuggestionPayload | undefined;
      if (!suggestions) {
        throw new Error('AI response missing suggestions.');
      }

      console.debug('[AddProductPage] AI suggestions received', suggestions);

      setFormData((prev) => {
        const next = applyAiSuggestions(prev, suggestions, keywordSeeds, slugEditedManually);
        console.debug('[AddProductPage] applied AI suggestions', next);
        return next;
      });

      toast.success('AI suggestions applied');
    } catch (error) {
      console.error('[AddProductPage] AI enhancement failed', error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (error instanceof Error ? error.message : 'Unable to enhance content right now.');
      toast.error(message);
    } finally {
      setIsEnhancing(false);
    }
  }, [aiKeywordHints, formData.category, formData.description, formData.name, formData.seoKeywords, formData.seoTags, formData.subCategory, formData.price, slugEditedManually]);

  const submitProduct = useCallback(
    async (overrideStatus?: ProductStatus) => {
      if (!formData.name.trim()) {
        toast.error('Product name is required');
        return;
      }
      if (!imageFile) {
        toast.error('Upload a primary product image');
        return;
      }

      const payload: CreateProductInput = {
        name: formData.name.trim(),
        price: parseFloat(formData.price) || 0,
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
        category: formData.category,
        subCategory: formData.subCategory,
        description: formData.description,
        stock: parseInt(formData.stock || '0', 10) || 0,
        status: overrideStatus ?? formData.status,
        isNew: formData.isNew,
        isBestSeller: formData.isBestSeller,
        inStock: formData.inStock,
        rating: 4.5,
        reviews: 0,
        imageFile,
        imageAlt: formData.imageAlt || formData.name,
        seoTitle: formData.seoTitle || formData.name,
        seoDescription: formData.seoDescription,
        seoKeywords: formData.seoKeywords,
        seoTags: formData.seoTags,
        slug: formData.slug || slugify(formData.name),
        colorVariants: colorVariants.length
          ? colorVariants.map(({ name, hexCode, imageFile }) => ({
              name,
              hexCode,
              imageFile,
            }))
          : undefined,
      };

      const setBusy = overrideStatus === 'draft' ? setIsSavingDraft : setIsSubmitting;
      setBusy(true);
      try {
        await addProduct(payload);
        toast.success(overrideStatus === 'draft' ? 'Draft saved' : 'Product added');
        resetForm();
        setCurrentPage('products');
      } catch (error) {
        console.error('[AddProductPage] submit failed', error);
        const message =
          (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          (error instanceof Error ? error.message : 'Unable to save product.');
        toast.error(message);
      } finally {
        setBusy(false);
      }
    },
    [addProduct, colorVariants, formData, imageFile, resetForm, setCurrentPage]
  );

  const handleSaveDraft = () => {
    void submitProduct('draft');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitProduct();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setCurrentPage('products')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl">Add New Product</h1>
                <p className="text-sm text-gray-500">Create a new product with detailed information and SEO</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 justify-end">
              <Button variant="outline" onClick={() => setCurrentPage('products')}>
                Cancel
              </Button>
              <Button type="button" variant="secondary" onClick={handleSaveDraft} disabled={isSavingDraft || isSubmitting}>
                {isSavingDraft ? 'Saving Draft…' : 'Save Draft'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleEnhanceWithAi}
                disabled={isEnhancing}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                {isEnhancing ? 'Enhancing…' : 'Enhance with AI'}
              </Button>
              <Button
                type="button"
                onClick={() => void submitProduct()}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
              >
                {isSubmitting ? 'Publishing…' : 'Add Product'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-lg font-semibold">Product Media</h3>

                  <div className="space-y-2">
                    <Label htmlFor="productImage">Product Image *</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                      {imageUrl ? (
                        <div className="relative">
                          <img src={imageUrl} alt="Product preview" className="w-full h-64 object-cover rounded-md" />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 bg-white shadow-md"
                            onClick={handleRemoveImage}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <Button type="button" variant="outline" onClick={handleOpenFilePicker} className="mb-2">
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Image
                          </Button>
                          <p className="text-xs text-gray-500">Accepts JPG or PNG up to 5 MB</p>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageSelect}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="imageAlt">Image Alt Text (SEO)</Label>
                    <Input
                      id="imageAlt"
                      value={formData.imageAlt}
                      onChange={(e) => setFormData({ ...formData, imageAlt: e.target.value })}
                      placeholder="Descriptive alt text for the product image"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-lg font-semibold">Product Details</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="name">
                        Product Name * <span className="text-xs text-gray-500">(Title Tag)</span>
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter product name"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price">Price (Rs) *</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="0.00"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="originalPrice">Original Price (Rs)</Label>
                      <Input
                        id="originalPrice"
                        type="number"
                        step="0.01"
                        value={formData.originalPrice}
                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="stock">Stock Quantity *</Label>
                      <Input
                        id="stock"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        placeholder="0"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value: string) =>
                          setFormData({ ...formData, category: value, subCategory: '' })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORY_OPTIONS.map((category) => (
                            <SelectItem key={category.value} value={category.value}>
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="subCategory">Subcategory</Label>
                      <Select
                        value={formData.subCategory}
                        onValueChange={(value: string) =>
                          setFormData({ ...formData, subCategory: value })
                        }
                        disabled={!formData.category}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select subcategory" />
                        </SelectTrigger>
                        <SelectContent>
                          {(selectedCategoryOption?.subCategories ?? []).map((subCategory) => (
                            <SelectItem key={subCategory.value} value={subCategory.value}>
                              {subCategory.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <Label htmlFor="variantNameInput">Color Variants</Label>
                        <p className="text-xs text-gray-500">
                          Pair each color option with its dedicated product image.
                        </p>
                      </div>
                      <Button
                        type="button"
                        onClick={handleAddColorVariant}
                        variant="secondary"
                        className="self-start bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add color variant
                      </Button>
                    </div>

                    <div className="rounded-lg border bg-muted/10 p-4">
                      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)]">
                        <div className="space-y-2">
                          <Label htmlFor="variantNameInput">Color name *</Label>
                          <Input
                            id="variantNameInput"
                            value={variantDraft.name}
                            onChange={(e) => handleVariantDraftChange('name', e.target.value)}
                            placeholder="e.g., Rose Gold"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="variantHexInput">Swatch</Label>
                          <div className="flex items-center gap-3">
                            <Input
                              id="variantHexInput"
                              value={variantDraft.hexCode}
                              onChange={(e) => handleVariantDraftChange('hexCode', e.target.value)}
                              placeholder="#D97706"
                              className="font-mono uppercase"
                            />
                            <input
                              type="color"
                              aria-label="Choose color"
                              value={variantDraft.hexCode || DEFAULT_COLOR_HEX}
                              onChange={(e) => handleVariantDraftChange('hexCode', e.target.value)}
                              className="h-10 w-12 cursor-pointer rounded border"
                            />
                          </div>
                          <p className="text-xs text-gray-500">
                            Used for storefront color swatches and quick selection.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="variantImageInput">Variant image *</Label>
                          <div className="flex items-center gap-3">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => variantImageInputRef.current?.click()}
                              className="flex-1 justify-center"
                            >
                              <Upload className="mr-2 h-4 w-4" />
                              {variantDraft.previewUrl ? 'Replace image' : 'Upload image'}
                            </Button>
                            <div className="h-16 w-16 overflow-hidden rounded-md border bg-muted/40">
                              {variantDraft.previewUrl ? (
                                <img
                                  src={variantDraft.previewUrl}
                                  alt={variantDraft.name || 'Variant preview'}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <ImageIcon className="h-5 w-5" />
                                </div>
                              )}
                            </div>
                          </div>
                          <input
                            ref={variantImageInputRef}
                            id="variantImageInput"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleVariantImageSelect}
                          />
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-gray-500">
                        Use crisp, true-to-life images for each color so customers see exactly what they select.
                      </p>
                    </div>

                    {colorVariants.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {colorVariants.map((variant) => (
                          <div key={variant.id} className="flex items-center gap-4 rounded-lg border bg-background p-3 shadow-sm">
                            <div className="h-16 w-16 overflow-hidden rounded-md border bg-muted">
                              <img src={variant.previewUrl} alt={`${variant.name} preview`} className="h-full w-full object-cover" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium capitalize">{variant.name}</p>
                              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                <span
                                  className="inline-flex h-5 w-5 items-center justify-center rounded-full border"
                                  style={{ backgroundColor: variant.hexCode || DEFAULT_COLOR_HEX }}
                                />
                                <span>{variant.hexCode || 'No hex set'}</span>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600"
                              onClick={() => handleRemoveVariant(variant.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="isNew"
                        checked={formData.isNew}
                        onCheckedChange={(checked: boolean) => setFormData({ ...formData, isNew: checked })}
                      />
                      <Label htmlFor="isNew">New Product</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="isBestSeller"
                        checked={formData.isBestSeller}
                        onCheckedChange={(checked: boolean) =>
                          setFormData({ ...formData, isBestSeller: checked })
                        }
                      />
                      <Label htmlFor="isBestSeller">Best Seller</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="inStock"
                        checked={formData.inStock}
                        onCheckedChange={(checked: boolean) => setFormData({ ...formData, inStock: checked })}
                      />
                      <Label htmlFor="inStock">In Stock</Label>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value: ProductStatus) => setFormData({ ...formData, status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">Content & SEO</h3>
                      <p className="text-xs text-gray-500">
                        Enter your base keywords, then let AI extend them and auto-fill the fields below.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={handleEnhanceWithAi}
                      disabled={isEnhancing}
                      className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                    >
                      <Sparkles className="w-4 h-4" />
                      {isEnhancing ? 'Enhancing…' : 'Enhance with AI'}
                    </Button>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="aiKeywordHints">Keyword hints & talking points</Label>
                      <textarea
                        id="aiKeywordHints"
                        value={aiKeywordHints}
                        onChange={(e) => setAiKeywordHints(e.target.value)}
                        placeholder="e.g., rose gold cuff, bridal stackable, minimal everyday luxe"
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        rows={3}
                      />
                      <p className="text-xs text-gray-500">
                        Add any must-use phrases; AI blends them with new keyword ideas.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seoKeywords">Focus Keywords</Label>
                      <Input
                        id="seoKeywords"
                        value={formData.seoKeywords}
                        onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
                        placeholder="luxury jewelry, gold ring (comma separated)"
                      />
                      <p className="text-xs text-gray-500">
                        Start with a few seeds; we append AI-generated long-tail keywords here.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Product Description *</Label>
                    <div className="border rounded-md" style={{ minHeight: '280px' }}>
                      <ReactQuill
                        theme="snow"
                        value={formData.description}
                        onChange={(value: string) =>
                          setFormData((prev) => ({
                            ...prev,
                            description: value,
                          }))
                        }
                        modules={quillModules}
                        formats={quillFormats}
                        placeholder="Write or generate the detailed product story"
                        style={{ height: '220px' }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-12">
                      AI suggestions land directly in this field so you can edit before publishing.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="seoTitle">Meta Title</Label>
                      <Input
                        id="seoTitle"
                        value={formData.seoTitle}
                        onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                        placeholder="Custom title for search engines"
                        maxLength={60}
                      />
                      <p className="text-xs text-gray-500">{formData.seoTitle.length}/60 characters</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <Label htmlFor="slug">URL Slug *</Label>
                        <Button type="button" variant="outline" size="sm" onClick={handleGenerateSlug} className="gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          Regenerate
                        </Button>
                      </div>
                      <Input
                        id="slug"
                        value={formData.slug}
                        onChange={(e) => handleSlugInputChange(e.target.value)}
                        placeholder="product-url-slug"
                        required
                      />
                      <p className="text-xs text-gray-500">
                        URL: www.elaris.com/products/{formData.slug || 'product-url-slug'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seoDescription">Meta Description</Label>
                    <div className="border rounded-md" style={{ minHeight: '220px' }}>
                      <ReactQuill
                        theme="snow"
                        value={formData.seoDescription}
                        onChange={(value: string) =>
                          setFormData((prev) => ({
                            ...prev,
                            seoDescription: value,
                          }))
                        }
                        modules={quillModules}
                        formats={quillFormats}
                        placeholder="Craft the snippet that should appear in search results"
                        style={{ height: '160px' }}
                      />
                    </div>
                    <p className={`text-xs mt-12 ${isSeoDescriptionOverLimit ? 'text-red-500' : 'text-gray-500'}`}>
                      {seoDescriptionLength}/{SEO_DESCRIPTION_LIMIT} characters
                      {isSeoDescriptionOverLimit && ' (search engines typically truncate after ~160)'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seoTags">Product Tags</Label>
                    <div className="flex gap-2">
                      <Input
                        id="seoTags"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        placeholder="Add tags"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                      />
                      <Button type="button" onClick={addTag} variant="outline" size="icon">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    {formData.seoTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {formData.seoTags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="px-2 py-0.5 text-xs">
                            #{tag}
                            <button type="button" onClick={() => removeTag(tag)} className="ml-1 hover:text-red-500">
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </form>
          </div>

          <div className="lg:sticky lg:top-24 h-fit">
            <Card className="bg-white">
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Live Preview</h3>
                  <p className="text-xs text-gray-500">How customers will see this product</p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    {imageUrl ? (
                      <img src={imageUrl} alt={formData.name || 'Product'} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-16 h-16 text-gray-300" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                      {formData.isNew && <Badge className="bg-blue-500">New</Badge>}
                      {formData.isBestSeller && <Badge className="bg-amber-500">Best Seller</Badge>}
                      {discountPercentage > 0 && <Badge className="bg-red-500">{discountPercentage}% OFF</Badge>}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(selectedCategoryOption || formData.category) && (
                      <p className="text-xs text-gray-500">
                        {selectedCategoryOption?.label || formData.category || '—'}
                        {formData.subCategory && ` > ${selectedSubCategoryOption?.label || formData.subCategory}`}
                      </p>
                    )}

                    <h4 className="line-clamp-2">{formData.name || 'Product Name'}</h4>

                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl">{formatCurrency(Number(formData.price) || 0)}</span>
                      {formData.originalPrice && parseFloat(formData.originalPrice) > parseFloat(formData.price || '0') && (
                        <span className="text-sm text-gray-500 line-through">{formatCurrency(Number(formData.originalPrice) || 0)}</span>
                      )}
                    </div>

                    {colorVariants.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-600 mb-2">Available Colors:</p>
                        <div className="flex flex-wrap gap-2">
                          {colorVariants.map((variant) => (
                            <div key={variant.id} className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
                              <span
                                className="inline-flex h-4 w-4 items-center justify-center rounded-full border"
                                style={{ backgroundColor: variant.hexCode || DEFAULT_COLOR_HEX }}
                              />
                              <span className="capitalize">{variant.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      {formData.inStock && formData.stock ? (
                        <p className="text-xs text-green-600">In Stock ({formData.stock} available)</p>
                      ) : (
                        <p className="text-xs text-red-600">Out of Stock</p>
                      )}
                    </div>

                    {formData.description && formData.description !== '<p><br></p>' && (
                      <div className="border-t pt-3">
                        <p className="text-xs text-gray-600 mb-2">Description:</p>
                        <div
                          className="text-xs text-gray-700 line-clamp-4 prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ __html: formData.description }}
                        />
                      </div>
                    )}

                    <div className="border-t pt-3">
                      <Badge
                        variant={
                          formData.status === 'active'
                            ? 'default'
                            : formData.status === 'draft'
                              ? 'outline'
                              : 'secondary'
                        }
                      >
                        {formData.status === 'out_of_stock'
                          ? 'Out of Stock'
                          : formData.status === 'inactive'
                            ? 'Inactive'
                            : formData.status === 'draft'
                              ? 'Draft'
                              : 'Active'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
