// In-Memory fallback store when MongoDB Atlas connection is not yet configured in .env
// Ensures 100% testability out of the box with zero setup hurdles
// Persists to JSON file so data survives server restarts

import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'mockStore.json');

function loadMockData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return data;
    }
  } catch (e) {
    console.warn('Failed to load mock store:', e.message);
  }
  return null;
}

function saveMockData(data) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.warn('Failed to save mock store:', e.message);
  }
}

const saved = loadMockData();

export const mockCategories = saved?.categories || [
  { _id: 'cat_1', name: 'Ethnic Wear', slug: 'ethnic-wear', description: 'Sarees, Kurtis & festive attire', icon: 'Sparkles', isActive: true },
  { _id: 'cat_2', name: 'Western Wear', slug: 'western-wear', description: 'Tops, dresses & modern wear', icon: 'Shirt', isActive: true },
  { _id: 'cat_3', name: "Men's Fashion", slug: 'mens-fashion', description: 'Shoes, shirts, kurtas', icon: 'UserCheck', isActive: true },
  { _id: 'cat_4', name: 'Electronics & Gadgets', slug: 'electronics', description: 'Earbuds, smartwatches', icon: 'Headphones', isActive: true },
  { _id: 'cat_5', name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Cookware, bedsheets', icon: 'Home', isActive: true },
  { _id: 'cat_6', name: 'Jewellery & Accessories', slug: 'jewellery', description: 'Kundan sets, earrings', icon: 'Gem', isActive: true }
];

export const mockProducts = saved?.products || [
  {
    _id: 'prod_101',
    name: 'Banarasi Soft Silk Woven Zari Saree with Blouse Piece',
    slug: 'banarasi-soft-silk-woven-zari-saree-101',
    description: 'Gorgeous traditional Banarasi silk saree crafted with shimmering golden zari weaving across the borders and pallu. Includes matching unstitched blouse piece. Perfect for weddings, festive occasions, and parties.',
    category: 'Ethnic Wear',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 340,
    sellingPrice: 699,
    mrp: 1899,
    discountPercentage: 63,
    shippingCharge: 0,
    estimatedProfit: 359,
    meeshoUrl: 'https://www.meesho.com/s/p/banarasi-silk-saree',
    sku: 'ETH-SAR-001',
    stock: 45,
    sizes: ['Free Size (5.5m + 0.8m)'],
    colors: ['Royal Blue', 'Deep Maroon', 'Emerald Green'],
    rating: 0,
    numReviews: 0,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_102',
    name: 'Anarkali Embroidered Rayon Kurti Pant with Dupatta Set',
    slug: 'anarkali-embroidered-rayon-kurti-pant-dupatta-102',
    description: 'Super-soft premium heavy rayon 3-piece Anarkali kurti set featuring intricate neckline embroidery, printed borders, comfortable straight pant, and a soft chiffon dupatta.',
    category: 'Ethnic Wear',
    images: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 420,
    sellingPrice: 849,
    mrp: 2299,
    discountPercentage: 63,
    shippingCharge: 0,
    estimatedProfit: 429,
    meeshoUrl: 'https://www.meesho.com/s/p/anarkali-kurti-set',
    sku: 'ETH-KUR-002',
    stock: 60,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Wine Red', 'Teal Green', 'Mustard Yellow'],
    rating: 0,
    numReviews: 0,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_103',
    name: 'Wireless Bluetooth 5.3 TWS Earbuds with LED Digital Display',
    slug: 'wireless-bluetooth-tws-earbuds-led-103',
    description: 'Next-gen wireless earbuds with deep bass sound, 40-hour playtime battery case, digital battery percentage LED display, ENC noise cancellation for crystal clear calls, and IPX5 sweat resistance.',
    category: 'Electronics & Gadgets',
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 260,
    sellingPrice: 599,
    mrp: 1799,
    discountPercentage: 67,
    shippingCharge: 0,
    estimatedProfit: 339,
    meeshoUrl: 'https://www.meesho.com/s/p/tws-bluetooth-earbuds',
    sku: 'ELE-EAR-003',
    stock: 120,
    sizes: ['Standard'],
    colors: ['Glossy Black', 'Pearl White'],
    rating: 0,
    numReviews: 0,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_104',
    name: 'Ultra 2 Bluetooth Calling Smartwatch with 2.01" HD Display',
    slug: 'ultra-2-bluetooth-calling-smartwatch-hd-104',
    description: 'Flagship look smartwatch with Bluetooth calling, dial pad, voice assistant, 100+ sports modes, 24/7 heart rate and SpO2 health tracking, sleep monitor, and magnetic fast charging cable.',
    category: 'Electronics & Gadgets',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 550,
    sellingPrice: 1199,
    mrp: 2999,
    discountPercentage: 60,
    shippingCharge: 0,
    estimatedProfit: 649,
    meeshoUrl: 'https://www.meesho.com/s/p/ultra-smartwatch-calling',
    sku: 'ELE-WAT-004',
    stock: 75,
    sizes: ['Free Size (Silicone Strap)'],
    colors: ['Midnight Black', 'Silver Grey', 'Alpine Orange'],
    rating: 0,
    numReviews: 0,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_105',
    name: "Men's Ultra-Lightweight Breathable Mesh Running Shoes",
    slug: 'mens-ultralight-breathable-running-shoes-105',
    description: 'Engineered breathable mesh upper keeps feet cool all day. Cushion bounce sole provides superior shock absorption during running, gym workouts, or casual daily walking.',
    category: "Men's Fashion",
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 380,
    sellingPrice: 799,
    mrp: 1999,
    discountPercentage: 60,
    shippingCharge: 0,
    estimatedProfit: 419,
    meeshoUrl: 'https://www.meesho.com/s/p/mens-running-shoes',
    sku: 'MEN-SHOE-005',
    stock: 90,
    sizes: ['IND-6', 'IND-7', 'IND-8', 'IND-9', 'IND-10'],
    colors: ['Black & White', 'Navy Blue', 'Slate Grey'],
    rating: 0,
    numReviews: 0,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_106',
    name: '24K Micro Gold Plated Kundan Choker Necklace Set with Maang Tikka',
    slug: 'kundan-choker-necklace-set-maang-tikka-106',
    description: 'Exquisite bridal and festive Kundan jewellery set featuring hand-set simulated stones, pearl drop beads, matching dangle earrings, and an elegant maang tikka.',
    category: 'Jewellery & Accessories',
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 190,
    sellingPrice: 499,
    mrp: 1499,
    discountPercentage: 67,
    shippingCharge: 0,
    estimatedProfit: 309,
    meeshoUrl: 'https://www.meesho.com/s/p/kundan-necklace-set',
    sku: 'JEW-CHOK-006',
    stock: 110,
    sizes: ['Adjustable Dori'],
    colors: ['Gold & Pearl', 'Gold & Ruby Red', 'Gold & Emerald Green'],
    rating: 0,
    numReviews: 0,
    isFeatured: true,
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_107',
    name: '100% Pure Glace Cotton Double King Size Bedsheet with 2 Pillow Covers',
    slug: 'pure-cotton-double-king-bedsheet-pillow-covers-107',
    description: 'Extra soft, breathable, and color-fast cotton double bedsheet measuring 90x100 inches with two matching large pillow covers. Elegant geometric and floral print suitable for any bedroom.',
    category: 'Home & Kitchen',
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 280,
    sellingPrice: 629,
    mrp: 1599,
    discountPercentage: 61,
    shippingCharge: 0,
    estimatedProfit: 349,
    meeshoUrl: 'https://www.meesho.com/s/p/cotton-king-bedsheet',
    sku: 'HOM-BED-007',
    stock: 50,
    sizes: ['King Size (90 x 100 in)'],
    colors: ['Floral Pink', 'Geometric Blue', 'Mandala Grey'],
    rating: 0,
    numReviews: 0,
    isFeatured: false,
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_108',
    name: 'USB Rechargeable Portable 6-Blade Smoothie Maker & Juicer Bottle',
    slug: 'usb-rechargeable-portable-blender-juicer-bottle-108',
    description: 'Compact 380ml personal blender with 6 stainless steel sharp blades. Make fresh fruit juices, milkshakes, protein shakes, and baby food anywhere on the go. Charges via USB power bank or adapter.',
    category: 'Home & Kitchen',
    images: [
      'https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80'
    ],
    supplierPrice: 230,
    sellingPrice: 549,
    mrp: 1299,
    discountPercentage: 58,
    shippingCharge: 0,
    estimatedProfit: 319,
    meeshoUrl: 'https://www.meesho.com/s/p/portable-usb-juicer',
    sku: 'HOM-JUI-008',
    stock: 80,
    sizes: ['380ml Capacity'],
    colors: ['Pastel Pink', 'Mint Green', 'Sky Blue'],
    rating: 0,
    numReviews: 0,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    createdAt: new Date().toISOString()
  }
];

export const mockUsers = saved?.users || [
  {
    _id: 'user_admin',
    name: 'CinoCart Admin',
    email: 'cinocart@gmail.com',
    password: '$2b$10$zbAEpN428JnrhQ4ml19NU.kV7XskEBLMarDdSoM8gMTF4ZBxbmD06', // Q123abc@cinocart
    phone: '9876543210',
    role: 'admin',
    addresses: [],
    wishlist: [],
    createdAt: new Date().toISOString()
  },
  {
    _id: 'user_customer',
    name: 'Rohan Sharma',
    email: 'customer@gmail.com',
    password: '$2a$10$wK1FmXwzZp7sK8tZcM5/heO0aR2K6mHq8eT5s3Kz2Y8GvE7P9J2yq', // Customer@12345
    phone: '9812345678',
    role: 'customer',
    addresses: [
      {
        _id: 'addr_1',
        name: 'Rohan Sharma',
        phone: '9812345678',
        houseNumber: 'Flat 402, Sai Residency',
        street: '100ft Road, Indiranagar',
        landmark: 'Opposite Metro Pillar 42',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        isDefault: true
      }
    ],
    wishlist: ['prod_101'],
    createdAt: new Date().toISOString()
  }
];

export const mockOrders = saved?.orders || [
  {
    _id: 'order_1',
    orderId: 'ORD-982104',
    user: 'user_customer',
    orderItems: [
      {
        product: 'prod_101',
        name: 'Banarasi Soft Silk Woven Zari Saree with Blouse Piece',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
        price: 699,
        supplierPrice: 340,
        qty: 1,
        size: 'Free Size (5.5m + 0.8m)',
        color: 'Royal Blue'
      }
    ],
    shippingAddress: {
      name: 'Rohan Sharma',
      phone: '9812345678',
      houseNumber: 'Flat 402, Sai Residency',
      street: '100ft Road, Indiranagar',
      landmark: 'Opposite Metro Pillar 42',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560038'
    },
    paymentMethod: 'COD',
    itemsPrice: 699,
    shippingPrice: 0,
    discountPrice: 0,
    totalPrice: 699,
    totalSupplierCost: 340,
    estimatedProfit: 359,
    isPaid: false,
    orderStatus: 'Confirmed',
    meeshoSupplierOrderId: 'MEESHO-SUB-94021',
    trackingNumber: 'DEL99281920',
    courierPartner: 'Delhivery',
    statusTimeline: [
      { status: 'Pending', note: 'Customer placed order with Cash on Delivery', updatedAt: new Date() },
      { status: 'Confirmed', note: 'Supplier order placed on Meesho (ID: MEESHO-SUB-94021)', updatedAt: new Date() }
    ],
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  }
];

export function persistMockStore() {
  saveMockData({
    categories: mockCategories,
    products: mockProducts,
    users: mockUsers,
    orders: mockOrders
  });
}
