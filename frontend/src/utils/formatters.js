// Format currency in Indian Rupees (INR)
export const formatINR = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// Format Date
export const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// Validate 10-digit Indian Mobile Number
export const isValidIndianPhone = (phone) => {
  const clean = (phone || '').replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(clean);
};

// Validate 6-digit Indian PIN Code
export const isValidPIN = (pin) => {
  const clean = (pin || '').trim();
  return /^[1-9][0-9]{5}$/.test(clean);
};

// Calculate Estimated Delivery Date (typically 3-5 days in India)
export const getEstimatedDeliveryDate = (daysToAdd = 4) => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};
