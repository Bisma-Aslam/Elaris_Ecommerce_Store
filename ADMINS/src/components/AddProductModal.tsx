import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { Product } from '../types';
import { formatCurrency } from '../utils/currency';
import { X, Upload, ImageIcon, Plus, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { stripHtml } from '../utils/seo';

// Note: This would normally use the platform's unsplash tool
const unsplash_tool = async ({ query }: { query: string }): Promise<string> => {
  // Mock implementation for demo
  return `https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&q=80`;
};

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SEO_DESCRIPTION_LIMIT = 160;
type ProductStatus = Product['status'];

export function AddProductModal({ isOpen, onClose }: AddProductModalProps) {
  const { addProduct } = useApp();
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

  const categories = {
    'Rings': ['Wedding Rings', 'Engagement Rings', 'Fashion Rings', 'Statement Rings'],
    'Necklaces': ['Pendant Necklaces', 'Chain Necklaces', 'Chokers', 'Statement Necklaces'],
    'Earrings': ['Stud Earrings', 'Hoop Earrings', 'Drop Earrings', 'Chandelier Earrings'],
    'Bracelets': ['Chain Bracelets', 'Bangle Bracelets', 'Charm Bracelets', 'Cuff Bracelets']
  };

  // Auto-generate slug from product name
  useEffect(() => {
    if (formData.name && !formData.slug) {
      const generatedSlug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setFormData(prev => ({ ...prev, slug: generatedSlug }));
    }
  }, [formData.name]);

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
      toast.success('Image loaded successfully');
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
    
    if (!imageUrl) {
      toast.error('Please add a product image');
      return;
    }

    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      stock: parseInt(formData.stock),
      image: imageUrl,
    };

    addProduct(productData);
    toast.success('Product added successfully');
    onClose();
    
    // Reset form
    setFormData({
      name: '',
      price: '',
      originalPrice: '',
      category: '',
      subCategory: '',
      description: '',
      stock: '',
      status: 'active',
      isNew: false,
      isBestSeller: false,
      inStock: true,
      rating: 4.5,
      reviews: 0,
      colors: [],
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      seoTags: [],
      slug: '',
      imageAlt: ''
    });
    setImageUrl('');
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

  // Calculate discount percentage
  const discountPercentage = formData.price && formData.originalPrice 
    ? Math.round(((parseFloat(formData.originalPrice) - parseFloat(formData.price)) / parseFloat(formData.originalPrice)) * 100)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[92vw] max-h-[95vh] overflow-hidden p-0">
        <div className="flex flex-col h-full">
          <DialogHeader className="px-6 pt-6 pb-4">
            <DialogTitle className="text-2xl">Add New Product</DialogTitle>
            <DialogDescription>
              Create a new product with detailed information, images, and SEO optimization.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 h-full">
              {/* LEFT COLUMN - Form Fields (Scrollable) */}
              <div className="overflow-y-auto px-6 pb-6" style={{ maxHeight: 'calc(95vh - 140px)' }}>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* SECTION 1: Product Image */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold">Product Media</h3>
                    <div className="space-y-2">
                      <Label htmlFor="productImage">Product Image *</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                        {imageUrl ? (
                          <div className="relative">
                            <img 
                              src={imageUrl} 
                              alt="Product preview" 
                              className="w-full h-48 object-cover rounded-md"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute top-2 right-2 bg-white shadow-md"
                              onClick={() => setImageUrl('')}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="text-center">
                            <ImageIcon className="w-10 h-10 text-gray-400 mx-auto mb-3" />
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
                            <p className="text-xs text-gray-500">
                              Enter product name first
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
                    </div>
                  </div>

                  <Separator />

                  {/* SECTION 2: Basic Product Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Product Details</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Product Name */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="name">Product Name * <span className="text-xs text-gray-500">(Title Tag)</span></Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Enter product name"
                          required
                        />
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
                        <Label htmlFor="category">Category *</Label>
                        <Select 
                          value={formData.category} 
                          onValueChange={(value: string) => setFormData({ ...formData, category: value, subCategory: '' })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.keys(categories).map(category => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Subcategory */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="subCategory">Subcategory</Label>
                        <Select 
                          value={formData.subCategory} 
                          onValueChange={(value: string) => setFormData({ ...formData, subCategory: value })}
                          disabled={!formData.category}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select subcategory" />
                          </SelectTrigger>
                          <SelectContent>
                            {formData.category && categories[formData.category as keyof typeof categories]?.map(subCat => (
                              <SelectItem key={subCat} value={subCat}>
                                {subCat}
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
                          placeholder="e.g., Rose Gold, Silver"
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
                      <Label htmlFor="description">Product Description *</Label>
                      <div className="border rounded-md" style={{ minHeight: '220px' }}>
                          <ReactQuill
                            theme="snow"
                            value={formData.description}
                            onChange={(value: string) => setFormData({ ...formData, description: value })}
                          modules={quillModules}
                          formats={quillFormats}
                          placeholder="Write a detailed product description..."
                          style={{ height: '170px' }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-12">
                        This will be displayed to customers
                      </p>
                    </div>

                    {/* Status and Flags */}
                    <div className="grid grid-cols-2 gap-4 pt-4">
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
                      <p className="text-xs text-gray-500 mt-1">
                        Optimize for search engines
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {/* SEO Title */}
                      <div className="space-y-2">
                        <Label htmlFor="seoTitle">SEO Title</Label>
                        <Input
                          id="seoTitle"
                          value={formData.seoTitle}
                          onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                          placeholder="Custom title for search engines"
                          maxLength={60}
                        />
                        <p className="text-xs text-gray-500">
                          {formData.seoTitle.length}/60 characters
                        </p>
                      </div>

                      {/* SEO Description */}
                      <div className="space-y-2">
                        <Label htmlFor="seoDescription">SEO Meta Description</Label>
                        <div className="border rounded-md" style={{ minHeight: '200px' }}>
                          <ReactQuill
                            theme="snow"
                            value={formData.seoDescription}
                            onChange={(value: string) => setFormData({ ...formData, seoDescription: value })}
                            modules={quillModules}
                            formats={quillFormats}
                            placeholder="Craft the snippet that should appear in search results"
                            style={{ height: '150px' }}
                          />
                        </div>
                        <p
                          className={`text-xs mt-10 ${isSeoDescriptionOverLimit ? 'text-red-500' : 'text-gray-500'}`}
                        >
                          {seoDescriptionLength}/{SEO_DESCRIPTION_LIMIT} characters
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
                      </div>

                      {/* SEO Keywords */}
                      <div className="space-y-2">
                        <Label htmlFor="seoKeywords">Focus Keywords</Label>
                        <Input
                          id="seoKeywords"
                          value={formData.seoKeywords}
                          onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
                          placeholder="luxury jewelry, gold ring (comma separated)"
                        />
                      </div>

                      {/* SEO Tags */}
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
                                <button
                                  type="button"
                                  onClick={() => removeTag(tag)}
                                  className="ml-1 hover:text-red-500"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-3 pt-6 border-t sticky bottom-0 bg-white">
                    <Button type="button" variant="outline" onClick={onClose}>
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                    >
                      Add Product
                    </Button>
                  </div>
                </form>
              </div>

              {/* RIGHT COLUMN - Live Preview (Sticky) */}
              <div className="bg-gray-50 border-l p-6 overflow-y-auto" style={{ maxHeight: 'calc(95vh - 140px)' }}>
                <div className="sticky top-0">
                  <h3 className="text-lg font-semibold mb-4">Live Preview</h3>
                  <p className="text-xs text-gray-500 mb-4">How customers will see this product</p>
                  
                  <Card className="bg-white">
                    <CardContent className="p-0">
                      {/* Product Image */}
                      <div className="relative aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                        {imageUrl ? (
                          <img 
                            src={imageUrl} 
                            alt={formData.name || 'Product'} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-16 h-16 text-gray-300" />
                          </div>
                        )}
                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex flex-col gap-2">
                          {formData.isNew && (
                            <Badge className="bg-blue-500">New</Badge>
                          )}
                          {formData.isBestSeller && (
                            <Badge className="bg-amber-500">Best Seller</Badge>
                          )}
                          {discountPercentage > 0 && (
                            <Badge className="bg-red-500">{discountPercentage}% OFF</Badge>
                          )}
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="p-4">
                        {/* Category & Subcategory */}
                        {formData.category && (
                          <p className="text-xs text-gray-500 mb-2">
                            {formData.category}{formData.subCategory && ` > ${formData.subCategory}`}
                          </p>
                        )}

                        {/* Product Name */}
                        <h4 className="mb-2 line-clamp-2">
                          {formData.name || 'Product Name'}
                        </h4>

                        {/* Rating */}
                        <div className="flex items-center gap-1 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < Math.floor(formData.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                            />
                          ))}
                          <span className="text-xs text-gray-500 ml-1">
                            ({formData.rating})
                          </span>
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline gap-2 mb-3">
                                          <span className="text-xl">
                                            {formatCurrency(Number(formData.price) || 0)}
                                          </span>
                          {formData.originalPrice && parseFloat(formData.originalPrice) > parseFloat(formData.price || '0') && (
                            <span className="text-sm text-gray-500 line-through">
                                              {formatCurrency(Number(formData.originalPrice) || 0)}
                            </span>
                          )}
                        </div>

                        {/* Colors */}
                        {formData.colors.length > 0 && (
                          <div className="mb-3">
                            <p className="text-xs text-gray-600 mb-2">Colors:</p>
                            <div className="flex flex-wrap gap-1">
                              {formData.colors.map((color, index) => (
                                <Badge key={index} variant="outline" className="text-xs px-2 py-0.5">
                                  {color}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Stock Status */}
                        <div className="mb-3">
                          {formData.inStock && formData.stock ? (
                            <p className="text-xs text-green-600">
                              In Stock ({formData.stock} available)
                            </p>
                          ) : (
                            <p className="text-xs text-red-600">Out of Stock</p>
                          )}
                        </div>

                        {/* Description Preview */}
                        {formData.description && formData.description !== '<p><br></p>' && (
                          <div className="border-t pt-3 mt-3">
                            <p className="text-xs text-gray-600 mb-2">Description:</p>
                            <div 
                              className="text-xs text-gray-700 line-clamp-3 prose prose-sm max-w-none"
                              dangerouslySetInnerHTML={{ __html: formData.description }}
                            />
                          </div>
                        )}

                        {/* Status Badge */}
                        <div className="border-t pt-3 mt-3">
                          <Badge variant={formData.status === 'active' ? 'default' : 'secondary'}>
                            {formData.status === 'active' ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}