import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Truck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  Phone,
  Lock,
  ChevronLeft,
  RotateCcw
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatINR, isValidIndianPhone, isValidPIN, getEstimatedDeliveryDate } from '../utils/formatters';

const CheckoutPage = ({ step = 1 }) => {
  const { cartItems, subtotal, shippingCharge, totalAmount, clearCart } = useCart();
  const { user, addAddress } = useAuth();
  const navigate = useNavigate();

  // Helper to dynamically load official Razorpay Checkout SDK
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      // If already loaded globally (from index.html preload)
      if (window.Razorpay) {
        setRazorpayScriptReady(true);
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        setRazorpayScriptReady(true);
        resolve(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        setRazorpayLoadError('Script blocked by ad blocker or network issue');
        resolve(false);
      };
      document.body.appendChild(script);
      
      // Timeout after 10 seconds
      setTimeout(() => {
        if (!window.Razorpay) {
          console.error('Razorpay script load timeout');
          setRazorpayLoadError('Payment gateway load timeout');
          resolve(false);
        }
      }, 10000);
    });
  };

  // Redirect if cart empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Selected Address State
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  // New Address Form Data
  const [addressData, setAddressData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    houseNumber: '',
    street: '',
    landmark: '',
    city: '',
    state: 'Karnataka',
    pinCode: '',
    isDefault: true
  });

  // Payment Method: 'COD' or 'Razorpay' - Online payment primary
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [razorpayScriptReady, setRazorpayScriptReady] = useState(!!window.Razorpay);
  const [razorpayLoadError, setRazorpayLoadError] = useState(null);

  // Preload Razorpay script on mount for faster payment initialization
  useEffect(() => {
    // If already loaded from index.html preload
    if (window.Razorpay) {
      setRazorpayScriptReady(true);
      return;
    }
    
    // Wait for the async script in index.html to load
    let mounted = true;
    const checkRazorpay = setInterval(() => {
      if (window.Razorpay) {
        clearInterval(checkRazorpay);
        if (mounted) setRazorpayScriptReady(true);
      }
    }, 100);
    
    // Fallback: if not loaded after 3s, try dynamic load
    const fallbackTimeout = setTimeout(() => {
      if (!window.Razorpay && mounted) {
        loadRazorpayScript().then(success => {
          if (!success) {
            setRazorpayLoadError('Payment gateway may be blocked by ad blocker. Click Retry or use COD.');
          }
        });
      }
    }, 3000);
    
    return () => {
      mounted = false;
      clearInterval(checkRazorpay);
      clearTimeout(fallbackTimeout);
    };
  }, []);

  // CC Coins Redemption
  const userCoins = user?.ccCoins || 0;
  const [useCoins, setUseCoins] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [codCharge, setCodCharge] = useState(0);

  useEffect(() => {
    api.get('/orders/cod-charge').then((res) => {
      if (res.data?.success) setCodCharge(Number(res.data.data.codCharge || 0));
    }).catch(() => {});
  }, []);

  const totalItemCount = cartItems.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  const activeCodFee = paymentMethod === 'COD' ? codCharge * totalItemCount : 0;
  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;
  const afterCouponTotal = Math.max(0, totalAmount + activeCodFee - couponDiscount);
  const coinsDiscount = useCoins ? Math.min(userCoins, afterCouponTotal) : 0;
  const finalPayable = Math.max(0, afterCouponTotal - coinsDiscount);
  const coinsToEarn = Math.floor(finalPayable / 100) * 2;


  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    setCouponError('');
    try {
      const res = await api.post('/orders/validate-coupon', { code: couponCode, amount: totalAmount });
      if (res.data?.success) setAppliedCoupon(res.data.data);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setApplyingCoupon(false);
    }
  };




  const INDIAN_STATES = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry'
  ];

  // Pre-fill user data
  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0) {
      const defaultIdx = user.addresses.findIndex((a) => a.isDefault);
      setSelectedAddressIndex(defaultIdx > -1 ? defaultIdx : 0);
      setShowNewAddressForm(false);
    } else {
      setShowNewAddressForm(true);
    }
  }, [user]);

  // Handle Save New Address
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!isValidIndianPhone(addressData.phone)) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number');
      return;
    }
    if (!isValidPIN(addressData.pinCode)) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code');
      return;
    }

    if (user) {
      const res = await addAddress(addressData);
      if (res.success) {
        setShowNewAddressForm(false);
        setErrorMessage('');
      } else {
        setErrorMessage(res.message);
      }
    } else {
      // Guest address
      setShowNewAddressForm(false);
    }
  };

  // Handle Place Order
  const handlePlaceOrder = async () => {
    setLoading(true);
    setErrorMessage('');

    // If not logged in, prompt user to sign in
    if (!user) {
      navigate('/login?redirect=checkout');
      return;
    }

    let shippingAddress = null;
    if (user.addresses && user.addresses.length > 0 && !showNewAddressForm) {
      shippingAddress = user.addresses[selectedAddressIndex];
    } else {
      if (!addressData.name || !addressData.phone || !addressData.houseNumber || !addressData.street || !addressData.city || !addressData.state || !addressData.pinCode) {
        setErrorMessage('Please fill in all mandatory delivery address fields (Name, Phone, House/Flat No., Street, City, State, PIN Code) before proceeding to payment.');
        setLoading(false);
        return;
      }
      if (!isValidPIN(addressData.pinCode)) {
        setErrorMessage('Please enter a valid 6-digit Indian PIN code');
        setLoading(false);
        return;
      }
      shippingAddress = addressData;
    }

    if (!isValidIndianPhone(shippingAddress.phone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number (e.g. 9876543210)');
      setLoading(false);
      return;
    }

    try {
      // 1. If Cash on Delivery
      if (paymentMethod === 'COD') {
        const orderPayload = {
          orderItems: cartItems.map((item) => ({
            product: item.product,
            name: item.name,
            image: item.image,
            price: item.price,
            qty: item.qty,
            size: item.size,
            color: item.color
          })),
          shippingAddress,
          paymentMethod: 'COD',
          useCoins,
          couponCode: appliedCoupon?.code || ''
        };

        const res = await api.post('/orders', orderPayload);
        if (res.data?.success) {
          const placedOrder = res.data.data;
          clearCart();
          navigate(`/order-success/${placedOrder.orderId || placedOrder._id}`);
          return;
        } else {
          throw new Error(res.data?.message || 'Failed to place order');
        }
      }
      // 2. If Razorpay Online Payment
      else if (paymentMethod === 'Razorpay') {
        // Load official Razorpay checkout script
        const isScriptLoaded = await loadRazorpayScript();
        console.log('[Checkout] Razorpay script loaded:', isScriptLoaded, 'window.Razorpay:', !!window.Razorpay);

        // Create backend Razorpay order
        const rzpRes = await api.post('/orders/razorpay/create', { amount: finalPayable });
        if (!rzpRes.data?.success) {
          throw new Error(rzpRes.data?.message || 'Failed to initialize payment gateway');
        }

        const rzpData = rzpRes.data.data;
        const keyId = rzpData?.keyId;
        console.log('[Checkout] Razorpay order created:', rzpData);

        // Detect if using live keys on localhost (won't work - requires HTTPS)
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const isLiveKey = keyId?.startsWith('rzp_live_');
        
        if (isLocalhost && isLiveKey) {
          const errorMsg = 'Live Razorpay keys require HTTPS.\n\n' +
            'For local development:\n' +
            '1. Use ngrok HTTPS tunnel: `ngrok http 5173` then update VITE_API_BASE_URL\n' +
            '2. OR use Razorpay TEST keys (rzp_test_...) in backend/.env\n' +
            '3. OR switch to "Cash on Delivery" option';
          
          console.warn('[Checkout] Live key on localhost:', errorMsg);
          setErrorMessage(errorMsg);
          setRazorpayLoadError('Live keys need HTTPS. Use ngrok or test keys.');
          setLoading(false);
          return;
        }

        // If real Razorpay key is present and script loaded, open the official Razorpay Checkout popup
        if (keyId && keyId.startsWith('rzp_') && isScriptLoaded && window.Razorpay) {
          console.log('[Checkout] Opening Razorpay checkout with key:', keyId);
          const options = {
            key: keyId,
            amount: rzpData.amount,
            currency: rzpData.currency || 'INR',
            name: 'CinoCart India',
            description: `Payment for ${cartItems.length} item(s)`,
            image: '/logo.svg',
            order_id: rzpData.id,
            prefill: {
              name: shippingAddress.name,
              contact: shippingAddress.phone,
              email: user?.email || 'customer@cinocart.com'
            },
            theme: {
              color: '#7c3aed'
            },
            handler: async function (response) {
              try {
                // Payment succeeded in Razorpay popup! Now create and confirm order
                const orderPayload = {
                  orderItems: cartItems.map((item) => ({
                    product: item.product,
                    name: item.name,
                    image: item.image,
                    price: item.price,
                    qty: item.qty,
                    size: item.size,
                    color: item.color
                  })),
                  shippingAddress,
                  paymentMethod: 'Razorpay',
                  isPaid: true,
                  useCoins,
          couponCode: appliedCoupon?.code || ''
                };

                const res = await api.post('/orders', orderPayload);
                if (res.data?.success) {
                  const placedOrder = res.data.data;

                  // Verify payment signature
                  await api.post('/orders/razorpay/verify', {
                    order_id: placedOrder._id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature
                  }).catch(e => console.warn('Payment verify notice:', e.message));

                  clearCart();
                  navigate(`/order-success/${placedOrder.orderId || placedOrder._id}`);
                }
              } catch (orderErr) {
                setErrorMessage(orderErr.response?.data?.message || orderErr.message || 'Payment received but failed to record order. Please contact support.');
                setLoading(false);
              }
            },
            modal: {
              ondismiss: function () {
                setLoading(false);
                setErrorMessage('Online payment was cancelled. You can try again or select Cash on Delivery.');
              }
            }
          };

          const razorpayInstance = new window.Razorpay(options);
          razorpayInstance.on('payment.failed', function (failRes) {
            setLoading(false);
            setErrorMessage(`Payment failed: ${failRes.error?.description || 'Transaction declined'}`);
          });
          razorpayInstance.open();
          return;
        }

        // Script failed to load or Razorpay not available - show error to user with retry option
        const isAdBlocked = !isScriptLoaded || !window.Razorpay;
        const errorMsg = isAdBlocked
          ? 'Payment gateway blocked by ad blocker or network issue.\n\n' +
            'To complete online payment:\n' +
            '1. Disable ad blocker for this site, OR\n' +
            '2. Click "Retry Payment" below, OR\n' +
            '3. Switch to "Cash on Delivery" option'
          : 'Payment configuration error. Please contact support.';
        
        console.warn('[Checkout] Razorpay unavailable. keyId:', keyId, 'scriptLoaded:', isScriptLoaded, 'window.Razorpay:', !!window.Razorpay, 'adBlocked:', isAdBlocked);
        setErrorMessage(errorMsg);
        setRazorpayLoadError(isAdBlocked ? 'Payment gateway blocked. Click Retry or use COD.' : 'Payment gateway unavailable');
        setLoading(false);
        return;

        // Fallback for simulation / mock mode (if keys are test mock or offline)
        const orderPayload = {
          orderItems: cartItems.map((item) => ({
            product: item.product,
            name: item.name,
            image: item.image,
            price: item.price,
            qty: item.qty,
            size: item.size,
            color: item.color
          })),
          shippingAddress,
          paymentMethod: 'Razorpay',
          isPaid: true,
          useCoins,
          couponCode: appliedCoupon?.code || ''
        };

        const res = await api.post('/orders', orderPayload);
        if (res.data?.success) {
          const placedOrder = res.data.data;
          clearCart();
          navigate(`/order-success/${placedOrder.orderId || placedOrder._id}`);
        } else {
          throw new Error(res.data?.message || 'Failed to place order');
        }
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Error processing order');
    } finally {
      setLoading(false);
    }
  };

  const currentAddress = user?.addresses?.[selectedAddressIndex] || addressData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Checkout Steps Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-600" />
            Secure Indian Checkout
          </h1>
          <p className="text-xs text-gray-500">Fast delivery across all Indian PIN codes with 100% Cash on Delivery</p>
        </div>
        <Link to="/cart" className="text-xs font-semibold text-cyan-600 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Back to Cart
        </Link>
      </div>

      {/* 2-Step Progress Bar */}
      <div className="flex items-center gap-3 text-xs font-bold">
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${step === 1 ? 'bg-purple-600 text-white' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'}`}>
          <span>{step === 1 ? '1' : '✓'}</span>
          <span>Address & Details</span>
        </div>
        <div className="h-0.5 w-6 bg-gray-200 dark:bg-gray-700" />
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${step === 2 ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>
          <span>2</span>
          <span>Payment Method</span>
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-3 border border-red-200 dark:border-red-800 shadow-sm animate-pulse">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form: Delivery Address (Step 1) & Payment Method (Step 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {step === 2 && (
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-4 sm:p-5 border border-purple-100 dark:border-purple-900/40 shadow-sm flex items-start justify-between gap-4">
              <div className="space-y-1 text-xs">
                <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-600" /> Delivering to: {currentAddress?.name || 'Customer'}
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  {currentAddress?.houseNumber}, {currentAddress?.street}, {currentAddress?.city}, {currentAddress?.state} - {currentAddress?.pinCode}
                </p>
                <p className="text-gray-500">Phone: {currentAddress?.phone}</p>
              </div>
              <Link to="/checkout" className="shrink-0 text-xs font-bold text-purple-600 hover:underline">
                Change
              </Link>
            </div>
          )}

          {/* STEP 1: Delivery Address */}
          {step === 1 && (
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-600" /> 1. Delivery Address
              </h2>
              {user?.addresses?.length > 0 && !showNewAddressForm && (
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm(true)}
                  className="text-xs font-bold text-cyan-600 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New Address
                </button>
              )}
            </div>

            {/* Existing Saved Addresses */}
            {user?.addresses?.length > 0 && !showNewAddressForm ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.addresses.map((addr, idx) => (
                  <div
                    key={addr._id || idx}
                    onClick={() => setSelectedAddressIndex(idx)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedAddressIndex === idx
                        ? 'border-cyan-600 bg-cyan-50/40 dark:bg-cyan-950/20'
                        : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-gray-900 dark:text-white">{addr.name}</span>
                      {selectedAddressIndex === idx && (
                        <CheckCircle2 className="w-4 h-4 text-cyan-600" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {addr.houseNumber}, {addr.street}
                    </p>
                    {addr.landmark && <p className="text-[11px] text-gray-400">Near: {addr.landmark}</p>}
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-1">
                      {addr.city}, {addr.state} - {addr.pinCode}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {addr.phone}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              /* New Address Form */
              <form onSubmit={handleSaveAddress} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={addressData.name}
                      onChange={(e) => setAddressData({ ...addressData, name: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      10-Digit Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength="10"
                      value={addressData.phone}
                      onChange={(e) => setAddressData({ ...addressData, phone: e.target.value.replace(/\D/g, '') })}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      House / Flat / Building No. *
                    </label>
                    <input
                      type="text"
                      required
                      value={addressData.houseNumber}
                      onChange={(e) => setAddressData({ ...addressData, houseNumber: e.target.value })}
                      placeholder="e.g. Flat 302, Sai Vihar"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Street / Area / Colony *
                    </label>
                    <input
                      type="text"
                      required
                      value={addressData.street}
                      onChange={(e) => setAddressData({ ...addressData, street: e.target.value })}
                      placeholder="e.g. 100ft Road, Indiranagar"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={addressData.landmark}
                      onChange={(e) => setAddressData({ ...addressData, landmark: e.target.value })}
                      placeholder="e.g. Near Metro Station / Temple"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={addressData.city}
                      onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                      placeholder="e.g. Bengaluru"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      State *
                    </label>
                    <select
                      value={addressData.state}
                      onChange={(e) => setAddressData({ ...addressData, state: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      6-Digit PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength="6"
                      value={addressData.pinCode}
                      onChange={(e) => setAddressData({ ...addressData, pinCode: e.target.value.replace(/\D/g, '') })}
                      placeholder="e.g. 560038"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>

                {user?.addresses?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm(false)}
                    className="text-xs text-gray-500 hover:underline mr-4"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-xs font-bold shadow-sm"
                >
                  Save Address & Proceed
                </button>
              </form>
            )}
          </div>
          )}

          {/* STEP 2: Payment Options */}
          {step === 2 && (
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-600" /> 2. Payment Method
            </h2>

            {/* Option 1: Online Payment (Razorpay) - PRIMARY */}
            <div
              onClick={() => { setPaymentMethod('Razorpay'); setErrorMessage(''); setRazorpayLoadError(null); }}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-4 relative ${
                paymentMethod === 'Razorpay'
                  ? 'border-teal-600 bg-teal-50/40 dark:bg-teal-950/20'
                  : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="absolute -top-2 -right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-teal-600 text-white">
                PRIMARY
              </div>
              <div className="w-5 h-5 rounded-full border-2 border-teal-600 flex items-center justify-center mt-0.5 flex-shrink-0">
                {paymentMethod === 'Razorpay' && <div className="w-2.5 h-2.5 bg-teal-600 rounded-full" />}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900 dark:text-white">Online Payment (UPI, Cards, Netbanking)</span>
                  <span className="text-[10px] font-semibold text-teal-600 dark:text-teal-400">
                    Instant Confirmation
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Pay securely via Razorpay. Fast, secure, instant order confirmation.
                </p>
              </div>
            </div>

            {/* Razorpay Load Error & Retry - only show if there's an actual error */}
            {razorpayLoadError && (
              <div className="p-4 rounded-xl bg-cyan-50/50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-cyan-800 dark:text-cyan-200">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{razorpayLoadError}</span>
                </div>
                <button
                  onClick={async () => {
                    setRazorpayLoadError(null);
                    setErrorMessage('');
                    const loaded = await loadRazorpayScript();
                    if (!loaded) {
                      setRazorpayLoadError('Payment gateway blocked by ad blocker. Try disabling it or use COD.');
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Retry Payment Gateway
                </button>
              </div>
            )}

            {/* Option 2: Cash on Delivery (COD) */}
            <div
              onClick={() => setPaymentMethod('COD')}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-4 ${
                paymentMethod === 'COD'
                  ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20'
                  : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="w-5 h-5 rounded-full border-2 border-emerald-600 flex items-center justify-center mt-0.5 flex-shrink-0">
                {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900 dark:text-white">Cash on Delivery (COD)</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                    Alternative
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Pay cash or UPI directly to the courier agent when your package arrives at your doorstep.
                </p>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* Right Summary: Order Items & Place Order Button */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
              Order Items ({cartItems.length})
            </h3>

            {/* Item Thumbnails Preview */}
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {cartItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-700 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 dark:text-gray-200 truncate">{item.name}</p>
                    <p className="text-[11px] text-gray-400">
                      Qty: {item.qty} • {item.size}
                    </p>
                  </div>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* CC Coins Redemption Box */}
            {userCoins > 0 && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🪙</span>
                  <div>
                    <p className="font-bold text-amber-950 dark:text-amber-200">
                      Use CC Coins ({userCoins} Available)
                    </p>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">
                      1 CC Coin = ₹1. Save up to {formatINR(Math.min(userCoins, totalAmount))}
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCoins}
                    onChange={(e) => setUseCoins(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
            )}

            <div className="border-t border-gray-100 dark:border-gray-700 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery</span>
                <span>{shippingCharge === 0 ? <strong className="text-emerald-600">FREE</strong> : formatINR(shippingCharge)}</span>
              </div>
              {paymentMethod === 'COD' && codCharge > 0 && (
                <div className="flex justify-between text-amber-600 dark:text-amber-400 font-semibold">
                  <span>COD Handling Fee ({totalItemCount} × ₹{codCharge})</span>
                  <span>+{formatINR(activeCodFee)}</span>
                </div>
              )}
              {appliedCoupon && couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>🎟️ Coupon ({appliedCoupon.code})</span>
                  <span>-{formatINR(couponDiscount)}</span>
                </div>
              )}
              {useCoins && coinsDiscount > 0 && (
                <div className="flex justify-between text-amber-600 dark:text-amber-400 font-semibold">
                  <span className="flex items-center gap-1">🪙 CC Coins Redeemed</span>
                  <span>-{formatINR(coinsDiscount)}</span>
                </div>
              )}
              <div className="border-t border-gray-100 dark:border-gray-700 pt-2 flex justify-between text-sm font-black text-gray-900 dark:text-white">
                <span>Total Amount</span>
                <span>{formatINR(finalPayable)}</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-bold">
                🪙 Coins you will earn:
              </span>
              <span className="font-extrabold text-xs">
                +{coinsToEarn} CC Coins
              </span>
            </div>

            <div className="p-3 bg-gray-50 dark:bg-gray-900/60 rounded-xl text-[11px] text-gray-600 dark:text-gray-400 space-y-1">
              <p className="flex items-center gap-1 font-semibold text-gray-800 dark:text-gray-200">
                <Truck className="w-3.5 h-3.5 text-cyan-500" /> Estimated Delivery: {getEstimatedDeliveryDate(7)}
              </p>
              <p>Safe contactless delivery to your verified address.</p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 rounded-xl text-xs font-semibold flex items-center gap-2 border border-red-200 dark:border-red-800">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {step === 1 ? (
              <button
                onClick={() => {
                  setErrorMessage('');
                  const usingSavedAddress = user?.addresses && user.addresses.length > 0 && !showNewAddressForm;
                  if (!usingSavedAddress) {
                    if (!addressData.name || !addressData.phone || !addressData.houseNumber || !addressData.street || !addressData.city || !addressData.state || !addressData.pinCode) {
                      setErrorMessage('Please fill in all mandatory delivery address fields (Name, Phone, House/Flat No., Street, City, State, PIN Code) before continuing.');
                      return;
                    }
                    if (!isValidIndianPhone(addressData.phone)) {
                      setErrorMessage('Please enter a valid 10-digit Indian mobile number.');
                      return;
                    }
                    if (!isValidPIN(addressData.pinCode)) {
                      setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
                      return;
                    }
                    sessionStorage.setItem('cinocart_checkout_address', JSON.stringify(addressData));
                  }
                  navigate('/checkout/payment');
                }}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition-all"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span>Placing Your Order...</span>
                ) : (
                  <>
                    <span>Confirm Order ({paymentMethod === 'COD' ? 'Cash on Delivery' : 'Pay Online'})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
