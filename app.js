/**
 * Nisha Swarn Kala Kendra — Installable Showroom PWA Logic
 * Pure vanilla JS, offline-ready, localStorage-persisted.
 */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    rates: 'nsk_rates_v1',
    shop: 'nsk_shop_v2',
    wishlist: 'nsk_wishlist_v1',
    bag: 'nsk_bag_v1',
    history: 'nsk_inquiries_v1'
  };

  const defaults = window.NSK_DEFAULTS;
  const products = defaults.products;
  const categories = defaults.categories;

  const state = {
    activeView: 'home',
    activeCategory: 'all',
    searchQuery: '',
    sortBy: 'featured',
    rates: loadJSON(STORAGE_KEYS.rates, { ...defaults.rates }),
    shop: loadJSON(STORAGE_KEYS.shop, { ...defaults.shop }),
    wishlist: loadJSON(STORAGE_KEYS.wishlist, []),
    bag: loadJSON(STORAGE_KEYS.bag, []),
    history: loadJSON(STORAGE_KEYS.history, []),
    calcMetal: 'gold22',
    activeProductId: null,
    deferredInstallPrompt: null
  };

  // ---------- Helpers ----------
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatINR(num) {
    const rounded = Math.round(Number(num) || 0);
    return '₹' + rounded.toLocaleString('en-IN');
  }

  function escapeHTML(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function getMetalLabel(metal) {
    const map = {
      gold24: '24K Gold (999)',
      gold22: '22K Gold (916)',
      gold18: '18K Gold (750)',
      silver925: '925 Silver'
    };
    return map[metal] || metal;
  }

  function calculatePrice({ metal, netWeight, makingPercent, stoneCharge = 0, exchangeValue = 0 }) {
    const rate = Number(state.rates[metal]) || 0;
    const gstPercent = Number(state.rates.gstPercent) || 3;
    const metalValue = rate * netWeight;
    const makingValue = metalValue * (makingPercent / 100);
    const subTotal = metalValue + makingValue + stoneCharge;
    const gstValue = subTotal * (gstPercent / 100);
    const grossTotal = subTotal + gstValue;
    const netPayable = Math.max(0, grossTotal - exchangeValue);
    return {
      rate,
      metalValue,
      makingValue,
      stoneCharge,
      subTotal,
      gstPercent,
      gstValue,
      grossTotal,
      exchangeValue,
      netPayable
    };
  }

  function getProductPrice(product) {
    return calculatePrice({
      metal: product.metal,
      netWeight: product.netWeight,
      makingPercent: product.makingPercent,
      stoneCharge: product.stoneCharge || 0
    });
  }

  function openWhatsApp(message) {
    const num = String(state.shop.whatsapp || '').replace(/\D/g, '');
    const url = `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function nowLabel() {
    return new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // ---------- Navigation ----------
  function navigateTo(view) {
    state.activeView = view;
    document.querySelectorAll('.view').forEach((sec) => {
      sec.classList.toggle('is-active', sec.id === `view-${view}`);
    });
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const isNavBtn = btn.classList.contains('bottom-nav-item') || btn.classList.contains('desktop-nav-link');
      if (isNavBtn) {
        btn.classList.toggle('is-active', btn.dataset.nav === view);
      }
    });
    if (view === 'designs') renderCatalog();
    if (view === 'wishlist') renderWishlist();
    if (view === 'inquiry') renderInquiry();
    if (view === 'calculator') renderCalculator();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Renderers ----------
  function renderHeaderAndShop() {
    const r22 = Number(state.rates.gold22) || 0;
    const owner = state.shop.owner || defaults.shop.owner;
    const mapUrl = state.shop.mapUrl || defaults.shop.mapUrl;
    const telClean = String(state.shop.phone || '').replace(/\s+/g, '');

    document.getElementById('header-22k-rate').textContent = `${formatINR(r22)}/g`;
    document.getElementById('rate-updated-at').textContent = state.rates.updatedAt || 'Today';

    document.getElementById('shop-card-name').textContent = state.shop.name;
    document.getElementById('shop-card-hindi').textContent = state.shop.hindiName || 'निशा स्वर्ण कला केंद्र';
    document.getElementById('shop-card-owner').textContent = owner;
    document.getElementById('shop-card-address').textContent = state.shop.address;
    document.getElementById('shop-card-timings').textContent = state.shop.timings;

    document.getElementById('home-owner-name').textContent = owner;
    document.getElementById('home-shop-address').textContent = state.shop.address;
    const homePhone = document.getElementById('home-shop-phone');
    homePhone.textContent = `Mob: ${state.shop.phone}`;
    homePhone.href = `tel:${telClean}`;
    document.getElementById('home-call-btn').href = `tel:${telClean}`;
    document.getElementById('home-map-btn').href = mapUrl;
    document.getElementById('shop-map-btn').href = mapUrl;

    document.getElementById('footer-owner').textContent = owner;
    document.getElementById('footer-phone').textContent = state.shop.phone;
    document.getElementById('footer-address').textContent = state.shop.address;
    document.getElementById('footer-tagline').textContent = state.shop.tagline || defaults.shop.tagline;

    const phoneEl = document.getElementById('shop-card-phone');
    phoneEl.textContent = state.shop.phone;
    phoneEl.href = `tel:${telClean}`;
    document.getElementById('shop-call-btn').href = `tel:${telClean}`;

    updateBadges();
  }

  function updateBadges() {
    const wCount = state.wishlist.length;
    const bCount = state.bag.length;

    ['mob-wish-count', 'desk-wish-count'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = wCount;
        el.hidden = wCount === 0;
      }
    });
    ['mob-bag-count', 'desk-bag-count'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = bCount;
        el.hidden = bCount === 0;
      }
    });
  }

  function renderRates() {
    const r = state.rates;
    const cards = [
      {
        label: '22K Gold (916)',
        price: formatINR(r.gold22 * 10),
        unit: '/ 10g',
        sub: `${formatINR(r.gold22)} / gram`,
        trend: r.change22 >= 0 ? `↑ ${formatINR(r.change22)}` : `↓ ${formatINR(Math.abs(r.change22))}`,
        highlight: true
      },
      {
        label: '24K Gold (999)',
        price: formatINR(r.gold24 * 10),
        unit: '/ 10g',
        sub: `${formatINR(r.gold24)} / gram`,
        trend: 'Pure 999',
        highlight: false
      },
      {
        label: '18K Gold (750)',
        price: formatINR(r.gold18 * 10),
        unit: '/ 10g',
        sub: `${formatINR(r.gold18)} / gram`,
        trend: 'Diamond Base',
        highlight: false
      },
      {
        label: 'Silver (925)',
        price: formatINR(r.silver925 * 1000),
        unit: '/ kg',
        sub: `${formatINR(r.silver925)} / gram`,
        trend: r.changeSilver >= 0 ? `↑ ${formatINR(r.changeSilver)}` : `↓ ${formatINR(Math.abs(r.changeSilver))}`,
        highlight: false
      }
    ];

    document.getElementById('rates-grid').innerHTML = cards
      .map(
        (c) => `
      <div class="rate-card ${c.highlight ? 'is-highlight' : ''}">
        <div class="rate-card-label">
          <span>${c.label}</span>
          <span class="rate-trend">${c.trend}</span>
        </div>
        <div class="rate-card-price">${c.price} <small style="font-size:0.7rem;font-weight:500;opacity:0.8">${c.unit}</small></div>
        <div class="rate-card-meta">${c.sub}</div>
      </div>`
      )
      .join('');
  }

  function renderCategories(targetId, activeId, onClickPrefix) {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="cat-pill ${cat.id === activeId ? 'is-active' : ''}" data-cat-target="${onClickPrefix}" data-cat="${cat.id}">
        ${escapeHTML(cat.label)}
      </button>`
      )
      .join('');
  }

  function createProductCardHTML(p) {
    const pricing = getProductPrice(p);
    const saved = state.wishlist.includes(p.id);
    const inBag = state.bag.includes(p.id);

    return `
      <article class="product-card">
        <div class="pc-media" data-open-product="${p.id}">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" />
          <span class="purity-badge">${escapeHTML(p.purityLabel)}</span>
          ${p.badge ? `<span class="pc-tag-badge">${escapeHTML(p.badge)}</span>` : ''}
          <button type="button" class="wish-fab ${saved ? 'is-saved' : ''}" data-toggle-wish="${p.id}" aria-label="${saved ? 'Remove from wishlist' : 'Add to wishlist'}">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
        </div>
        <div class="pc-body">
          <div class="pc-code-weight">
            <span>${escapeHTML(p.code)}</span>
            <span>${p.netWeight.toFixed(1)}g net</span>
          </div>
          <h3 class="pc-title" data-open-product="${p.id}">${escapeHTML(p.name)}</h3>
          <p class="pc-sub">${escapeHTML(p.hindiSub)}</p>
          <div class="pc-footer">
            <div>
              <span class="pc-price-label">Approx (incl. GST)</span>
              <span class="pc-price">${formatINR(pricing.grossTotal)}</span>
            </div>
            <button type="button" class="pc-add-btn ${inBag ? 'is-in-bag' : ''}" data-toggle-bag="${p.id}" title="${inBag ? 'Inquiry Bag mein hai' : 'Inquiry Bag mein Add'}" aria-label="Toggle inquiry bag">
              ${
                inBag
                  ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>'
                  : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14"/><path d="M5 12h14"/></svg>'
              }
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderHome() {
    renderRates();
    renderCategories('home-categories', 'all', 'home');
    const featured = products.filter((p) => p.featured).slice(0, 6);
    document.getElementById('home-featured-grid').innerHTML = featured.map(createProductCardHTML).join('');
  }

  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const catMatch =
        state.activeCategory === 'all' ||
        p.category === state.activeCategory ||
        (state.activeCategory === 'bridal' && p.tags.includes('bridal'));
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [p.name, p.hindiSub, p.code, p.purityLabel, p.category, ...p.tags].join(' ').toLowerCase();
      return haystack.includes(q);
    });

    if (state.sortBy === 'price-asc') {
      list = list.slice().sort((a, b) => getProductPrice(a).grossTotal - getProductPrice(b).grossTotal);
    } else if (state.sortBy === 'price-desc') {
      list = list.slice().sort((a, b) => getProductPrice(b).grossTotal - getProductPrice(a).grossTotal);
    } else if (state.sortBy === 'weight-asc') {
      list = list.slice().sort((a, b) => a.netWeight - b.netWeight);
    } else if (state.sortBy === 'weight-desc') {
      list = list.slice().sort((a, b) => b.netWeight - a.netWeight);
    }
    return list;
  }

  function renderCatalog() {
    renderCategories('catalog-categories', state.activeCategory, 'catalog');
    const list = getFilteredProducts();
    const grid = document.getElementById('catalog-grid');
    const empty = document.getElementById('catalog-empty');
    const countLabel = document.getElementById('catalog-count-label');

    countLabel.textContent = `${list.length} design${list.length === 1 ? '' : 's'} uplabdh hain`;
    if (list.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = list.map(createProductCardHTML).join('');
    }
  }

  function renderWishlist() {
    const list = products.filter((p) => state.wishlist.includes(p.id));
    const grid = document.getElementById('wishlist-grid');
    const empty = document.getElementById('wishlist-empty');
    const countLabel = document.getElementById('wishlist-count-label');
    const sendBtn = document.getElementById('wishlist-send-wa-btn');

    countLabel.textContent = `${list.length} saved design${list.length === 1 ? '' : 's'}`;
    sendBtn.hidden = list.length === 0;
    if (list.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = list.map(createProductCardHTML).join('');
    }
  }

  function renderCalculator() {
    const metal = state.calcMetal;
    const rate = Number(state.rates[metal]) || 0;
    const weight = Math.max(0, Number(document.getElementById('calc-weight').value) || 0);
    const makingPercent = Number(document.getElementById('calc-making').value) || 0;
    const stoneCharge = Math.max(0, Number(document.getElementById('calc-stone').value) || 0);
    const exchangeValue = Math.max(0, Number(document.getElementById('calc-exchange').value) || 0);

    document.getElementById('calc-unit-rate').textContent = `${formatINR(rate)} / gram`;
    document.getElementById('calc-making-label').textContent = `${makingPercent}%`;

    const calc = calculatePrice({ metal, netWeight: weight, makingPercent, stoneCharge, exchangeValue });
    document.getElementById('calc-total').textContent = formatINR(calc.netPayable);
    document.getElementById('calc-sub-meta').textContent = `${getMetalLabel(metal)} • ${weight.toFixed(1)}g • ${makingPercent}% Making`;

    const rows = [
      { label: `Metal Value (${weight.toFixed(1)}g × ${formatINR(rate)})`, val: formatINR(calc.metalValue) },
      { label: `Making Charges (${makingPercent}%)`, val: formatINR(calc.makingValue) }
    ];
    if (stoneCharge > 0) {
      rows.push({ label: 'Stone / Pearl Charges', val: formatINR(stoneCharge) });
    }
    rows.push({ label: `GST (${calc.gstPercent}%)`, val: formatINR(calc.gstValue) });
    if (exchangeValue > 0) {
      rows.push({ label: 'Gross Total', val: formatINR(calc.grossTotal) });
      rows.push({ label: 'Old Gold Exchange (−)', val: `− ${formatINR(exchangeValue)}`, deduct: true });
    }
    rows.push({ label: 'Net Estimated Payable', val: formatINR(calc.netPayable), total: true });

    document.getElementById('calc-breakup').innerHTML = rows
      .map(
        (row) => `
      <div class="breakup-row ${row.deduct ? 'is-deduct' : ''} ${row.total ? 'is-total' : ''}">
        <span>${row.label}</span>
        <strong>${row.val}</strong>
      </div>`
      )
      .join('');
  }

  function renderInquiry() {
    const list = products.filter((p) => state.bag.includes(p.id));
    const bagEl = document.getElementById('bag-list');
    const bagEmpty = document.getElementById('bag-empty');
    const clearBtn = document.getElementById('clear-bag-btn');

    clearBtn.hidden = list.length === 0;
    if (list.length === 0) {
      bagEl.innerHTML = '';
      bagEmpty.hidden = false;
    } else {
      bagEmpty.hidden = true;
      bagEl.innerHTML = list
        .map((p) => {
          const price = getProductPrice(p).grossTotal;
          return `
            <div class="bag-item">
              <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
              <div class="bag-item-info">
                <div class="bag-item-title">${escapeHTML(p.name)}</div>
                <div class="bag-item-meta">${escapeHTML(p.code)} • ${escapeHTML(p.purityLabel)} • ${p.netWeight.toFixed(1)}g • ${formatINR(price)}</div>
              </div>
              <button type="button" class="bag-remove-btn" data-toggle-bag="${p.id}" aria-label="Remove item">×</button>
            </div>
          `;
        })
        .join('');
    }

    const histBox = document.getElementById('history-box');
    const histList = document.getElementById('history-list');
    if (state.history.length > 0) {
      histBox.hidden = false;
      histList.innerHTML = state.history
        .slice(0, 4)
        .map(
          (h) => `
        <div class="history-item">
          <div>
            <strong>${escapeHTML(h.name)}</strong> — ${escapeHTML(h.type)}
            <div style="color:var(--ink-muted);font-size:0.72rem">${h.itemsCount} item(s) • ${escapeHTML(h.at)}</div>
          </div>
          <span style="color:var(--success);font-weight:700;font-size:0.72rem">Saved</span>
        </div>`
        )
        .join('');
    } else {
      histBox.hidden = true;
    }
  }

  // ---------- Modals ----------
  function openProductModal(id) {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    state.activeProductId = id;
    const calc = getProductPrice(p);
    const saved = state.wishlist.includes(id);
    const inBag = state.bag.includes(id);

    document.getElementById('pm-image').src = p.image;
    document.getElementById('pm-image').alt = p.name;
    document.getElementById('pm-purity').textContent = p.purityLabel;
    document.getElementById('pm-code').textContent = p.code;
    document.getElementById('pm-stock').textContent = p.stockStatus;
    document.getElementById('pm-title').textContent = p.name;
    document.getElementById('pm-sub').textContent = p.hindiSub;
    document.getElementById('pm-desc').textContent = p.description;
    document.getElementById('pm-total').textContent = formatINR(calc.grossTotal);

    document.getElementById('pm-specs').innerHTML = `
      <div class="spec-box"><span>Net Weight</span><strong>${p.netWeight.toFixed(1)} g</strong></div>
      <div class="spec-box"><span>Gross Weight</span><strong>${p.grossWeight.toFixed(1)} g</strong></div>
      <div class="spec-box"><span>Making Charge</span><strong>${p.makingPercent}%</strong></div>
      <div class="spec-box"><span>Hallmark</span><strong>${escapeHTML(p.huid)}</strong></div>
      <div class="spec-box" style="grid-column:span 2"><span>Stone / Work</span><strong>${escapeHTML(p.stoneDetail)}</strong></div>
    `;

    document.getElementById('pm-breakup').innerHTML = `
      <span>Metal Value (${p.netWeight.toFixed(1)}g × ${formatINR(calc.rate)})</span><strong>${formatINR(calc.metalValue)}</strong>
      <span>Making Charges (${p.makingPercent}%)</span><strong>${formatINR(calc.makingValue)}</strong>
      ${p.stoneCharge ? `<span>Stone / Pearl Charge</span><strong>${formatINR(p.stoneCharge)}</strong>` : ''}
      <span>GST (${calc.gstPercent}%)</span><strong>${formatINR(calc.gstValue)}</strong>
    `;

    const bagBtn = document.getElementById('pm-bag-btn');
    bagBtn.textContent = inBag ? 'Bag mein Added ✓' : 'Inquiry Bag mein Add';
    const wishBtn = document.getElementById('pm-wish-btn');
    wishBtn.classList.toggle('is-saved', saved);

    document.getElementById('product-modal').hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  function openSettingsModal() {
    document.getElementById('set-gold24').value = state.rates.gold24;
    document.getElementById('set-gold22').value = state.rates.gold22;
    document.getElementById('set-gold18').value = state.rates.gold18;
    document.getElementById('set-silver').value = state.rates.silver925;
    document.getElementById('set-owner').value = state.shop.owner || defaults.shop.owner;
    document.getElementById('set-phone').value = state.shop.phone;
    document.getElementById('set-wa').value = state.shop.whatsapp;
    document.getElementById('set-address').value = state.shop.address;
    document.getElementById('set-map-url').value = state.shop.mapUrl || defaults.shop.mapUrl;
    document.getElementById('set-timings').value = state.shop.timings;
    document.getElementById('settings-modal').hidden = false;
  }

  // ---------- Actions ----------
  function toggleWishlist(id) {
    const idx = state.wishlist.indexOf(id);
    if (idx === -1) {
      state.wishlist.push(id);
      showToast('Wishlist mein save ho gaya');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('Wishlist se hata diya');
    }
    saveJSON(STORAGE_KEYS.wishlist, state.wishlist);
    updateBadges();
    refreshActiveViews();
  }

  function toggleBag(id) {
    const idx = state.bag.indexOf(id);
    if (idx === -1) {
      state.bag.push(id);
      showToast('Inquiry Bag mein add ho gaya');
    } else {
      state.bag.splice(idx, 1);
      showToast('Inquiry Bag se hata diya');
    }
    saveJSON(STORAGE_KEYS.bag, state.bag);
    updateBadges();
    refreshActiveViews();
  }

  function refreshActiveViews() {
    renderHeaderAndShop();
    renderHome();
    if (state.activeView === 'designs') renderCatalog();
    if (state.activeView === 'wishlist') renderWishlist();
    if (state.activeView === 'inquiry') renderInquiry();
    if (state.activeView === 'calculator') renderCalculator();
    if (state.activeProductId && !document.getElementById('product-modal').hidden) {
      const saved = state.wishlist.includes(state.activeProductId);
      const inBag = state.bag.includes(state.activeProductId);
      document.getElementById('pm-wish-btn').classList.toggle('is-saved', saved);
      document.getElementById('pm-bag-btn').textContent = inBag ? 'Bag mein Added ✓' : 'Inquiry Bag mein Add';
    }
  }

  // ---------- Event Binding ----------
  function bindEvents() {
    // Delegated clicks
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        e.preventDefault();
        navigateTo(navBtn.dataset.nav);
        return;
      }

      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        state.activeCategory = catBtn.dataset.cat;
        if (catBtn.dataset.catTarget === 'home') {
          navigateTo('designs');
        } else {
          renderCatalog();
        }
        return;
      }

      const wishBtn = e.target.closest('[data-toggle-wish]');
      if (wishBtn) {
        e.stopPropagation();
        toggleWishlist(wishBtn.dataset.toggleWish);
        return;
      }

      const bagBtn = e.target.closest('[data-toggle-bag]');
      if (bagBtn) {
        e.stopPropagation();
        toggleBag(bagBtn.dataset.toggleBag);
        return;
      }

      const openProd = e.target.closest('[data-open-product]');
      if (openProd) {
        openProductModal(openProd.dataset.openProduct);
        return;
      }

      // Close modal on backdrop click
      if (e.target.classList.contains('modal-backdrop')) {
        e.target.hidden = true;
      }
    });

    // Search & sort
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      searchClear.hidden = !state.searchQuery;
      renderCatalog();
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      searchClear.hidden = true;
      renderCatalog();
    });
    document.getElementById('sort-select').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });
    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.activeCategory = 'all';
      state.searchQuery = '';
      state.sortBy = 'featured';
      searchInput.value = '';
      searchClear.hidden = true;
      document.getElementById('sort-select').value = 'featured';
      renderCatalog();
    });

    // Hero WhatsApp
    document.getElementById('hero-whatsapp-btn').addEventListener('click', () => {
      openWhatsApp(`Namaste ${state.shop.name}! Mujhe aapke naye bridal aur gold jewellery designs ke baare mein jaankari chahiye.`);
    });

    // Product modal controls
    document.getElementById('pm-close').addEventListener('click', () => closeModal('product-modal'));
    document.getElementById('pm-wish-btn').addEventListener('click', () => {
      if (state.activeProductId) toggleWishlist(state.activeProductId);
    });
    document.getElementById('pm-bag-btn').addEventListener('click', () => {
      if (state.activeProductId) toggleBag(state.activeProductId);
    });
    document.getElementById('pm-wa-btn').addEventListener('click', () => {
      const p = products.find((x) => x.id === state.activeProductId);
      if (!p) return;
      const calc = getProductPrice(p);
      openWhatsApp(
        `Namaste ${state.shop.name}!\nMujhe is design ke baare mein jaankari chahiye:\n\n• *${p.name}* (${p.code})\n• Purity: ${p.purityLabel}\n• Net Weight: ${p.netWeight.toFixed(1)}g\n• Approx Price: ${formatINR(calc.grossTotal)} (incl. GST)\n\nKripya final price aur availability batayein.`
      );
    });

    // Settings / Rate editor
    document.getElementById('open-settings-btn').addEventListener('click', openSettingsModal);
    document.getElementById('open-rate-editor-btn').addEventListener('click', openSettingsModal);
    document.getElementById('calc-edit-rate-btn').addEventListener('click', openSettingsModal);
    document.getElementById('edit-shop-info-btn').addEventListener('click', openSettingsModal);
    document.getElementById('sm-close').addEventListener('click', () => closeModal('settings-modal'));

    document.getElementById('settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const old22 = state.rates.gold22;
      const new22 = Number(document.getElementById('set-gold22').value) || defaults.rates.gold22;
      state.rates = {
        ...state.rates,
        gold24: Number(document.getElementById('set-gold24').value) || defaults.rates.gold24,
        gold22: new22,
        gold18: Number(document.getElementById('set-gold18').value) || defaults.rates.gold18,
        silver925: Number(document.getElementById('set-silver').value) || defaults.rates.silver925,
        change22: (new22 - old22) * 10 || state.rates.change22,
        updatedAt: nowLabel()
      };
      state.shop = {
        ...state.shop,
        owner: document.getElementById('set-owner').value.trim() || defaults.shop.owner,
        phone: document.getElementById('set-phone').value.trim() || defaults.shop.phone,
        whatsapp: document.getElementById('set-wa').value.trim() || defaults.shop.whatsapp,
        address: document.getElementById('set-address').value.trim() || defaults.shop.address,
        mapUrl: document.getElementById('set-map-url').value.trim() || defaults.shop.mapUrl,
        timings: document.getElementById('set-timings').value.trim() || defaults.shop.timings
      };
      saveJSON(STORAGE_KEYS.rates, state.rates);
      saveJSON(STORAGE_KEYS.shop, state.shop);
      closeModal('settings-modal');
      refreshActiveViews();
      showToast('Rates aur shop details update ho gaye!');
    });

    document.getElementById('reset-defaults-btn').addEventListener('click', () => {
      state.rates = { ...defaults.rates };
      state.shop = { ...defaults.shop };
      saveJSON(STORAGE_KEYS.rates, state.rates);
      saveJSON(STORAGE_KEYS.shop, state.shop);
      closeModal('settings-modal');
      refreshActiveViews();
      showToast('Default rates restore ho gaye');
    });

    // Calculator controls
    document.getElementById('calc-metal-group').addEventListener('click', (e) => {
      const btn = e.target.closest('.segment-btn');
      if (!btn) return;
      state.calcMetal = btn.dataset.metal;
      document.querySelectorAll('#calc-metal-group .segment-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      renderCalculator();
    });

    document.getElementById('weight-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('.quick-chip');
      if (!chip) return;
      document.getElementById('calc-weight').value = chip.dataset.weight;
      document.querySelectorAll('#weight-chips .quick-chip').forEach((c) => {
        c.classList.toggle('is-active', c === chip);
      });
      renderCalculator();
    });

    ['calc-weight', 'calc-making', 'calc-stone', 'calc-exchange'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        if (id === 'calc-weight') {
          const val = document.getElementById('calc-weight').value;
          document.querySelectorAll('#weight-chips .quick-chip').forEach((c) => {
            c.classList.toggle('is-active', c.dataset.weight === val);
          });
        }
        renderCalculator();
      });
    });

    document.getElementById('calc-whatsapp-btn').addEventListener('click', () => {
      const weight = Number(document.getElementById('calc-weight').value) || 0;
      const makingPercent = Number(document.getElementById('calc-making').value) || 0;
      const stoneCharge = Number(document.getElementById('calc-stone').value) || 0;
      const exchangeValue = Number(document.getElementById('calc-exchange').value) || 0;
      const calc = calculatePrice({ metal: state.calcMetal, netWeight: weight, makingPercent, stoneCharge, exchangeValue });
      openWhatsApp(
        `Namaste ${state.shop.name}!\nMaine app calculator se estimate nikala hai:\n\n• Metal: ${getMetalLabel(state.calcMetal)}\n• Net Weight: ${weight.toFixed(1)}g\n• Rate: ${formatINR(calc.rate)}/g\n• Making: ${makingPercent}%\n• Stone: ${formatINR(stoneCharge)}\n• Old Exchange: ${formatINR(exchangeValue)}\n• *Net Estimate: ${formatINR(calc.netPayable)}* (incl. GST)\n\nKripya confirm karein.`
      );
    });

    document.getElementById('calc-to-inquiry-btn').addEventListener('click', () => {
      const weight = Number(document.getElementById('calc-weight').value) || 0;
      const makingPercent = Number(document.getElementById('calc-making').value) || 0;
      document.getElementById('inq-notes').value = `Estimate request: ${getMetalLabel(state.calcMetal)}, ~${weight.toFixed(1)}g, making ~${makingPercent}%.`;
      navigateTo('inquiry');
    });

    // Wishlist share
    document.getElementById('wishlist-send-wa-btn').addEventListener('click', () => {
      const list = products.filter((p) => state.wishlist.includes(p.id));
      if (!list.length) return;
      const lines = list.map((p) => `• ${p.name} (${p.code}, ${p.netWeight.toFixed(1)}g) — ${formatINR(getProductPrice(p).grossTotal)}`);
      openWhatsApp(`Namaste ${state.shop.name}!\nYeh mere pasandida designs hain:\n\n${lines.join('\n')}\n\nKripya availability aur best price batayein.`);
    });

    // Inquiry bag clear & form submit
    document.getElementById('clear-bag-btn').addEventListener('click', () => {
      state.bag = [];
      saveJSON(STORAGE_KEYS.bag, state.bag);
      updateBadges();
      renderInquiry();
      renderHome();
      showToast('Inquiry Bag khali ho gaya');
    });

    document.getElementById('inquiry-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inq-name').value.trim();
      const phone = document.getElementById('inq-phone').value.trim();
      const city = document.getElementById('inq-city').value.trim();
      const type = document.getElementById('inq-type').value;
      const date = document.getElementById('inq-date').value;
      const notes = document.getElementById('inq-notes').value.trim();

      const selected = products.filter((p) => state.bag.includes(p.id));
      const itemLines = selected.length
        ? selected.map((p) => `- ${p.name} (${p.code}, ${p.netWeight.toFixed(1)}g, ${formatINR(getProductPrice(p).grossTotal)})`).join('\n')
        : '- General / Custom Inquiry';

      state.history.unshift({
        name,
        type,
        itemsCount: selected.length,
        at: nowLabel()
      });
      state.history = state.history.slice(0, 10);
      saveJSON(STORAGE_KEYS.history, state.history);

      showToast('Inquiry save ho gayi! WhatsApp khul raha hai...');
      renderInquiry();

      const msg = [
        `Namaste ${state.shop.name}!`,
        `*Nayi Showroom Inquiry*`,
        `Naam: ${name}`,
        `Mobile: ${phone}`,
        city ? `Area: ${city}` : null,
        `Type: ${type}`,
        date ? `Preferred Date: ${date}` : null,
        `\n*Designs:*\n${itemLines}`,
        notes ? `\nNote: ${notes}` : null
      ].filter(Boolean).join('\n');

      openWhatsApp(msg);
      e.target.reset();
    });

    // Install PWA button
    document.getElementById('install-btn').addEventListener('click', async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        const result = await state.deferredInstallPrompt.userChoice;
        if (result.outcome === 'accepted') {
          showToast('App install ho raha hai!');
        }
        state.deferredInstallPrompt = null;
      } else {
        document.getElementById('install-modal').hidden = false;
      }
    });
    document.getElementById('im-close').addEventListener('click', () => closeModal('install-modal'));
    document.getElementById('im-ok-btn').addEventListener('click', () => closeModal('install-modal'));

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['product-modal', 'settings-modal', 'install-modal'].forEach((id) => closeModal(id));
      }
    });
  }

  // ---------- PWA Setup ----------
  function setupPWA() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      const btn = document.getElementById('install-btn');
      if (btn) btn.style.borderColor = '#E5C170';
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      showToast('Nisha Swarn app install ho gaya!');
    });

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // ---------- Init ----------
  function init() {
    renderHeaderAndShop();
    renderHome();
    renderCatalog();
    renderCalculator();
    renderWishlist();
    renderInquiry();
    bindEvents();
    setupPWA();
  }

  init();
})();
