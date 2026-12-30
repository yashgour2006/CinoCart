import React, { useState } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  PlusCircle,
  FileSpreadsheet,
  Calculator,
  CheckCircle2,
  AlertCircle,
  Image,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const ProductImportModal = ({ isOpen, onClose, onProductCreated }) => {
  const [activeTab, setActiveTab] = useState('manual'); // 'manual', 'csv', 'assistant'
  const [hasVariants, setHasVariants] = useState(false);

  // Method 1: Manual Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Ethnic Wear',
    imageUrls: '',
    supplierPrice: '',
    sellingPrice: '',
    mrp: '',
    sourceUrl: '',
    sku: '',
    stock: 50,
    sizes: 'S, M, L, XL, XXL',
    variants: [],
    colors: 'Standard',
    shippingCharge: 0,
    returnPolicy: '7 Days Return',
    isTrending: false,
    isBestSeller: false
  });

  // Local Image Uploads
  const [uploadingImage, setUploadingImage] = useState(false);

  // Method 2: CSV Import State
  const [csvFile, setCsvFile] = useState(null);
  const [csvResult, setCsvResult] = useState(null);

  // Method 3: Source URL Assistant State
  const [assistantUrl, setAssistantUrl] = useState('');
  const [assistantSupplierPrice, setAssistantSupplierPrice] = useState('');
  const [assistantTargetMargin, setAssistantTargetMargin] = useState(40);
  const [assistantResult, setAssistantResult] = useState(null);

  // UI / Status state
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  if (!isOpen) return null;

  // Real-time profit calculator for manual method
  const selling = Number(formData.sellingPrice) || 0;
  const supplier = Number(formData.supplierPrice) || 0;
  const shipping = Number(formData.shippingCharge) || 0;
  const calculatedProfit = selling - supplier - shipping;
  const marginPercentage = selling > 0 ? Math.round((calculatedProfit / selling) * 100) : 0;

  // Handle local image file upload
  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const data = new FormData();
    data.append('image', file);

    try {
      const res = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success && res.data.url) {
        setFormData(prev => ({
          ...prev,
          imageUrls: prev.imageUrls ? `${prev.imageUrls}\n${res.data.url}` : res.data.url
        }));
      }
    } catch (err) {
      // If error uploading, fallback to local object URL or sample placeholder
      const localUrl = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        imageUrls: prev.imageUrls ? `${prev.imageUrls}\n${localUrl}` : localUrl
      }));
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle Manual Product Submit
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    const validVariants = hasVariants
      ? (formData.variants || []).filter((v) => v.label && v.price).map((v) => {
          const imgs = Array.isArray(v.images) && v.images.length > 0
            ? v.images
            : (v.image ? v.image.split('\n').map(u => u.trim()).filter(Boolean) : []);
          return {
            label: v.label.trim(),
            price: Number(v.price),
            mrp: Number(v.mrp || 0),
            image: imgs[0] || '',
            images: imgs
          };
        })
      : [];

    if (hasVariants && validVariants.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please add at least one variant with a label and price.' });
      setSubmitting(false);
      return;
    }

    const imagesArray = hasVariants
      ? validVariants.map((v) => v.image).filter(Boolean)
      : formData.imageUrls.split('\n').map((url) => url.trim()).filter(Boolean);

    if (imagesArray.length === 0) {
      imagesArray.push('https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80');
    }

    const finalSellingPrice = hasVariants ? validVariants[0].price : Number(formData.sellingPrice);
    const finalMrp = hasVariants
      ? (validVariants[0].mrp || Math.round(validVariants[0].price * 1.5))
      : (Number(formData.mrp) || Math.round(Number(formData.sellingPrice) * 1.5));

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        images: imagesArray,
        supplierPrice: Number(formData.supplierPrice) || 0,
        sellingPrice: finalSellingPrice,
        mrp: finalMrp,
        variants: validVariants,
        shippingCharge: Number(formData.shippingCharge) || 0,
        meeshoUrl: formData.sourceUrl, // internal property mapped safely
        sku: formData.sku,
        stock: Number(formData.stock) || 50,
        sizes: formData.sizes.split(',').map((s) => s.trim()).filter(Boolean),
        colors: formData.colors.split(',').map((c) => c.trim()).filter(Boolean),
        returnPolicy: formData.returnPolicy || '7 Days Return',
        isTrending: formData.isTrending,
        isBestSeller: formData.isBestSeller
      };

      const res = await api.post('/products', payload);
      if (res.data.success) {
        setStatusMessage({ type: 'success', text: 'Product created and listed in store successfully!' });
        onProductCreated && onProductCreated(res.data.data);
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save product. Please verify fields.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle CSV Upload
  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) return;

    setSubmitting(true);
    setStatusMessage(null);
    const data = new FormData();
    data.append('file', csvFile);

    try {
      const res = await api.post('/admin/products/import-csv', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setCsvResult(res.data);
        setStatusMessage({
          type: 'success',
          text: `Success: ${res.data.importedCount} products imported!`
        });
        onProductCreated && onProductCreated();
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'CSV import failed.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle URL Assistant Lookup
  const handleAssistantAnalyze = async (e) => {
    e.preventDefault();
    if (!assistantUrl) return;

    setSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await api.post('/admin/products/meesho-assistant', {
        url: assistantUrl,
        supplierPrice: Number(assistantSupplierPrice) || 0,
        targetProfitPercent: Number(assistantTargetMargin) || 40
      });

      if (res.data.success) {
        setAssistantResult(res.data.data);
        setFormData((prev) => ({
          ...prev,
          name: res.data.data.suggestedTitle || prev.name,
          supplierPrice: res.data.data.supplierPrice || prev.supplierPrice,
          sellingPrice: res.data.data.recommendedSellingPrice || prev.sellingPrice,
          sourceUrl: assistantUrl,
          mrp: Math.round(res.data.data.recommendedSellingPrice * 1.5)
        }));
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Assistant error.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-cyan-600" />
              Add Product to CinoCart Catalog
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Enter product details manually, upload images, or optionally use product URL.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Method Tabs */}
        <div className="flex border-b border-gray-100 dark:border-gray-800 px-6 bg-gray-50/50 dark:bg-gray-800/40">
          <button
            onClick={() => setActiveTab('manual')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'manual'
                ? 'border-cyan-600 text-cyan-600'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            Manual Product Entry
          </button>

          <button
            onClick={() => setActiveTab('assistant')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'assistant'
                ? 'border-cyan-600 text-cyan-600'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Product URL Assistant (Optional)
          </button>

          <button
            onClick={() => setActiveTab('csv')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'csv'
                ? 'border-cyan-600 text-cyan-600'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            CSV Bulk Import
          </button>
        </div>

        {/* Status Alert Banner */}
        {statusMessage && (
          <div
            className={`mx-6 mt-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Tab 1: Manual Entry Form */}
        {activeTab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Cotton Solid Casual Shirt"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => {
                    const cat = e.target.value;
                    const wearableCats = ['Ethnic Wear', 'Western Wear', "Men's Fashion", 'Kids & Baby'];
                    const nextSizes = wearableCats.includes(cat)
                      ? 'S, M, L, XL, XXL'
                      : cat === 'Footwear'
                      ? '6, 7, 8, 9, 10'
                      : 'Free Size';
                    setFormData({ ...formData, category: cat, sizes: nextSizes });
                  }}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Ethnic Wear">Ethnic Wear</option>
                  <option value="Western Wear">Western Wear</option>
                  <option value="Men's Fashion">Men's Fashion</option>
                  <option value="Kids & Baby">Kids & Baby</option>
                  <option value="Footwear">Footwear</option>
                  <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                  <option value="Home & Kitchen">Home & Kitchen</option>
                  <option value="Jewellery & Accessories">Jewellery & Accessories</option>
                  <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                  <option value="Books - Fiction">Books - Fiction</option>
                  <option value="Books - Science">Books - Science</option>
                  <option value="Books - Philosophy">Books - Philosophy</option>
                  <option value="Books - Self-Help & Business">Books - Self-Help & Business</option>
                  <option value="Books - Academic & Exam Prep">Books - Academic & Exam Prep</option>
                  <option value="Books - Biography & History">Books - Biography & History</option>
                  <option value="Stationery">Stationery</option>
                  <option value="Sports & Fitness">Sports & Fitness</option>
                  <option value="Bags & Luggage">Bags & Luggage</option>
                  <option value="Toys & Games">Toys & Games</option>
                  <option value="Automotive & Tools">Automotive & Tools</option>
                  <option value="Grocery & Gourmet">Grocery & Gourmet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Product Source Link (Optional)
                </label>
                <input
                  type="url"
                  value={formData.sourceUrl}
                  onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                  placeholder="https://example.com/product/..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Price & Margin Calculator Box */}
              {!hasVariants && (
              <div className="sm:col-span-2 p-4 bg-cyan-50/50 dark:bg-cyan-950/20 rounded-2xl border border-cyan-100 dark:border-cyan-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-900 dark:text-cyan-200 flex items-center gap-1.5">
                    <Calculator className="w-4 h-4 text-cyan-600" /> Price & Profit Margin Calculator
                  </span>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    Est. Profit: +{formatINR(calculatedProfit)} ({marginPercentage}%)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Purchase Cost (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.supplierPrice}
                      onChange={(e) => setFormData({ ...formData, supplierPrice: e.target.value })}
                      placeholder="e.g. 299"
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.sellingPrice}
                      onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                      placeholder="e.g. 599"
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 font-bold text-cyan-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Strikethrough MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.mrp}
                      onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                      placeholder="e.g. 1499"
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
              </div>
              )}

              {/* Product Images (Upload file or paste image URLs) */}

              {/* Product Mode Toggle: Normal vs Variant */}
              <div className="sm:col-span-2 flex items-center gap-2 p-1.5 bg-gray-100 dark:bg-gray-800 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setHasVariants(false)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    !hasVariants
                      ? 'bg-white dark:bg-gray-900 text-cyan-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                  }`}
                >
                  Normal Product (Single Price)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHasVariants(true);
                    if (!formData.variants || formData.variants.length === 0) {
                      setFormData({ ...formData, variants: [{ label: '', price: '', mrp: '', image: '' }] });
                    }
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    hasVariants
                      ? 'bg-white dark:bg-gray-900 text-cyan-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                  }`}
                >
                  Variant Product (Multiple Packs / Prices)
                </button>
              </div>

              {!hasVariants && (
              <div className="sm:col-span-2 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Product Pictures (Upload file or enter URLs)
                  </label>
                  <label className="cursor-pointer text-xs font-bold text-cyan-600 hover:underline flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Choose File to Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows="2"
                  value={formData.imageUrls}
                  onChange={(e) => setFormData({ ...formData, imageUrls: e.target.value })}
                  placeholder="Paste image URLs here (one URL per line) or use the upload button above"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
              )}

              {/* Separate Variants Section (Shown when Variant Product is selected) */}
              {hasVariants && (
              <div className="sm:col-span-2 p-3 bg-cyan-50/50 dark:bg-cyan-950/20 rounded-2xl border border-cyan-100 dark:border-cyan-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    Pack / Size Variants with Different Prices (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, variants: [...(formData.variants || []), { label: '', price: '', mrp: '' }] })}
                    className="px-2.5 py-1 bg-cyan-600 text-white rounded-lg text-[11px] font-bold hover:bg-cyan-700"
                  >
                    + Add Variant
                  </button>
                </div>
                {(formData.variants || []).map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="e.g. 20 Pieces XL"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...formData.variants];
                        next[idx].label = e.target.value;
                        setFormData({ ...formData, variants: next });
                      }}
                      className="col-span-5 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Price ₹"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...formData.variants];
                        next[idx].price = e.target.value;
                        setFormData({ ...formData, variants: next });
                      }}
                      className="col-span-3 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <input
                      type="number"
                      placeholder="MRP ₹"
                      value={v.mrp}
                      onChange={(e) => {
                        const next = [...formData.variants];
                        next[idx].mrp = e.target.value;
                        setFormData({ ...formData, variants: next });
                      }}
                      className="col-span-3 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, variants: formData.variants.filter((_, i) => i !== idx) })}
                      className="col-span-1 text-red-500 font-bold text-xs text-center"
                    >
                      ✕
                    </button>
                    <div className="col-span-12 flex items-start gap-2">
                      <textarea
                        rows={2}
                        placeholder="Variant Image URLs (one per line, optional)"
                        value={v.image || ''}
                        onChange={(e) => {
                          const next = [...formData.variants];
                          next[idx].image = e.target.value;
                          next[idx].images = e.target.value.split('\n').map(u => u.trim()).filter(Boolean);
                          setFormData({ ...formData, variants: next });
                        }}
                        className="flex-1 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-mono"
                      />
                      <label className="cursor-pointer px-2.5 py-1.5 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 rounded-lg text-[11px] font-bold whitespace-nowrap">
                        📁 Upload
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const files = e.target.files;
                            if (!files || files.length === 0) return;
                            try {
                              const fd = new FormData();
                              for (let i = 0; i < files.length; i++) fd.append('images', files[i]);
                              const res = await api.post('/upload/multiple', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                              if (res.data?.success && res.data.urls?.length > 0) {
                                const next = [...formData.variants];
                                const existing = (next[idx].image || '').trim();
                                const combined = existing ? `${existing}\n${res.data.urls.join('\n')}` : res.data.urls.join('\n');
                                next[idx].image = combined;
                                next[idx].images = combined.split('\n').map(u => u.trim()).filter(Boolean);
                                setFormData({ ...formData, variants: next });
                              }
                            } catch (err) {
                              alert(err.response?.data?.message || 'Error uploading variant images');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Product Description *
                </label>
                <textarea
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed product features, material, fitting, dimensions..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Sizes (Comma separated)
                </label>
                <input
                  type="text"
                  value={formData.sizes}
                  onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                  placeholder="S, M, L, XL or Free Size"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Colors (Comma separated)
                </label>
                <input
                  type="text"
                  value={formData.colors}
                  onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                  placeholder="Red, Blue, Black"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Return Policy</label>
                <select
                  value={formData.returnPolicy || '7 Days Return'}
                  onChange={(e) => setFormData({ ...formData, returnPolicy: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                >
                  <option value="7 Days Return">7 Days Return</option>
                  <option value="7 Days Replacement">7 Days Replacement</option>
                  <option value="No Returns">No Returns</option>
                </select>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isTrending}
                    onChange={(e) => setFormData({ ...formData, isTrending: e.target.checked })}
                    className="rounded text-cyan-600 focus:ring-cyan-500"
                  />
                  Mark as Trending
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isBestSeller}
                    onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                    className="rounded text-cyan-600 focus:ring-cyan-500"
                  />
                  Best Seller
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-600/20 disabled:opacity-50"
              >
                {submitting ? 'Publishing...' : 'Publish Product to Store'}
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: URL Assistant (Optional) */}
        {activeTab === 'assistant' && (
          <div className="p-6 space-y-5">
            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-200">
              <span className="font-bold">Product URL Assistant:</span> Paste any product web link below. The assistant parses the title slug and computes your recommended selling price and profit margin. You can then review and publish in 1-click!
            </div>

            <form onSubmit={handleAssistantAnalyze} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Product URL *
                </label>
                <input
                  type="url"
                  required
                  value={assistantUrl}
                  onChange={(e) => setAssistantUrl(e.target.value)}
                  placeholder="https://example.com/item/p/12345"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Cost Price (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={assistantSupplierPrice}
                    onChange={(e) => setAssistantSupplierPrice(e.target.value)}
                    placeholder="e.g. 290"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Target Margin (% Profit)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="300"
                    value={assistantTargetMargin}
                    onChange={(e) => setAssistantTargetMargin(e.target.value)}
                    placeholder="40"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-600/20 disabled:opacity-50"
              >
                {submitting ? 'Analyzing...' : 'Calculate Margin & Autofill'}
              </button>
            </form>

            {assistantResult && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-900 dark:text-emerald-200">
                    Recommended Selling Price: {formatINR(assistantResult.recommendedSellingPrice)}
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    Net Profit: +{formatINR(assistantResult.estimatedProfit)} ({assistantResult.profitMarginPercent}%)
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-[11px]">
                  Values filled into Manual Form. Click below to review!
                </p>
                <button
                  onClick={() => setActiveTab('manual')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700"
                >
                  <span>Review in Manual Form</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: CSV Bulk Import */}
        {activeTab === 'csv' && (
          <div className="p-6 space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-300 space-y-2">
              <p className="font-bold text-gray-900 dark:text-white">CSV Column Requirements:</p>
              <p className="font-mono text-[11px] bg-white dark:bg-gray-900 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                name, selling_price, supplier_price, category, description, image, sizes, colors
              </p>
            </div>

            <form onSubmit={handleCsvUpload} className="space-y-4">
              <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-6 text-center hover:border-cyan-500 transition-colors">
                <input
                  type="file"
                  accept=".csv"
                  required
                  onChange={(e) => setCsvFile(e.target.files[0])}
                  className="hidden"
                  id="csv-file-input"
                />
                <label htmlFor="csv-file-input" className="cursor-pointer block space-y-2">
                  <Upload className="w-8 h-8 text-cyan-500 mx-auto" />
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                    {csvFile ? csvFile.name : 'Click to select CSV File'}
                  </span>
                  <span className="text-[10px] text-gray-400 block">
                    Supported format: .csv (up to 10MB)
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!csvFile || submitting}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-600/20 disabled:opacity-50"
              >
                {submitting ? 'Importing Products into Database...' : 'Upload & Import Products'}
              </button>
            </form>

            {csvResult && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
                <p className="font-bold">Import Complete: {csvResult.importedCount} products added.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductImportModal;
