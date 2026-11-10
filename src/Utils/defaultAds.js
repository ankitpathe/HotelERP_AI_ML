/**
 * Default Partner Showcase & Photo-Rich Commercial Ads for Moliaan ERP Dashboard
 * Stored in localStorage under 'moliaan_dashboard_ads' and synced with Settings.
 */
import { safeSetItem } from './safeStorage';

export const ADS_STORAGE_KEY = 'moliaan_dashboard_ads';
export const ADS_UPDATED_EVENT = 'moliaan:ads-updated';

// High-craft inline SVG data URL fallback (ensures naturalWidth > 0 under any network condition)
export const FALLBACK_AD_BANNER_SVG = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22500%22%20viewBox%3D%220%200%20800%20500%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230f172a%22%2F%3E%3Cstop%20offset%3D%2250%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22500%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22200%22%20r%3D%2280%22%20fill%3D%22%234338ca%22%20opacity%3D%220.25%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22240%22%20fill%3D%22%23ffffff%22%20font-size%3D%2228%22%20font-weight%3D%22800%22%20text-anchor%3D%22middle%22%20font-family%3D%22system-ui%2C%20sans-serif%22%3EMOLIAAN%20COMMERCIAL%20PARTNER%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22280%22%20fill%3D%22%2338bdf8%22%20font-size%3D%2218%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20font-family%3D%22system-ui%2C%20sans-serif%22%3EOfficial%20Hospitality%20Offer%20%E2%80%A2%20Verified%3C%2Ftext%3E%3C%2Fsvg%3E';

export const DEFAULT_DASHBOARD_ADS = [
  {
    id: 'ad-razorpay-soundbox',
    slot: 'hero',
    active: true,
    category: 'Fintech & POS',
    badge: '0% MDR OFFER',
    sponsor: 'Razorpay Hospitality',
    title: 'Zero-MDR Smart Soundbox & POS',
    subtitle: 'Instant audio payment alerts at reception & restaurant counters. Zero transaction fees on all RuPay & UPI settlements.',
    metric: 'Save ₹14,200/mo on Gateway MDR',
    roi: 'Zero upfront hardware cost + guaranteed instant settlements into your current account.',
    ctaText: 'Claim Offer →',
    code: 'RAZORPAY-ZERO-2026',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=800&q=80',
    accentColor: 'from-blue-600 via-indigo-600 to-indigo-800',
    targetRoute: '/payments',
    details: 'Deploy Razorpay POS Soundbox terminals across reception desks and F&B tables with instant audio confirmations in English, Hindi, and regional languages. Free 6-month trial with 0% MDR on all UPI and debit cards.'
  },
  {
    id: 'ad-mmt-growth',
    slot: 'hero',
    active: true,
    category: 'OTA & Bookings',
    badge: '+35% BOOKINGS',
    sponsor: 'MakeMyTrip & Goibibo',
    title: 'Direct OTA Weekend Visibility Boost',
    subtitle: 'Direct 2-way live rate parity push. Gain top 3 featured placement in city hotel search listings for weekend leisure guests.',
    metric: 'Save ₹18,500/mo on OTA Commissions',
    roi: '+35% higher weekend occupancy + automated rate push direct from Moliaan calendar.',
    ctaText: 'Boost Ranking →',
    code: 'MMT-GROWTH-VIP',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    accentColor: 'from-rose-600 via-red-600 to-amber-600',
    targetRoute: '/settings',
    details: 'Activate premium tier listing across MakeMyTrip, Goibibo, and redBus hotels. Seamless 2-way inventory synchronization prevents double bookings and drives premium direct corporate bookings.'
  },
  {
    id: 'ad-metro-linen',
    slot: 'hero',
    active: true,
    category: 'Supply Chain',
    badge: 'WHOLESALE PAR',
    sponsor: 'Metro Wholesale B2B',
    title: '300TC Egyptian Hotel Linen Supply',
    subtitle: 'Commercial bulk pricing on luxury bedsheets, duvet covers, towels & toiletries with guaranteed next-day doorstep delivery.',
    metric: 'Direct Wholesale — Next-Day Delivery',
    roi: '40% lower cost vs local retail distributors with automated par-level replenishment.',
    ctaText: 'Order Supplies →',
    code: 'METRO-LINEN-BULK',
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
    accentColor: 'from-emerald-600 via-teal-600 to-cyan-700',
    targetRoute: '/inventory',
    details: 'Procure commercial-grade 300TC sateen bedsheets, plush bath sheets, individual hotel toiletries, and F&B ingredients with institutional credit lines and automated monthly re-orders.'
  },
  {
    id: 'ad-whatsapp-concierge',
    slot: 'hero',
    active: true,
    category: 'Software Upgrade',
    badge: 'AI BOT READY',
    sponsor: 'Moliaan Cloud Concierge',
    title: 'WhatsApp Automated Check-In & E-Bill',
    subtitle: 'Deliver digital room keys, contactless QR registration & automated GST invoices directly to guest WhatsApp with 98% open rates.',
    metric: 'Reduce Front Desk Wait by 80%',
    roi: 'Zero paper stationery costs + automated Google Reviews collection on checkout.',
    ctaText: 'Activate Bot →',
    code: 'WHATSAPP-AI-HOTEL',
    imageUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    accentColor: 'from-emerald-700 via-green-600 to-teal-800',
    targetRoute: '/settings',
    details: 'Automate guest pre-arrival registration forms, share Wi-Fi credentials and restaurant menus via WhatsApp bot, and send one-click digital room bills upon checkout.'
  },
  {
    id: 'ad-voltas-amc',
    slot: 'secondary',
    active: true,
    category: 'Maintenance',
    badge: '24/7 RO & HVAC',
    sponsor: 'Voltas & Blue Star',
    title: 'Commercial HVAC & Kitchen RO AMC',
    subtitle: '24/7 Breakdown coverage for central chillers, heat pumps & kitchen RO plants with 90-minute technician dispatch.',
    metric: '₹999/mo/unit (90-min SLA)',
    roi: 'Prevent guest room AC breakdown penalties during peak summer heat.',
    ctaText: 'Explore Deal →',
    code: 'HVAC-HOTEL-AMC',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
    accentColor: 'from-slate-900 to-indigo-950',
    targetRoute: '/maintenance',
    details: 'Comprehensive Annual Maintenance Contract for all guest room split ACs, ducted chillers, commercial kitchen RO water purifiers, and cold storage units.'
  }
];

