import nodemailer from 'nodemailer';

/**
 * Create reusable Nodemailer transporter using Gmail SMTP
 */
const getTransporter = () => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    return null;
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    connectionTimeout: 10000,
    auth: {
      user: emailUser,
      pass: emailPass
    }
  });
};

/**
 * Format currency in Indian Rupees
 */
const formatINR = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

/**
 * Send an Order Confirmation Email to the customer
 */
export const sendOrderConfirmationEmail = async (order, recipientEmail) => {
  try {
    const transporter = getTransporter();

    if (!transporter) {
      console.log('ℹ️ [EmailService]: EMAIL_USER or EMAIL_PASS not configured in .env. Skipping email dispatch.');
      return false;
    }

    const customerEmail = recipientEmail || order?.shippingAddress?.email || (order?.user?.email);

    if (!customerEmail) {
      console.warn('⚠️ [EmailService]: No recipient email found for order', order?.orderId);
      return false;
    }

    const itemsRows = (order.orderItems || []).map((item) => `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 12px 8px; vertical-align: middle;">
          <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${item.name}" style="width: 56px; height: 56px; object-fit: cover; border-radius: 8px; border: 1px solid #e2e8f0;" />
        </td>
        <td style="padding: 12px 8px; vertical-align: middle;">
          <div style="font-weight: 600; font-size: 14px; color: #0f172a;">${item.name}</div>
          <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Size: ${item.size || 'Free Size'} | Color: ${item.color || 'Standard'} | Qty: ${item.qty}</div>
        </td>
        <td style="padding: 12px 8px; text-align: right; vertical-align: middle; font-weight: 600; color: #0f172a; font-size: 14px;">
          ${formatINR(item.price * item.qty)}
        </td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Order Confirmation - CinoCart</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <div style="max-width: 600px; margin: 24px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #e11d48 0%, #be123c 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">CinoCart</h1>
            <p style="margin: 8px 0 0; font-size: 15px; opacity: 0.95;">Thank you! Your order is confirmed 🎉</p>
          </div>

          <!-- Order Summary Badge -->
          <div style="padding: 24px 24px 16px;">
            <div style="background-color: #fff1f2; border: 1px solid #ffe4e6; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="font-size: 13px; color: #9f1239;"><strong>Order ID:</strong> #${order.orderId || order._id}</td>
                  <td style="font-size: 13px; color: #9f1239; text-align: right;"><strong>Payment:</strong> ${order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Prepaid Online'}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #9f1239; padding-top: 6px;"><strong>Status:</strong> ${order.orderStatus || 'Confirmed'}</td>
                  <td style="font-size: 13px; color: #9f1239; padding-top: 6px; text-align: right;"><strong>Estimated Delivery:</strong> 3-7 Business Days</td>
                </tr>
              </table>
            </div>

            <!-- Items Table -->
            <h3 style="margin: 0 0 12px; font-size: 16px; color: #0f172a; font-weight: 700;">Order Details</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <thead>
                <tr style="border-bottom: 2px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: left; text-transform: uppercase;">
                  <th style="padding: 8px;">Item</th>
                  <th style="padding: 8px;">Description</th>
                  <th style="padding: 8px; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRows}
              </tbody>
            </table>

            <!-- Pricing Calculation -->
            <div style="background-color: #f8fafc; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #475569;">
                <tr>
                  <td style="padding: 4px 0;">Items Subtotal</td>
                  <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #0f172a;">${formatINR(order.itemsPrice)}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0;">Shipping Fee</td>
                  <td style="padding: 4px 0; text-align: right; font-weight: 600; color: ${order.shippingPrice === 0 ? '#10b981' : '#0f172a'};">
                    ${order.shippingPrice === 0 ? 'FREE' : formatINR(order.shippingPrice)}
                  </td>
                </tr>
                ${order.coinsUsed > 0 ? `
                <tr>
                  <td style="padding: 4px 0; color: #d97706; font-weight: 600;">🪙 CC Coins Redeemed</td>
                  <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #d97706;">-${formatINR(order.coinsUsed)}</td>
                </tr>
                ` : ''}
                <tr style="border-top: 1px solid #e2e8f0; font-size: 15px; color: #0f172a;">
                  <td style="padding: 10px 0 0; font-weight: 700;">Total Amount</td>
                  <td style="padding: 10px 0 0; text-align: right; font-weight: 800; color: #e11d48;">${formatINR(order.totalPrice)}</td>
                </tr>
                ${order.coinsEarned > 0 ? `
                <tr>
                  <td colspan="2" style="padding: 8px 0 0; font-size: 12px; color: #059669; font-weight: 600; text-align: center;">
                    🎉 You earned +${order.coinsEarned} CC Coins on this purchase!
                  </td>
                </tr>
                ` : ''}
              </table>
            </div>

            <!-- Delivery Address -->
            <h3 style="margin: 0 0 8px; font-size: 15px; color: #0f172a; font-weight: 700;">Delivery Address</h3>
            <div style="font-size: 13px; color: #475569; line-height: 1.6; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; margin-bottom: 24px;">
              <strong>${order.shippingAddress?.name || 'Valued Customer'}</strong><br />
              ${order.shippingAddress?.houseNumber || ''} ${order.shippingAddress?.street || ''}<br />
              ${order.shippingAddress?.landmark ? `Landmark: ${order.shippingAddress.landmark}<br />` : ''}
              ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} - ${order.shippingAddress?.pinCode || ''}<br />
              📞 Mobile: ${order.shippingAddress?.phone || ''}
            </div>

            <!-- Customer Care Note -->
            <div style="text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 12px; color: #94a3b8;">
              <p style="margin: 0 0 6px;">Questions about your order? Contact us anytime at <a href="mailto:cinocart@gmail.com" style="color: #e11d48; text-decoration: none; font-weight: 600;">cinocart@gmail.com</a></p>
              <p style="margin: 0;">© ${new Date().getFullYear()} CinoCart India. All rights reserved.</p>
            </div>

          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"CinoCart India" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `Order Confirmed: #${order.orderId || order._id} - CinoCart`,
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ [EmailService]: Confirmation email sent to ${customerEmail}. Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`⚠️ [EmailService Error]: Failed to send confirmation email:`, error.message);
    return false; // Fail safely without disrupting the customer's order placement
  }
};

