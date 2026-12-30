import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add product name'],
      trim: true,
      index: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true
    },
    description: {
      type: String,
      required: [true, 'Please add product description']
    },
    category: {
      type: String,
      required: [true, 'Please select category'],
      index: true
    },
    images: {
      type: [String],
      required: [true, 'Please add at least one product image'],
      validate: [val => val.length > 0, 'At least one image is required']
    },
    // Dropshipping Pricing & Margin
    supplierPrice: {
      type: Number,
      required: [true, 'Please specify supplier purchase price (Meesho)'],
      default: 0
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Please specify customer selling price'],
      default: 0,
      index: true
    },
    mrp: {
      type: Number,
      required: [true, 'Please specify MRP (original price)'],
      default: function() {
        return Math.round(this.sellingPrice * 1.5);
      }
    },
    discountPercentage: {
      type: Number,
      default: function() {
        if (this.mrp > this.sellingPrice) {
          return Math.round(((this.mrp - this.sellingPrice) / this.mrp) * 100);
        }
        return 0;
      }
    },
    shippingCharge: {
      type: Number,
      default: 0 // Free shipping by default
    },
    estimatedProfit: {
      type: Number,
      default: function() {
        return this.sellingPrice - this.supplierPrice - this.shippingCharge;
      }
    },
    // Meesho Source details
    meeshoUrl: {
      type: String,
      default: ''
    },
    meeshoProductId: {
      type: String,
      default: ''
    },
    sku: {
      type: String,
      unique: true,
      sparse: true
    },
    stock: {
      type: Number,
      required: true,
      default: 50
    },
    sizes: {
      type: [String],
      default: ['Free Size']
    },
    variants: [
      {
        label: { type: String, required: true },
        price: { type: Number, required: true },
        mrp: { type: Number, default: 0 },
        image: { type: String, default: '' },
        images: { type: [String], default: [] }
      }
    ],
    colors: {
      type: [String],
      default: ['Standard']
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    numReviews: {
      type: Number,
      default: 0
    },
    returnPolicy: {
      type: String,
      enum: ['7 Days Return', '7 Days Replacement', 'No Returns'],
      default: '7 Days Return'
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isTrending: {
      type: Boolean,
      default: false,
      index: true
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true
    },
    isNewArrival: {
      type: Boolean,
      default: true,
      index: true
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Auto-calculate profit before saving
productSchema.pre('save', function (next) {
  if (this.mrp && this.sellingPrice && this.mrp > this.sellingPrice) {
    this.discountPercentage = Math.round(((this.mrp - this.sellingPrice) / this.mrp) * 100);
  }
  this.estimatedProfit = this.sellingPrice - (this.supplierPrice || 0) - (this.shippingCharge || 0);
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;
