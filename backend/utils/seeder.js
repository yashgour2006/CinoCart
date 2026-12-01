import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

dotenv.config({ path: path.resolve('.env') });

const categories = [
  {
    name: 'Ethnic Wear',
    slug: 'ethnic-wear',
    description: 'Sarees, Kurtis, Lehengas and festive Indian attire',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    icon: 'Sparkles'
  },
  {
    name: 'Western Wear',
    slug: 'western-wear',
    description: 'Tops, dresses, denim and trendy modern fashion',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
    icon: 'Shirt'
  },
  {
    name: "Men's Fashion",
    slug: 'mens-fashion',
    description: 'Shirts, t-shirts, trousers, ethnic kurtas & footwear',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
    icon: 'UserCheck'
  },
  {
    name: 'Electronics & Gadgets',
    slug: 'electronics',
    description: 'Earbuds, smartwatches, chargers, portable speakers',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    icon: 'Headphones'
  },
  {
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    description: 'Cookware, bedsheets, organizers and decor items',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
    icon: 'Home'
  },
  {
    name: 'Jewellery & Accessories',
    slug: 'jewellery',
    description: 'Kundan sets, oxidised earrings, bangles & watches',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
    icon: 'Gem'
  },
  {
    name: 'Books & Stationery',
    slug: 'books-stationery',
    description: 'Novels, self-help books, notebooks, planners & study material',
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=600&q=80',
    icon: 'BookOpen'
  },
  {
    name: 'Furniture & Decor',
    slug: 'furniture-decor',
    description: 'Chairs, tables, shelves, wall art, lighting & home furnishing',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80',
    icon: 'Home'
  },
  {
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    description: 'Skincare, haircare, makeup, fragrances & grooming essentials',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    icon: 'Sparkles'
  },
  {
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    description: 'Yoga mats, dumbbells, resistance bands, activewear & equipment',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80',
    icon: 'Dumbbell'
  }
];

const products = [
  {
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
    shippingCharge: 0,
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
    isNewArrival: false
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: false
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: true
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: true
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: true
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: false
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: false
  },
  {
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
    shippingCharge: 0,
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
    isNewArrival: true
  }
];

export const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/meesho_dropship';
    await mongoose.connect(mongoUri);
    console.log('🌱 Connected to MongoDB for seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();

    console.log('🧹 Existing data wiped.');

    // Seed Users
    const adminUser = await User.create({
      name: 'CinoCart Admin',
      email: 'cinocart@gmail.com',
      password: 'Q123abc@cinocart',
      phone: '9876543210',
      role: 'admin'
    });

    const customerUser = await User.create({
      name: 'Rohan Sharma',
      email: 'customer@gmail.com',
      password: 'Customer@12345',
      phone: '9812345678',
      role: 'customer',
      addresses: [
        {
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
      ]
    });

    console.log('👤 Users created:');
    console.log('   Admin: admin@dropship.com / Admin@12345');
    console.log('   Customer: customer@gmail.com / Customer@12345');

    // Seed Categories
    await Category.insertMany(categories);
    console.log(`📁 ${categories.length} Categories seeded.`);

    // Seed Products
    const createdProducts = await Product.insertMany(products);
    console.log(`📦 ${createdProducts.length} Meesho Dropshipping Products seeded with profit margins.`);

    // Seed a sample order for demonstration
    const sampleProduct = createdProducts[0];
    const orderId = `ORD-${Date.now().toString().slice(-4)}829104`;
    await Order.create({
      orderId,
      user: customerUser._id,
      orderItems: [
        {
          product: sampleProduct._id,
          name: sampleProduct.name,
          image: sampleProduct.images[0],
          price: sampleProduct.sellingPrice,
          supplierPrice: sampleProduct.supplierPrice,
          qty: 1,
          size: sampleProduct.sizes[0],
          color: sampleProduct.colors[0]
        }
      ],
      shippingAddress: customerUser.addresses[0],
      paymentMethod: 'COD',
      itemsPrice: sampleProduct.sellingPrice,
      shippingPrice: 0,
      discountPrice: 0,
      totalPrice: sampleProduct.sellingPrice,
      totalSupplierCost: sampleProduct.supplierPrice,
      estimatedProfit: sampleProduct.sellingPrice - sampleProduct.supplierPrice,
      isPaid: false,
      orderStatus: 'Confirmed',
      meeshoSupplierOrderId: 'MEESHO-SUB-94021',
      trackingNumber: 'DEL99281920',
      courierPartner: 'Delhivery',
      statusTimeline: [
        { status: 'Pending', note: 'Customer placed order with Cash on Delivery' },
        { status: 'Confirmed', note: 'Supplier order placed on Meesho (ID: MEESHO-SUB-94021)' }
      ]
    });

    console.log('🛒 1 Sample Demo Order seeded.');
    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder error:', error.message);
    process.exit(1);
  }
};

if (process.argv[1] && process.argv[1].includes('seeder.js')) {
  seedDatabase();
}
