/**
 * Nisha Swarn Kala Kendra — Default Showroom Data & Rates
 * Note: Rates & Showroom contact details can be updated directly inside the app
 * (saved securely to localStorage on the device).
 */

window.NSK_DEFAULTS = {
  shop: {
    name: 'Nisha Swarn Kala Kendra',
    hindiName: 'निशा स्वर्ण कला केंद्र',
    owner: 'Pro. Jitendra Verma',
    ownerPhoto: './assets/owner.jpg',
    tagline: 'Parampara & Shuddhata ka Bharosa',
    phone: '+91 88741 80230',
    whatsapp: '918874180230',
    address: 'Sonari Gali, Bhingari Bazar, Bhatpar Rani Road, Deoria (U.P.)',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sonari+Gali+Bhingari+Bazar+Bhatpar+Rani+Road+Deoria+Uttar+Pradesh',
    mapEmbedUrl: 'https://maps.google.com/maps?q=Bhingari+Bazar+Bhatpar+Rani+Road+Deoria+Uttar+Pradesh&t=&z=15&ie=UTF8&iwloc=&output=embed',
    timings: 'Subah 10:30 – Raat 8:30 (Somwar se Ravivar)',
    email: 'contact@nishaswarn.example'
  },
  rates: {
    gold24: 8050,     // ₹ per gram (999 Fine Gold)
    gold22: 7380,     // ₹ per gram (916 Hallmarked)
    gold18: 6040,     // ₹ per gram (750 Gold)
    silver925: 98,    // ₹ per gram (925 Sterling Silver)
    gstPercent: 3,
    change22: 140,    // ₹ change per 10g
    changeSilver: 150,// ₹ change per 1kg
    updatedAt: '30 Dec 2026, 10:30 AM'
  },
  categories: [
    { id: 'all', label: 'Sabhi' },
    { id: 'bridal', label: 'Bridal' },
    { id: 'necklace', label: 'Necklace' },
    { id: 'bangles', label: 'Bangles' },
    { id: 'mangalsutra', label: 'Mangalsutra' },
    { id: 'rings', label: 'Rings' },
    { id: 'payal', label: 'Payal' }
  ],
  products: [
    {
      id: 'nsk-101',
      code: 'NSK-101',
      name: 'Rajwada Bridal Rani Haar',
      hindiSub: 'Traditional 22K Gold Choker & Haar Set',
      category: 'necklace',
      tags: ['bridal', 'necklace', 'haar', 'choker', 'ruby', 'shaadi', 'gold', '22k'],
      metal: 'gold22',
      purityLabel: '22K 916',
      netWeight: 38.4,
      grossWeight: 40.2,
      makingPercent: 12,
      stoneCharge: 4500,
      stoneDetail: 'Natural Kemp Ruby accents & gold drops',
      image: './assets/necklace.jpg',
      featured: true,
      badge: 'Bestseller',
      stockStatus: 'Ready in Showroom',
      huid: 'HUID Certified',
      description: 'Shaadi aur khaas maukon ke liye banaya gaya classic Rajwada karigari wala 22K hallmarked bridal haar set. Halka polish aur royal finish ke saath.'
    },
    {
      id: 'nsk-102',
      code: 'NSK-102',
      name: 'Maharani Necklace & Jhumka Set',
      hindiSub: '22K Bridal Complete Set with Earrings',
      category: 'bridal',
      tags: ['bridal', 'necklace', 'jhumka', 'earrings', 'set', 'shaadi', 'festive', 'gold', '22k'],
      metal: 'gold22',
      purityLabel: '22K 916',
      netWeight: 54.6,
      grossWeight: 57.2,
      makingPercent: 11.5,
      stoneCharge: 6200,
      stoneDetail: 'Matching bridal jhumkas & antique kemp accents',
      image: './assets/hero-banner.jpg',
      featured: true,
      badge: 'Bridal Pick',
      stockStatus: 'Ready in Showroom',
      huid: 'HUID Certified',
      description: 'Dulhan ke poore shringar ke liye 22K hallmarked gold bridal necklace aur matching jhumka earrings ka shahi set — fine hand-carved finish.'
    },
    {
      id: 'nsk-103',
      code: 'NSK-103',
      name: 'Kala Antique Bridal Kadas',
      hindiSub: 'Pair of Carved 22K Filigree Bangles',
      category: 'bangles',
      tags: ['bangles', 'kadas', 'chudi', 'antique', 'bridal', 'gold', '22k'],
      metal: 'gold22',
      purityLabel: '22K 916',
      netWeight: 32.0,
      grossWeight: 33.1,
      makingPercent: 11,
      stoneCharge: 1800,
      stoneDetail: 'Subtle antique Kundan floral border',
      image: './assets/bangles.jpg',
      featured: true,
      badge: 'Trending',
      stockStatus: 'Ready (Size 2.4 & 2.6)',
      huid: 'HUID Certified',
      description: 'Floral filigree karigari aur screw-lock fitting wale 22K antique gold kadas (jodi). Rozana ya shaadi ke functions dono mein shandar look.'
    },
    {
      id: 'nsk-104',
      code: 'NSK-104',
      name: 'Suhag Diamond Mangalsutra',
      hindiSub: '18K Delicate Black Bead Floral Pendant',
      category: 'mangalsutra',
      tags: ['mangalsutra', 'suhag', 'diamond', 'pendant', 'daily', 'gold', '18k'],
      metal: 'gold18',
      purityLabel: '18K 750',
      netWeight: 8.8,
      grossWeight: 10.1,
      makingPercent: 13,
      stoneCharge: 12500,
      stoneDetail: '0.28 ct natural EF-VVS diamond floral motif',
      image: './assets/mangalsutra.jpg',
      featured: true,
      badge: 'Daily Wear',
      stockStatus: 'Ready in Showroom',
      huid: 'HUID + IGI Certified',
      description: 'Modern working women aur daily wear ke liye lightweight, comfortable aur sparkling diamond pendant mangalsutra.'
    },
    {
      id: 'nsk-105',
      code: 'NSK-105',
      name: 'Nakshatra Solitaire Gold Ring',
      hindiSub: '18K Halo Engagement Ring',
      category: 'rings',
      tags: ['ring', 'anguthi', 'solitaire', 'diamond', 'engagement', '18k', 'gift'],
      metal: 'gold18',
      purityLabel: '18K 750',
      netWeight: 4.5,
      grossWeight: 4.9,
      makingPercent: 12,
      stoneCharge: 24000,
      stoneDetail: '0.42 ct centre solitaire with micro halo',
      image: './assets/ring.jpg',
      featured: true,
      badge: 'Engagement',
      stockStatus: 'Custom Size in 5 Days',
      huid: 'HUID + IGI Certified',
      description: 'Engagement aur anniversary gift ke liye timeless halo solitaire anguthi, fine engraved 18K gold band ke saath.'
    },
    {
      id: 'nsk-106',
      code: 'NSK-106',
      name: 'Ghungroo Bridal Silver Payal',
      hindiSub: '925 Sterling Silver Floral Anklets (Pair)',
      category: 'payal',
      tags: ['payal', 'anklet', 'silver', 'chandi', 'ghungroo', 'bridal', '925'],
      metal: 'silver925',
      purityLabel: '925 Silver',
      netWeight: 68.0,
      grossWeight: 68.0,
      makingPercent: 18,
      stoneCharge: 0,
      stoneDetail: 'Pure silver floral links & soft ghungroo',
      image: './assets/payal.jpg',
      featured: true,
      badge: 'Pure 925',
      stockStatus: 'Ready in Showroom',
      huid: '925 Stamped',
      description: 'Meethi ghungroo aawaz aur mazboot floral chainwork wali shuddh 925 sterling silver bridal payal ki jodi.'
    }
  ]
};