export const sendPasswordResetOtpEmail = async (toEmail, otp) => {
  try {
    if (!toEmail) return { ok: false, reason: 'Recipient email is missing' };

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #0891b2; margin-top: 0;">CinoCart Password Reset</h2>
        <p style="color: #374151; font-size: 14px;">Use the 6-digit OTP below to reset your password. It expires in 15 minutes.</p>
        <div style="background: #ecfeff; color: #0e7490; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px; border-radius: 8px; margin: 20px 0;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 12px;">If you did not request this, please ignore this email.</p>
      </div>
    `;

    // 1. Prefer Brevo HTTPS API when BREVO_API_KEY is configured (works on Render free tier for any recipient)
    if (process.env.BREVO_API_KEY) {
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: 'CinoCart India', email: process.env.BREVO_SENDER_EMAIL || 'yashgour101@gmail.com' },
          to: [{ email: toEmail }],
          subject: `Your CinoCart Password Reset OTP: ${otp}`,
          htmlContent: html
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        return { ok: false, reason: data?.message || 'Brevo API error' };
      }
      return { ok: true };
    }

    // 2. Fallback to Resend HTTPS API when RESEND_API_KEY is configured
    if (process.env.RESEND_API_KEY) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'CinoCart <onboarding@resend.dev>',
          to: [toEmail],
          subject: `Your CinoCart Password Reset OTP: ${otp}`,
          html
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        return { ok: false, reason: data?.message || 'Resend API error' };
      }
      return { ok: true };
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return { ok: false, reason: 'RESEND_API_KEY or EMAIL_USER/EMAIL_PASS is not configured on backend' };
    }
    const transporter = getTransporter();
    if (!transporter) return { ok: false, reason: 'Email transporter could not be initialized' };
    await transporter.sendMail({
      from: `"CinoCart India" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Your CinoCart Password Reset OTP: ${otp}`,
      html
    });
    return { ok: true };
  } catch (error) {
    console.error('[EmailService Error]: Failed to send OTP email:', error.message);
    return { ok: false, reason: error.message };
  }
};

export const sendOrderStatusEmail = async (order, recipientEmail, status) => {
  try {
    if (!recipientEmail) return false;

    const statusMessages = {
      'Confirmed': `Great news! Your order #${order.orderId || order._id} has been confirmed and is being prepared for dispatch.`,
      'Shipped': `Your order #${order.orderId || order._id} has been shipped${order.trackingNumber ? ` (Courier: ${order.courierPartner || 'Delhivery'}, Tracking: ${order.trackingNumber})` : ''}.`,
      'Out for Delivery': `Your order #${order.orderId || order._id} is out for delivery today! Please keep your phone handy.`,
      'Delivered': `Your order #${order.orderId || order._id} has been delivered! Thank you for shopping with CinoCart.`,
      'Return Approved': 'Your return request has been approved! Pickup will be completed within 1–2 business days.',
      'Return Rejected': 'Your return request could not be approved. Please contact support for details.',
      'Pickup Scheduled': 'Your return pickup has been scheduled and will be completed within 1–2 business days.',
      'Refund Initiated': `Your refund of ${formatINR(order.totalPrice)} has been initiated and will reflect in your account shortly.`,
      'Returned': `Your return is completed and your refund of ${formatINR(order.totalPrice)} has been processed.`
    };

    const message = statusMessages[status] || `Your order #${order.orderId || order._id} status is now: ${status}.`;
    const subject = status === 'Refund Initiated' || status === 'Returned'
      ? `Refund Update: #${order.orderId || order._id} - CinoCart`
      : `Order Update (${status}): #${order.orderId || order._id} - CinoCart`;

    const itemsHtml = (order.orderItems || []).map((item) => `
      <tr>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e5e7eb; width: 64px;">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width: 56px; height: 56px; object-fit: cover; border-radius: 8px; border: 1px solid #e5e7eb;" />` : ''}
        </td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e5e7eb;">
          <div style="font-weight: bold; color: #111827; font-size: 13px;">${item.name}</div>
          <div style="color: #6b7280; font-size: 11px;">Size: ${item.size || 'Free Size'} &bull; Qty: ${item.qty}</div>
        </td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: bold; color: #111827; font-size: 13px;">
          ${formatINR(item.price * item.qty)}
        </td>
      </tr>
    `).join('');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
        <h2 style="color: #0891b2; margin-top: 0;">CinoCart Order Update</h2>
        <p style="color: #374151; font-size: 14px;">Hi ${order.shippingAddress?.name || 'Customer'},</p>
        <p style="color: #374151; font-size: 14px;">${message}</p>
        <div style="background: #ecfeff; color: #0e7490; font-size: 14px; font-weight: bold; padding: 12px 16px; border-radius: 8px; margin: 16px 0;">
          Order ID: #${order.orderId || order._id} &bull; Status: ${status}
        </div>
        ${itemsHtml ? `
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tbody>${itemsHtml}</tbody>
          </table>
        ` : ''}
        <div style="font-size: 13px; color: #374151; background: #f9fafb; padding: 12px 16px; border-radius: 8px; margin-top: 12px;">
          <strong>Total (${order.paymentMethod || 'COD'}):</strong> ${formatINR(order.totalPrice)}<br/>
          <strong>Delivery Address:</strong> ${order.shippingAddress?.houseNumber || ''}, ${order.shippingAddress?.street || ''}, ${order.shippingAddress?.city || ''} - ${order.shippingAddress?.pinCode || ''}
        </div>
        <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">Need help? Reply to this email or contact cinocart@gmail.com.</p>
      </div>
    `;

    if (process.env.BREVO_API_KEY) {
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: 'CinoCart India', email: process.env.BREVO_SENDER_EMAIL || 'yashgour101@gmail.com' },
          to: [{ email: recipientEmail }],
          subject,
          htmlContent: html
        })
      });
      return resp.ok;
    }

    const transporter = getTransporter();
    if (!transporter) return false;
    await transporter.sendMail({
      from: `"CinoCart India" <${process.env.EMAIL_USER}>`,
      to: recipientEmail,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('[EmailService Error]: Failed to send status email:', error.message);
    return false;
  }
};

