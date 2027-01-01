# Nisha Swarn Kala Kendra — Showroom App (PWA)

Ek mobile-first, offline-ready, installable Jewellery Showroom Progressive Web App (PWA) — **Nisha Swarn Kala Kendra (`निशा स्वर्ण कला केंद्र`)** ke liye.

## Key Features
- **Royal Jewellery Showroom UI** — Royal Maroon, Champagne Gold & Ivory luxury theme (`Cormorant Garamond` + `Plus Jakarta Sans`).
- **Live Gold & Silver Rate Ticker** — 24K, 22K, 18K Gold aur 925 Silver rates (`Settings` / `Rate Update` se kabhi bhi edit karein — poori app mein saare product prices automatically recalculate ho jaate hain!).
- **Interactive Jewellery Catalogue** — Category filters (`Sabhi`, `Bridal`, `Necklace`, `Jhumka`, `Bangles`, `Mangalsutra`, `Rings`, `Payal`), search (Hinglish & English friendly), aur sorting (price / weight).
- **Product Detail Bottom Sheet** — Purity, net/gross weight, stone details, HUID info, **live price breakup (Metal + Making + 3% GST)**, wishlist toggle, Inquiry Bag, aur one-tap WhatsApp inquiry.
- **Smart Price Calculator** — Metal select, net weight, making charge % slider, stone charge, old gold exchange value aur instant GST bill breakup + WhatsApp estimate sharing.
- **Wishlist (`Pasandida`) & Inquiry Bag** — `localStorage` mein save rehta hai, ek click mein saare pasandida designs WhatsApp par share karein.
- **Installable Mobile App (PWA)** — Android & iPhone par Home Screen par app jaisa install ho sakta hai aur Service Worker (`sw.js`) se offline bhi khulta hai.

## Apni Dukaan ke Details Kaise Update Karein
App kholkar top-right **Settings (gear icon)** ya **"Rate Update"** button par tap karein aur update karein:
- Aaj ke **24K / 22K / 18K Gold** aur **925 Silver** rates (₹ per gram)
- **Phone Number** aur **WhatsApp Number** (with country code, e.g., `919876543210`)
- **Showroom Address** aur **Timings**

Default values badalne ke liye [data.js](data.js) edit kar sakte hain.

## Kaise Chalayein aur Phone Par Install Karein
PWA installation aur Service Worker ke liye app ko `http://localhost` ya `https://` par host karein:

1. **Free Online Hosting (Recommended for Phone Install):**
   Is folder (`nisha-swarn-kala-kendra`) ko seedha **Netlify Drop** (`https://app.netlify.com/drop`), **Cloudflare Pages**, ya **GitHub Pages** par upload kar dein.
2. **Phone par Install:**
   - **Android (Chrome):** Link kholkar header ke **Install** icon par ya `⋮` → **Add to Home screen / Install app** par tap karein.
   - **iPhone (Safari):** Link kholkar **Share** → **Add to Home Screen** par tap karein.
3. **Local Computer Preview:**
   Kisi bhi static server (jaise VS Code **Live Server**, `npx serve`, ya `python -m http.server 8080`) se `index.html` kholein.
