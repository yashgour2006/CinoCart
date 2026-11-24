import React from 'react';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

const PolicyPage = ({ title, lastUpdated = 'November 2026', children }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-gray-200 dark:border-gray-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 dark:text-white">
          {title}
        </h1>
        <p className="text-xs text-gray-500 mt-1">Last Updated: {lastUpdated}</p>
      </div>
      <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-gray-300 space-y-6 leading-relaxed">
        {children}
      </div>
      <div className="mt-12 p-6 bg-violet-50 dark:bg-violet-950/30 rounded-2xl border border-violet-100 dark:border-violet-900/50 space-y-3">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-violet-600" /> Need Help or Have Questions?
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Our customer support team is available via email Monday through Saturday, 9:00 AM to 7:00 PM IST.
        </p>
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-gray-700 dark:text-gray-300">
          <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-violet-600" /> cinocart@gmail.com</span>
          <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-violet-600" /> Indore, MP, India</span>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicy = () => (
  <PolicyPage title="Privacy Policy">
    <p>
      At CinoCart (accessible from our website), one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by CinoCart and how we use it.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Information We Collect</h2>
    <p>
      When you place an order or register on CinoCart, we collect personal information including your full name, mobile number, delivery address (house number, street, city, state, and pin code), and email address to fulfill your orders and keep you updated.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. How We Use Your Information</h2>
    <p>
      We use the collected information to:
    </p>
    <ul className="list-disc pl-5 space-y-1">
      <li>Process, fulfill, and deliver your orders accurately to your doorstep.</li>
      <li>Send SMS/WhatsApp notifications and tracking links regarding your order status.</li>
      <li>Provide dedicated customer support and address any inquiries or returns.</li>
      <li>Prevent fraudulent transactions and secure our platform.</li>
    </ul>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Payment Information Security</h2>
    <p>
      We do not store your debit/credit card numbers or UPI PINs on our servers. All online transactions are processed through encrypted, PCI-DSS compliant payment gateways such as Razorpay.
    </p>
  </PolicyPage>
);

export const TermsConditions = () => (
  <PolicyPage title="Terms & Conditions">
    <p>
      Welcome to CinoCart. By accessing or purchasing from our website, you agree to comply with and be bound by the following terms and conditions.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Use of the Site</h2>
    <p>
      You must be at least 18 years old or visiting under the supervision of a parent or guardian to purchase products from CinoCart. You agree to provide true, accurate, and complete information during checkout.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. Pricing and Availability</h2>
    <p>
      All prices displayed on CinoCart are in Indian Rupees (INR) and inclusive of applicable taxes. We reserve the right to correct any typographical pricing errors and cancel orders placed under incorrect prices.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Cash on Delivery (COD)</h2>
    <p>
      For COD orders, customers agree to pay the exact invoiced amount in cash or via digital UPI payment to the delivery executive upon package handover.
    </p>
  </PolicyPage>
);

export const ShippingPolicy = () => (
  <PolicyPage title="Shipping & Delivery Policy">
    <p>
      CinoCart delivers across all major postal codes across India through verified courier partners including Delhivery, Blue Dart, Shadowfax, and India Post.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Processing Time</h2>
    <p>
      All orders are verified and dispatched within 24 to 48 business hours of order placement.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. Delivery Timelines</h2>
    <ul className="list-disc pl-5 space-y-1">
      <li><strong>Metro Cities (Delhi, Mumbai, Bengaluru, etc.):</strong> 3 to 5 business days.</li>
      <li><strong>Tier-2 & Tier-3 Cities:</strong> 5 to 7 business days.</li>
      <li><strong>Rural / Remote PIN Codes:</strong> 7 to 9 business days.</li>
    </ul>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Shipping Charges</h2>
    <p>
      We offer <strong>Free Delivery</strong> on all orders with a cart value of ₹499 and above. For orders under ₹499, a nominal standard shipping fee of ₹49 is applied.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">4. Order Tracking</h2>
    <p>
      Once dispatched, an automated tracking number and courier tracking link will be provided in your account under "My Orders" and sent to your registered phone number.
    </p>
  </PolicyPage>
);

export const ReturnRefundPolicy = () => (
  <PolicyPage title="Cancellation, Return & Refund Policy">
    <p>
      Customer satisfaction is our highest priority. We provide a hassle-free 7-day return and replacement policy for all eligible products.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Order Cancellation</h2>
    <p>
      You can cancel your order anytime before it is dispatched directly from your "My Orders" page. Once dispatched, an order cannot be canceled, but you may refuse delivery at your door.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. 7-Day Return Eligibility</h2>
    <p>
      Returns or replacements can be initiated within 7 calendar days of delivery if:
    </p>
    <ul className="list-disc pl-5 space-y-1">
      <li>The product delivered is damaged, defective, or broken.</li>
      <li>The wrong size, color, or incorrect product was received.</li>
      <li>The product significantly differs from the website description.</li>
    </ul>
    <p className="text-xs text-gray-500 italic">
      Note: Items must be unused, unwashed, and returned with original tags and packaging intact.
    </p>
    <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Refund Process & Timelines</h2>
    <ul className="list-disc pl-5 space-y-1">
      <li><strong>Prepaid Orders (UPI / Cards):</strong> Refund is credited back to the original source account within 5 to 7 business days after the returned item passes quality check.</li>
      <li><strong>Cash on Delivery (COD):</strong> Refund is transferred directly to your bank account / UPI ID after you share your details via customer support.</li>
    </ul>
  </PolicyPage>
);

export const ContactUs = () => (
  <PolicyPage title="Contact & Support">
    <p>
      Have any questions about an order, return, or need product recommendations? We are here to help!
    </p>
      <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm space-y-2">
        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Mail className="w-4 h-4 text-violet-600" /> Email Support
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Email us anytime at: <br />
          <span className="font-semibold text-violet-600 text-sm">cinocart@gmail.com</span>
        </p>
        <p className="text-[11px] text-gray-400">We typically reply within 2 to 4 business hours.</p>
      </div>
    <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm space-y-2">
      <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
        <MapPin className="w-4 h-4 text-violet-600" /> Office & Operational Address
      </h3>
      <p className="text-xs text-gray-600 dark:text-gray-400">
        CinoCart India E-Commerce Operations Hub<br />
        AB Road, Vijay Nagar, Indore, Madhya Pradesh - 452010, India
      </p>
    </div>
  </PolicyPage>
);