/**
 * Retrieve current dashboard ads from localStorage (safely seeds if missing or corrupted)
 */
export const getStoredDashboardAds = () => {
  try {
    const raw = localStorage.getItem(ADS_STORAGE_KEY);
    if (!raw) {
      safeSetItem(ADS_STORAGE_KEY, DEFAULT_DASHBOARD_ADS);
      return DEFAULT_DASHBOARD_ADS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    safeSetItem(ADS_STORAGE_KEY, DEFAULT_DASHBOARD_ADS);
    return DEFAULT_DASHBOARD_ADS;
  } catch (err) {
    console.warn('Error reading stored dashboard ads, falling back to default:', err);
    return DEFAULT_DASHBOARD_ADS;
  }
};

/**
 * Persist updated ads to localStorage and dispatch custom broadcast event
 */
export const saveStoredDashboardAds = (ads) => {
  if (!Array.isArray(ads)) return false;
  try {
    safeSetItem(ADS_STORAGE_KEY, ads);
    window.dispatchEvent(new CustomEvent(ADS_UPDATED_EVENT, { detail: ads }));
    return true;
  } catch (err) {
    console.error('Failed to save dashboard ads:', err);
    return false;
  }
};

/**
 * Compress an uploaded image file into a lightweight Base64 data URL (<150KB)
 */
export const compressImageFile = (file, maxWidth = 800, maxHeight = 500, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Selected file is not an image'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image data'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve(readerEvent.target.result); // Fallback to raw data url
        }

        // Draw image onto canvas with smooth rendering
        ctx.drawImage(img, 0, 0, width, height);

        // Export as JPEG with controlled quality
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };
      img.src = readerEvent.target.result;
    };
    reader.readAsDataURL(file);
  });
};
