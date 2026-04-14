import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { Product } from '../types';
import { X, Upload, ImageIcon, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { stripHtml } from '../utils/seo';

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

const normaliseCategoryValue = (value?: string) => value?.trim().toLowerCase() || '';

const SUBCATEGORY_ALIASES: Record<string, string> = {
  '': '',
  all: 'all',
  'wedding rings': 'wedding',
  'wedding bands': 'wedding',
  'engagement rings': 'engagement',
  'promise rings': 'promise',
  'fashion rings': 'cocktail',
  'statement rings': 'cocktail',
  'cocktail rings': 'cocktail',
  'vintage rings': 'vintage',
  'diamond necklaces': 'diamond',
  'pendant necklaces': 'pendant',
  'chain necklaces': 'chains',
  chokers: 'statement',
  'statement necklaces': 'statement',
  'pearl necklaces': 'pearl',
  'stud earrings': 'studs',
  'hoop earrings': 'hoops',
  'drop earrings': 'drops',
  'chandelier earrings': 'chandelier',
  'vintage earrings': 'vintage',
  'chain bracelets': 'chains',
  'chain bracelet': 'chains',
  'bangle bracelets': 'bangles',
  'bangle sets': 'bangles',
  'charm bracelets': 'charm',
  'cuff bracelets': 'cuff',
  'pearl bracelets': 'pearl',
  'tennis bracelets': 'tennis',
};

const normaliseSubCategoryValue = (value?: string) => {
  const normalised = normaliseCategoryValue(value);
  if (!normalised) return '';
  return SUBCATEGORY_ALIASES[normalised] || normalised;
};

type ProductStatus = Product['status'];

// Note: This would normally use the platform's unsplash tool
const unsplash_tool = async ({ query }: { query: string }): Promise<string> => {
  // Mock implementation for demo
  return `https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&q=80`;
};

interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SEO_DESCRIPTION_LIMIT = 160;

export function EditProductModal({ isOpen, onClose }: EditProductModalProps) {
  const { selectedProductForEdit, updateProduct, setSelectedProductForEdit } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [colorInput, setColorInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    originalPrice: '',
    category: '',
    subCategory: '',
    description: '',
    stock: '',
    status: 'active' as ProductStatus,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    rating: 4.5,
    reviews: 0,
    colors: [] as string[],
    // SEO Fields
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    seoTags: [] as string[],
    slug: '',
    imageAlt: ''
  });

  const selectedCategoryOption = useMemo(
    () => CATEGORY_OPTIONS.find((option) => option.value === formData.category) || null,
    [formData.category]
  );

  const selectedSubCategoryOption = useMemo(() => {
    if (!selectedCategoryOption) return null;
    return (
      selectedCategoryOption.subCategories.find(
        (option) => option.value === formData.subCategory
      ) || null
    );
  }, [formData.subCategory, selectedCategoryOption]);

  useEffect(() => {
    if (selectedProductForEdit && isOpen) {
      const normalisedCategory = normaliseCategoryValue(selectedProductForEdit.category);
      const normalisedSubCategory = normaliseSubCategoryValue(selectedProductForEdit.subCategory);
      setFormData({
        name: selectedProductForEdit.name,
        price: selectedProductForEdit.price.toString(),
        originalPrice: selectedProductForEdit.originalPrice?.toString() || '',
        category: normalisedCategory,
        subCategory: normalisedSubCategory,
        description: selectedProductForEdit.description,
        stock: selectedProductForEdit.stock.toString(),
        status: selectedProductForEdit.status,
        isNew: selectedProductForEdit.isNew,
        isBestSeller: selectedProductForEdit.isBestSeller,
        inStock: selectedProductForEdit.inStock,
        rating: selectedProductForEdit.rating,
        reviews: selectedProductForEdit.reviews,
        colors: selectedProductForEdit.colors || [],
        seoTitle: selectedProductForEdit.seoTitle || '',
        seoDescription: selectedProductForEdit.seoDescription || '',
        seoKeywords: selectedProductForEdit.seoKeywords || '',
        seoTags: selectedProductForEdit.seoTags || [],
        slug: selectedProductForEdit.slug || '',
        imageAlt: selectedProductForEdit.imageAlt || ''
      });
      setImageUrl(selectedProductForEdit.image);
    }
  }, [selectedProductForEdit, isOpen]);

  const handleImageSearch = async () => {
    if (!formData.name) {
      toast.error('Please enter a product name first');
      return;
    }
    
    setIsLoading(true);
    try {
      const searchQuery = `${formData.name} jewelry luxury`;
      const response = await unsplash_tool({ query: searchQuery });
      setImageUrl(response);
      toast.success('Image updated successfully');
    } catch (error) {
      toast.error('Failed to load image');
    } finally {
      setIsLoading(false);
    }
  };

  const addColor = () => {
    if (colorInput.trim() && !formData.colors.includes(colorInput.trim())) {
      setFormData(prev => ({
        ...prev,
        colors: [...prev.colors, colorInput.trim()]
      }));
      setColorInput('');
    }
  };


  const removeColor = (colorToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.filter(color => color !== colorToRemove)
    }));
  };


  const addTag = () => {
    if (tagInput.trim() && !formData.seoTags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        seoTags: [...prev.seoTags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      seoTags: prev.seoTags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProductForEdit) return;
    
    if (!imageUrl) {
      toast.error('Please add a product image');
      return;
    }

    const normalisedCategory = normaliseCategoryValue(formData.category);
    const normalisedSubCategory = normaliseSubCategoryValue(formData.subCategory);

    const updatedData = {
      ...formData,
      category: normalisedCategory,
      subCategory: normalisedSubCategory,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      stock: parseInt(formData.stock),
      image: imageUrl,
    };

    updateProduct(selectedProductForEdit.id, updatedData);
    toast.success('Product updated successfully');
    handleClose();
  };

  const handleClose = () => {
    setSelectedProductForEdit(null);
    onClose();
  };

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['link'],
      ['clean']
    ],
  };

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'align',
    'link'
  ];

  const plainSeoDescription = useMemo(
    () => stripHtml(formData.seoDescription),
    [formData.seoDescription]
  );

  const seoDescriptionLength = plainSeoDescription.length;
  const isSeoDescriptionOverLimit = seoDescriptionLength > SEO_DESCRIPTION_LIMIT;

  if (!selectedProductForEdit) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Product</DialogTitle>
          <DialogDescription>
            Update product information, images, and SEO settings.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* SECTION 1: Product Image */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Product Media</h3>
            </div>
            <div className="space-y-2">
              <Label htmlFor="productImage">Product Image *</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                {imageUrl ? (
                  <div className="relative">
                    <img 
                      src={imageUrl} 
                      alt="Product preview" 
                      className="w-full h-64 object-cover rounded-md"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="absolute bottom-2 left-2 bg-white shadow-md"
                      onClick={handleImageSearch}
                      disabled={isLoading}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {isLoading ? 'Loading...' : 'Change Image'}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleImageSearch}
                      disabled={isLoading}
                      className="mb-2"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {isLoading ? 'Loading...' : 'Generate Image from Name'}
                    </Button>
                    <p className="text-sm text-gray-500">
                      Enter product name above, then click to generate image
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Image Alt Text */}
            <div className="space-y-2">
              <Label htmlFor="imageAlt">Image Alt Text (SEO)</Label>
              <Input
                id="imageAlt"
                value={formData.imageAlt}
                onChange={(e) => setFormData({ ...formData, imageAlt: e.target.value })}
                placeholder="Descriptive alt text for the product image"
              />
              <p className="text-xs text-gray-500">
                Describe the image for search engines and accessibility
              </p>
            </div>
          </div>

          <Separator />

          {/* SECTION 2: Basic Product Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Product Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Product Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Product Name * <span className="text-xs text-gray-500">(Title Tag)</span></Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter product name"
                  required
                />
                <p className="text-xs text-gray-500">
                  This will be used as the main heading (H1) and page title
                </p>
              </div>

              {/* Price */}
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

              {/* Original Price */}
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
                <p className="text-xs text-gray-500">For showing discount percentage</p>
              </div>

              {/* Stock */}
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

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Category * <span className="text-xs text-gray-500">(Breadcrumb)</span></Label>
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

              {/* Subcategory */}
              <div className="space-y-2">
                <Label htmlFor="subCategory">Subcategory <span className="text-xs text-gray-500">(Breadcrumb)</span></Label>
                <Select
                  value={formData.subCategory}
                  onValueChange={(value: string) => setFormData({ ...formData, subCategory: value })}
                  disabled={!formData.category}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedCategoryOption?.subCategories.map((subCategory) => (
                      <SelectItem key={subCategory.value} value={subCategory.value}>
                        {subCategory.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-2">
              <Label htmlFor="colors">Available Colors</Label>
              <div className="flex gap-2">
                <Input
                  id="colors"
                  value={colorInput}
                  onChange={(e) => setColorInput(e.target.value)}
                  placeholder="Enter color name (e.g., Rose Gold, Silver, White Gold)"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addColor();
                    }
                  }}
                />
                <Button type="button" onClick={addColor} variant="outline" size="icon">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.colors.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.colors.map((color, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {color}
                      <button
                        type="button"
                        onClick={() => removeColor(color)}
                        className="ml-2 hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Description with Rich Text Editor */}
            <div className="space-y-2">
              <Label htmlFor="description">Product Description * <span className="text-xs text-gray-500">(Main Content)</span></Label>
              <div className="border rounded-md" style={{ minHeight: '250px' }}>
                <ReactQuill
                  theme="snow"
                  value={formData.description}
                  onChange={(value: string) => setFormData({ ...formData, description: value })}
                  modules={quillModules}
                  formats={quillFormats}
                  placeholder="Write a detailed product description..."
                  style={{ height: '200px' }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-12">
                This description will be displayed to customers and indexed by search engines
              </p>
            </div>

            {/* Status and Flags */}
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
            onCheckedChange={(checked: boolean) => setFormData({ ...formData, isBestSeller: checked })}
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
          </div>

          <Separator />

          {/* SECTION 3: SEO Optimization */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">SEO Optimization</h3>
              <p className="text-sm text-gray-500 mt-1">
                Optimize your product for search engines to improve visibility and rankings
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* SEO Title */}
              <div className="space-y-2">
                <Label htmlFor="seoTitle">SEO Title (Meta Title)</Label>
                <Input
                  id="seoTitle"
                  value={formData.seoTitle}
                  onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                  placeholder="Custom title for search engines (leave blank to use product name)"
                  maxLength={60}
                />
                <p className="text-xs text-gray-500">
                  Recommended: 50-60 characters. {formData.seoTitle.length}/60
                </p>
              </div>

              {/* SEO Description */}
              <div className="space-y-2">
                <Label htmlFor="seoDescription">SEO Meta Description</Label>
                <div className="border rounded-md" style={{ minHeight: '220px' }}>
                  <ReactQuill
                    theme="snow"
                    value={formData.seoDescription}
                    onChange={(value: string) => setFormData({ ...formData, seoDescription: value })}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Craft the snippet that should appear in search results"
                    style={{ height: '160px' }}
                  />
                </div>
                <p
                  className={`text-xs mt-12 ${isSeoDescriptionOverLimit ? 'text-red-500' : 'text-gray-500'}`}
                >
                  Recommended: 150-160 characters. {seoDescriptionLength}/{SEO_DESCRIPTION_LIMIT}
                  {isSeoDescriptionOverLimit && ' (search engines typically truncate after ~160)'}
                </p>
              </div>

              {/* URL Slug */}
              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  placeholder="product-url-slug"
                  required
                />
                <p className="text-xs text-gray-500">
                  URL: www.elaris.com/products/{formData.slug || 'product-url-slug'}
                </p>
              </div>

              {/* SEO Keywords */}
              <div className="space-y-2">
                <Label htmlFor="seoKeywords">Focus Keywords</Label>
                <Input
                  id="seoKeywords"
                  value={formData.seoKeywords}
                  onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
                  placeholder="luxury jewelry, gold ring, wedding ring (comma separated)"
                />
                <p className="text-xs text-gray-500">
                  Enter main keywords that describe this product, separated by commas
                </p>
              </div>

              {/* SEO Tags */}
              <div className="space-y-2">
                <Label htmlFor="seoTags">Product Tags</Label>
                <div className="flex gap-2">
                  <Input
                    id="seoTags"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tags (e.g., luxury, handcrafted, trending)"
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
                      <Badge key={index} variant="outline" className="px-3 py-1">
                        #{tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-2 hover:text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-500">
                  Tags help categorize and improve product discoverability
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
            >
              Update Product
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}