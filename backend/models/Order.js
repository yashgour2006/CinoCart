import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'Product',
    required: true
  },
  name: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true },
  supplierPrice: { type: Number, default: 0 },
  qty: { type: Number, required: true, default: 1 },
  size: { type: String, default: 'Free Size' },
  color: { type: String, default: 'Standard' }
}, { _id: false });

const statusTimelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  note: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.Mixed,
      ref: 'User',
      required: true,
      index: true
    },
    orderItems: [orderItemSchema],
    shippingAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      houseNumber: { type: String, default: '' },
      street: { type: String, default: '' },
      landmark: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: 'India' },
      pinCode: { type: String, required: true }
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['COD', 'Razorpay'],
      default: 'COD'
    },
    paymentResult: {
      id: String,
      status: String,
      updateTime: String,
      razorpayPaymentId: String,
      razorpayOrderId: String,
      razorpaySignature: String
    },
    itemsPrice: {
      type: Number,
      required: true,
      default: 0.0
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0.0
    },
    discountPrice: {
      type: Number,
      required: true,
      default: 0.0
    },
    coinsUsed: {
      type: Number,
      default: 0
    },
    coinsEarned: {
      type: Number,
      default: 0
    },
    pendingCoins: {
      type: Number,
      default: 0
    },
    coinsAwarded: {
      type: Boolean,
      default: false
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0.0
    },
    totalSupplierCost: {
      type: Number,
      default: 0.0
    },
    estimatedProfit: {
      type: Number,
      default: 0.0
    },
    isPaid: {
      type: Boolean,
      required: true,
      default: false
    },
    paidAt: {
      type: Date
    },
    orderStatus: {
      type: String,
      required: true,
      enum: [
        'Pending',
        'Confirmed',
        'Processing',
        'Shipped',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
        'Return Requested',
        'Action Required',
        'Return Approved',
        'Return Rejected',
        'Pickup Scheduled',
        'In Transit',
        'Pickup Failed',
        'Delivered to Warehouse',
        'Refund Initiated',
        'Return Accepted',
        'Returned'
      ],
      default: 'Pending',
      index: true
    },
    isDelivered: {
      type: Boolean,
      required: true,
      default: false
    },
    deliveredAt: {
      type: Date
    },
    // Dropshipping Supplier Tracking Information
    meeshoSupplierOrderId: {
      type: String,
      default: ''
    },
    trackingNumber: {
      type: String,
      default: ''
    },
    courierPartner: {
      type: String,
      default: 'Delhivery'
    },
    meeshoTrackingUrl: {
      type: String,
      default: ''
    },
    adminNotes: {
      type: String,
      default: ''
    },
    cancellationReason: {
      type: String,
      default: ''
    },
    returnReason: {
      type: String,
      default: ''
    },
    // Custom delivery date set by admin
    deliveryDate: {
      type: Date
    },
    statusTimeline: [statusTimelineSchema]
  },
  {
    timestamps: true
  }
);

// Pre-save hook to generate readable Order ID if not provided
orderSchema.pre('save', function (next) {
  if (!this.orderId) {
    const randomHex = Math.floor(100000 + Math.random() * 900000);
    this.orderId = `ORD-${Date.now().toString().slice(-4)}${randomHex}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);
export default Order;
