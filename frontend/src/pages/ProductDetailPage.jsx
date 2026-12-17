import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Share2,
  Check,
  ChevronLeft,
  X,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  MapPin,
  ExternalLink,
  MessageSquarePlus
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import api from '../services/api';
import { formatINR, getEstimatedDeliveryDate, isValidPIN } from '../utils/formatters';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user, isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  // Interaction State
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

  // Pin Code Checker
  const [pinCode, setPinCode] = useState('');
  const [pinStatus, setPinStatus] = useState(null);

  // Review Form State
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState(null);

  // Added to cart feedback
  const [addedToast, setAddedToast] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const handleShareProduct = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name || 'CinoCart Product',
          text: `Check out ${product?.name} on CinoCart!`,
          url: shareUrl
        });
        return;
      } catch (e) { /* fallback to copy */ }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch (e) { /* ignore */ }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${slug}`);
        if (res.data?.success) {
          const prod = res.data.data.product;
          setProduct(prod);
          setReviews(res.data.data.reviews || []);
          setSelectedSize(prod.variants?.length > 0 ? prod.variants[0].label : (prod.sizes?.[0] || 'Free Size'));
          setSelectedColor(prod.colors?.[0] || 'Standard');
          try {
            const key = 'cinocart_recently_viewed';
            const existing = JSON.parse(localStorage.getItem(key) || '[]');
            const filtered = existing.filter((p) => p._id !== prod._id);
            localStorage.setItem(key, JSON.stringify([prod, ...filtered].slice(0, 8)));
          } catch (e) { /* ignore storage errors */ }
          if (prod.category) {
            api.get(`/products?category=${encodeURIComponent(prod.category)}&limit=5`)
              .then((relRes) => {
                if (relRes.data?.success) {
                  const list = (relRes.data.data.products || []).filter((p) => p._id !== prod._id).slice(0, 4);
                  setRelatedProducts(list);
                }
              })
              .catch(() => {});
          }

          // Fetch related products
          if (prod._id) {
            const relRes = await api.get(`/products/${prod._id}/related`);
            if (relRes.data?.success) {
              setRelated(relRes.data.data);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching product detail:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-200 dark:bg-gray-800 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/4" />
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
            <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
            <div className="h-24 bg-gray-200 dark:bg-gray-800 rounded-xl" />
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
        {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Product Not Found</h2>
        <p className="text-xs text-gray-500">The product you are looking for is no longer active.</p>
        <Link to="/products" className="inline-block px-5 py-2 bg-cyan-600 text-white rounded-xl text-xs font-semibold">
          Browse Catalog
        </Link>
        {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
    );
  }

  const isWishlisted = isInWishlist(product._id);
  const images = product.images && product.images.length > 0 ? product.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];

  const activeVariant = product?.variants?.length > 0
    ? (product.variants.find((v) => v.label === selectedSize) || product.variants[0])
    : null;
  const displayPrice = activeVariant ? activeVariant.price : (product?.sellingPrice || 0);
  const displayMrp = (activeVariant && activeVariant.mrp > 0) ? activeVariant.mrp : (product?.mrp || 0);

  const displayImg = activeVariant?.image || images[activeImageIndex] || images[0];

  const handleAddToCart = () => {
    const cartProd = { ...product, sellingPrice: displayPrice, mrp: displayMrp, images: activeVariant?.image ? [activeVariant.image, ...(product.images || [])] : product.images };
    addToCart(cartProd, qty, selectedSize, selectedColor);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = () => {
    addToCart({ ...product, sellingPrice: displayPrice, mrp: displayMrp }, qty, selectedSize, selectedColor);
    navigate('/checkout');
  };

  const handleCheckPin = (e) => {
    e.preventDefault();
    if (!isValidPIN(pinCode)) {
      setPinStatus({ valid: false, message: 'Please enter a valid 6-digit Indian PIN code' });
      return;
    }
    setPinStatus({
      valid: true,
      deliveryDate: getEstimatedDeliveryDate(4),
      message: 'Available! Free delivery & Cash on Delivery eligible.'
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    setReviewMessage(null);

    try {
      const res = await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment
      });

      if (res.data?.success) {
        setReviews([res.data.data, ...reviews]);
        setReviewComment('');
        setReviewMessage({ type: 'success', text: 'Thank you! Your verified review has been published.' });
      }
    } catch (err) {
      setReviewMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit review'
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-8 sm:space-y-12 overflow-x-hidden">

      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-400">
        <Link to="/" className="hover:text-cyan-600">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-cyan-600">
          {product.category}
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-gray-800 dark:text-gray-200 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

        {/* Left: Product Images Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-md">
            <img
              src={activeVariant?.image || images[activeImageIndex] || images[0]}
              alt={product.name}
              crossOrigin="anonymous"
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full object-cover transition-all duration-300 cursor-zoom-in"
            />
            {product.discountPercentage > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-cyan-600 text-white text-xs font-bold rounded-xl shadow-md">
                {product.discountPercentage}% OFF
              </span>
            )}
            <button
              onClick={() => toggleWishlist(product._id)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 dark:bg-gray-800/90 shadow-md flex items-center justify-center text-gray-500 hover:text-cyan-600 transition-colors"
            >
              <Heart
                className={`w-5 h-5 ${isWishlisted ? 'fill-cyan-600 text-cyan-600' : ''}`}
              />
            </button>
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 flex-shrink-0 transition-all ${activeImageIndex === idx
                      ? 'border-cyan-600 scale-105 shadow-md'
                      : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                >
                  <img src={img} alt="" crossOrigin="anonymous" className="w-full h-full object-cover" />
                </button>
              ))}
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          )}
          {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

        {/* Right: Product Details & Purchase Actions */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block px-2.5 py-1 rounded-md bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-wider">
                {product.category}
              </span>
              <button
                type="button"
                onClick={handleShareProduct}
                title="Share Product"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold transition-all"
              >
                {copiedShare ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5 text-cyan-600" />}
                <span>{copiedShare ? 'Link Copied!' : 'Share'}</span>
              </button>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold font-heading text-gray-900 dark:text-white mt-2 leading-tight">
              {product.name}
            </h1>

            {/* Ratings Bar */}
            <div className="flex items-center gap-3 mt-3">
              {reviews.length > 0 || (product.numReviews > 0) ? (
                <>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold">
                    <span>{Number(product.rating || 0).toFixed(1)}</span>
                    <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400" />
                    {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
                  <span className="text-xs text-gray-500">
                    {reviews.length || product.numReviews} Verified Reviews
                  </span>
                </>
              ) : (
                <span className="text-xs text-gray-400 italic">No reviews yet</span>
              )}
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% In Stock
              </span>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

          {/* Pricing Box */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-100 dark:border-gray-700/60 space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                {formatINR(displayPrice)}
              </span>
              {product.mrp && product.mrp > product.sellingPrice && (
                <>
                  <span className="text-sm text-gray-400 line-through">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="text-xs font-bold text-cyan-600">
                    Save {formatINR(product.mrp - product.sellingPrice)} ({product.discountPercentage}%)
                  </span>
                </>
              )}
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Inclusive of all taxes • Free delivery on every order
            </p>

            {/* CC Coins Reward Callout */}
            <div className="mt-2.5 p-2 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200/60 dark:border-amber-800/60 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 font-medium">
              <span className="text-base">🪙</span>
              <span>
                Earn <strong>+{Math.floor(product.sellingPrice / 100) * 5} CC Coins</strong> with this purchase! (1 CC Coin = ₹1 for future orders)
              </span>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

            {/* Admin Profit Insights Badge (Only visible to admin) */}
            {isAdmin && (
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-xs text-teal-700 dark:text-teal-300 flex items-center justify-between">
                <span>Cost Price: <strong>{formatINR(product.supplierPrice)}</strong></span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  Net Margin: +{formatINR(product.estimatedProfit || product.sellingPrice - (product.supplierPrice || 0))}
                </span>
                {product.meeshoUrl && (
                  <a
                    href={product.meeshoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-teal-600 underline"
                  >
                    <span>Source Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            )}
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

          {/* Sizes Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Select Size:</span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${selectedSize === sz
                        ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-cyan-400'
                      }`}
                  >
                    {sz}
                  </button>
                ))}
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          )}

          {/* Colors Selector */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Select Color:</span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((col) => (
                  <button
                    key={col}
                    onClick={() => setSelectedColor(col)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${selectedColor === col
                        ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-400'
                      }`}
                  >
                    {col}
                  </button>
                ))}
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          )}

          {/* Quantity Selector & Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Quantity:</span>
              <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm font-bold"
                >
                  -
                </button>
                <span className="px-4 py-1 text-xs font-bold text-gray-900 dark:text-white">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock || 50, q + 1))}
                  className="px-3 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm font-bold"
                >
                  +
                </button>
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                className="py-3 px-4 bg-cyan-50 hover:bg-cyan-100 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-300 dark:hover:bg-cyan-950/70 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="py-3 px-4 bg-cyan-600 hover:bg-cyan-700 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-600/30"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Buy Now</span>
              </button>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

            {/* Added Toast */}
            {addedToast && (
              <div className="p-2.5 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center justify-between animate-in fade-in">
                <span>Added to your cart successfully!</span>
                <Link to="/cart" className="underline font-bold">
                  View Cart &rarr;
                </Link>
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            )}
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

          {/* Delivery & Pincode Checker */}
          <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3">
            <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-cyan-500" /> Check Delivery & Cash on Delivery in Your Area
            </span>

            <form onSubmit={handleCheckPin} className="flex gap-2">
              <input
                type="text"
                maxLength="6"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-Digit PIN Code (e.g. 560038)"
                className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-gray-900 hover:bg-black text-white dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl text-xs font-semibold transition-colors"
              >
                Check
              </button>
            </form>

            {pinStatus && (
              <p
                className={`text-xs font-semibold ${pinStatus.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-cyan-600'
                  }`}
              >
                {pinStatus.valid ? `✓ Delivery by ${pinStatus.deliveryDate}: ${pinStatus.message}` : pinStatus.message}
              </p>
            )}

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 dark:border-gray-700 text-center">
              <div className="space-y-0.5">
                <Truck className="w-4 h-4 text-gray-400 mx-auto" />
                <p className="text-[10px] font-bold text-gray-800 dark:text-gray-200">Free Shipping</p>
                <p className="text-[9px] text-gray-400">Over ₹499</p>
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
              <div className="space-y-0.5">
                <RotateCcw className="w-4 h-4 text-gray-400 mx-auto" />
                <p className="text-[10px] font-bold text-gray-800 dark:text-gray-200">7-Day Returns</p>
                <p className="text-[9px] text-gray-400">Easy Exchange</p>
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
              <div className="space-y-0.5">
                <ShieldCheck className="w-4 h-4 text-gray-400 mx-auto" />
                <p className="text-[10px] font-bold text-gray-800 dark:text-gray-200">COD Available</p>
                <p className="text-[9px] text-gray-400">Pay at Doorstep</p>
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

          {/* Description */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
              Product Description
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
        {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

      {/* Customer Reviews & Ratings Section */}
      <section className="bg-white dark:bg-gray-800/80 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-gray-700 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-bold font-heading text-gray-900 dark:text-white">
              Customer Ratings & Reviews
            </h2>
            <p className="text-xs text-gray-500">Real feedback from verified purchasers</p>
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

        {/* Review Form for Logged in Customers */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900/60 rounded-2xl border border-gray-200/60 dark:border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <MessageSquarePlus className="w-4 h-4 text-cyan-500" /> Write a Verified Buyer Review
            </h4>
            <span className="text-[10px] text-gray-500 bg-gray-200/70 dark:bg-gray-800 px-2 py-0.5 rounded-full">
              Verified Purchasers Only
            </span>
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

          {!user ? (
            <div className="p-3 bg-white dark:bg-gray-800 rounded-xl text-xs text-gray-600 dark:text-gray-300 flex items-center justify-between">
              <span>Have you purchased this product? Sign in to submit your verified review.</span>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg text-xs"
              >
                Sign In
              </button>
              {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
          ) : (
            <>
              {reviewMessage && (
                <p
                  className={`text-xs font-semibold p-2.5 rounded-xl ${reviewMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300'
                    }`}
                >
                  {reviewMessage.text}
                </p>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 dark:text-gray-400">Your Rating:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewRating(num)}
                        className="p-1 focus:outline-none"
                      >
                        <Star
                          className={`w-4 h-4 ${num <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-300 dark:text-gray-600'
                            }`}
                        />
                      </button>
                    ))}
                    {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
                  {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

                <textarea
                  rows="2"
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about the quality, fabric, fitting, or delivery experience..."
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
                />

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-semibold disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
                </button>
              </form>
            </>
          )}
          {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>

        {/* Existing Reviews List */}
        <div className="space-y-4">
          {reviews.length > 0 ? (
            reviews.map((rev, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-900 dark:text-white">{rev.userName}</span>
                    <span className="text-[10px] text-emerald-600 font-medium">✓ Verified Buyer</span>
                    {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400" />
                    ))}
                    {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
                  {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
                <p className="text-xs text-gray-600 dark:text-gray-300">{rev.comment}</p>
                {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
            ))
          ) : (
            <p className="text-xs text-gray-400 text-center py-4">
              Be the first to leave a review for this product!
            </p>
          )}
          {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
      </section>

      {/* Related Products Carousel */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold font-heading text-gray-900 dark:text-white">
            Similar Products You Might Like
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
            {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
        </section>
      )}
      {/* Similar / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white mb-5">
            Similar Products in {product.category}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 select-none"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || images.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 50) {
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            } else if (diff < -50) {
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            key={activeImageIndex}
            src={images[activeImageIndex] || images[0]}
            alt={product.name}
            crossOrigin="anonymous"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl transform-gpu transition-opacity duration-150"
          />
          {/* Preload adjacent images so sliding has zero black flash */}
          <div className="hidden">
            {images.map((src, i) => (
              <img key={i} src={src} alt="" crossOrigin="anonymous" />
            ))}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-mono font-bold">
              {activeImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