export const sendWelcomeEmail = async (userName, toEmail) => {
  try {
    if (!toEmail) return false;

    const subject = 'Welcome to CinoCart India! ⚛️';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
        <h2 style="color: #0891b2; margin-top: 0;">Welcome to CinoCart, ${userName || 'Shopper'}! 🎉</h2>
        <p style="color: #374151; font-size: 14px; line-height: 1.6;">
          Thank you for creating an account with <strong>CinoCart India</strong>! You can now browse trending products, earn <strong>CC Coins</strong> on every order, and track deliveries in real time.
        </p>
        <div style="background: #ecfeff; color: #0e7490; font-size: 13px; font-weight: bold; padding: 12px 16px; border-radius: 8px; margin: 16px 0;">
          🎟️ Welcome Offer: Use code <span style="font-family: monospace; background: #ffffff; padding: 2px 6px; border-radius: 4px;">FIRST100</span> for ₹100 OFF on your first order (min ₹299)!
        </div>
        <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">Need help? Email us anytime at cinocart@gmail.com.</p>
      </div>
    `;

    if (process.env.BREVO_API_KEY) {
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: 'CinoCart India', email: process.env.BREVO_SENDER_EMAIL || 'yashgour101@gmail.com' },
          to: [{ email: toEmail }],
          subject,
          htmlContent: html
        })
      });
      return resp.ok;
    }

    const transporter = getTransporter();
    if (!transporter) return false;
    await transporter.sendMail({
      from: `"CinoCart India" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('[EmailService Error]: Failed to send welcome email:', error.message);
    return false;
  }
};
