import axios from 'axios';

const formatIndianPhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
};

const sendWhatsAppText = async (toPhone, message) => {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  if (!token || !phoneId) {
    return { skipped: true, reason: 'WHATSAPP_TOKEN or WHATSAPP_PHONE_ID not configured' };
  }

  const to = formatIndianPhone(toPhone);
  if (!to || to.length < 10) {
    return { skipped: true, reason: 'Invalid customer phone number' };
  }

  try {
    const res = await axios.post(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );
    return { success: true, data: res.data };
  } catch (err) {
    console.error('[WhatsApp] Send failed:', err?.response?.data || err.message);
    return { success: false, error: err.message };
  }
};

export const sendOrderConfirmedWhatsApp = async (order) => {
  const phone = order?.shippingAddress?.phone;
  const name = order?.shippingAddress?.fullName || 'Customer';
  const orderId = order?.orderId || order?._id;
  const itemsText = (order?.orderItems || [])
    .map((i) => `${i.name} (x${i.qty})`)
    .join(', ');

  const msg = `Namaste ${name} ji! 🙏\n\nAapka CinoCart order *#${orderId}* confirm ho gaya hai! ✅\n\n📦 *Items:* ${itemsText}\n💰 *Total:* ₹${order?.totalPrice}\n\nJaldi hi aapka order ship kiya jayega. Thank you for shopping with CinoCart! 🛍️`;
  return sendWhatsAppText(phone, msg);
};

export const sendOrderDeliveredWhatsApp = async (order) => {
  const phone = order?.shippingAddress?.phone;
  const name = order?.shippingAddress?.fullName || 'Customer';
  const orderId = order?.orderId || order?._id;

  const msg = `Namaste ${name} ji! 🎉\n\nAapka CinoCart order *#${orderId}* deliver ho gaya hai! 📦✅\n\nUmeed hai aapko product pasand aaya hoga. Apna review zaroor share karein! Thank you for choosing CinoCart! 😊`;
  return sendWhatsAppText(phone, msg);
};
