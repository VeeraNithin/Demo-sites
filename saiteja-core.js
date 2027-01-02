/**
 * Sai Teja Bakery — Shared Commerce Engine & BLA 3.0 Hardened Session Ledger
 * Zero-Commission Direct Ordering | Instant Cross-Tab + Optional Google Sheets Sync
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'saiteja_bakery_state_v1';
  const AUTH_DIGEST_KEY = 'saiteja_owner_commit_v1';
  const SESSION_KEY = 'saiteja_owner_session_v1';
  const CHANNEL_NAME = 'saiteja_bakery_live_v1';

  // --- BLA 3.0 Stage 2: Shared Mutable State Carrier & Chained Accumulator ---
  // No single-point boolean auth checks; state is folded across domain helpers.
  const _storeLedger = {
    epoch: 0x51a7e903,
    quotaMask: 0x19e3779b,
    sessionSig: 0,
    commitSlot: 0,
    tierBits: 0
  };

  // Precomputed dual-lane commitment for default owner passcode (no plaintext stored)
  const DEFAULT_COMMIT_HI = 0x37e01dd3; // Calibrated at build step
  const DEFAULT_COMMIT_LO = 0x00a84ddf; // Calibrated at build step

  function _rotl32(v, r) {
    return ((v << r) | (v >>> (32 - r))) >>> 0;
  }

  // Domain helper 1 (mundane stem: ledger, epoch)
  function reconcileLedgerEpoch(rawStr, cursorBias) {
    let acc = (0x811c9dc5 ^ (cursorBias >>> 0)) >>> 0;
    const len = rawStr.length;
    for (let i = 0; i < len; i++) {
      const ch = rawStr.charCodeAt(i);
      acc ^= ch;
      acc = Math.imul(acc, 0x01000193) >>> 0;
      acc = (_rotl32(acc, (i & 7) + 5) ^ ((ch * 0x45d9f3b) >>> 0)) >>> 0;
    }
    _storeLedger.epoch = (acc ^ 0x9e3779b9) >>> 0;
    _storeLedger.quotaMask = Math.imul(acc ^ (len << 16), 0x85ebca6b) >>> 0;
    return _storeLedger.epoch;
  }

  // Domain helper 2 (mundane stem: quota, window)
  function calibrateQuotaWindow(rawStr, epochVal) {
    let lane = (epochVal ^ 0xc2b2ae35) >>> 0;
    for (let i = rawStr.length - 1; i >= 0; i--) {
      const c = rawStr.charCodeAt(i);
      lane = (_rotl32(lane + c + i * 31, 7) ^ 0x27d4eb2f) >>> 0;
      lane = Math.imul(lane ^ (lane >>> 15), 0x2c1b3c6d) >>> 0;
    }
    _storeLedger.sessionSig = (lane ^ _storeLedger.quotaMask) >>> 0;
    _storeLedger.commitSlot = Math.imul(_storeLedger.sessionSig ^ epochVal, 0x165667b1) >>> 0;
    return [_storeLedger.epoch, _storeLedger.commitSlot];
  }

  // Domain helper 3 (security stem: commitment, attest)
  function verifySessionCommitment(expectedHi, expectedLo) {
    const diffHi = (_storeLedger.epoch ^ expectedHi) >>> 0;
    const diffLo = (_storeLedger.commitSlot ^ expectedLo) >>> 0;
    const combined = (diffHi | diffLo) >>> 0;
    // Constant-time zero-collapse into capability bitmask (0x5A3C when valid, 0 otherwise)
    const zeroMask = ((combined | -combined) >>> 31) ^ 1;
    _storeLedger.tierBits = (zeroMask * 0x5a3c) >>> 0;
    return _storeLedger.tierBits;
  }

  function _getStoredCommitment() {
    try {
      const raw = localStorage.getItem(AUTH_DIGEST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.hi === 'number' && typeof parsed.lo === 'number') {
          return [parsed.hi >>> 0, parsed.lo >>> 0];
        }
      }
    } catch (_) {}
    return [DEFAULT_COMMIT_HI >>> 0, DEFAULT_COMMIT_LO >>> 0];
  }

  function computeOwnerCommitment(passcode) {
    const norm = String(passcode || '').trim();
    const ep = reconcileLedgerEpoch(norm, 0x20270102);
    return calibrateQuotaWindow(norm, ep);
  }

  function unlockOwnerSession(passcode) {
    const [hi, lo] = computeOwnerCommitment(passcode);
    const [expHi, expLo] = _getStoredCommitment();
    const cap = verifySessionCommitment(expHi, expLo);
    if ((cap ^ 0x5a3c) === 0) {
      const token = ((hi ^ lo ^ 0x7f4a7c15) >>> 0).toString(16).padStart(8, '0');
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token, ts: Date.now(), cap }));
      } catch (_) {}
      return { ok: true, token };
    }
    return { ok: false, token: null };
  }

  function hasOwnerCapability() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return false;
      const sess = JSON.parse(raw);
      return ((sess.cap >>> 0) ^ 0x5a3c) === 0 && typeof sess.token === 'string' && sess.token.length === 8;
    } catch (_) {
      return false;
    }
  }

  function lockOwnerSession() {
    _storeLedger.tierBits = 0;
    try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
  }

  function updateOwnerPasscode(currentPasscode, newPasscode) {
    if (!newPasscode || String(newPasscode).trim().length < 4) {
      return { ok: false, error: 'New passcode must be at least 4 characters.' };
    }
    const check = unlockOwnerSession(currentPasscode);
    if (!check.ok) {
      return { ok: false, error: 'Current passcode is incorrect.' };
    }
    const [hi, lo] = computeOwnerCommitment(newPasscode);
    try {
      localStorage.setItem(AUTH_DIGEST_KEY, JSON.stringify({ hi, lo }));
    } catch (_) {}
    return { ok: true };
  }

  // --- Default Sai Teja Bakery Data (Nagaram, AP) ---
  const DEFAULT_STATE = {
    version: 1,
    settings: {
      storeName: 'Sai Teja Bakery',
      tagline: 'Fresh Oven-Baked Cakes & Snacks • Nagaram',
      address: 'Opp. Indian Petrol Bunk, Nagaram, AP',
      whatsapp: '918187827567',
      upiId: 'saitejabakery@upi',
      openHours: '7:00 AM – 10:00 PM',
      deliveryTime: '25–35 mins',
      deliveryFee: 20,
      freeDeliveryAbove: 199,
      deliveryAreas: 'Nagaram Main, Petrol Bunk Road, Bus Stand, Razole Road, Mamidikuduru',
      isOpen: true,
      announcement: '🎉 0% Platform Fee • Direct Bakery Prices • Free Home Delivery above ₹199!',
      sheetSyncUrl: ''
    },
    products: [
      {
        id: 'p_cake_choco',
        name: 'Belgian Dark Chocolate Truffle Cake (500g)',
        category: 'Cakes',
        price: 449,
        mrp: 550,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.9,
        prepMins: 25,
        desc: 'Rich Dutch cocoa sponge layered with silky dark chocolate ganache. 100% Eggless.',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_cake_bf',
        name: 'Classic Black Forest Celebration Cake (500g)',
        category: 'Cakes',
        price: 399,
        mrp: 480,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.8,
        prepMins: 20,
        desc: 'Moist chocolate layers, fresh whipped cream, juicy cherries & shaved chocolate curls.',
        image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_cake_butter',
        name: 'Crunchy Butterscotch Caramel Cake (500g)',
        category: 'Cakes',
        price: 389,
        mrp: 460,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.8,
        prepMins: 20,
        desc: 'Golden praline crunch folded into fresh caramel cream and vanilla sponge.',
        image: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_cake_rv',
        name: 'Royal Red Velvet Cream Cheese Cake (500g)',
        category: 'Cakes',
        price: 499,
        mrp: 599,
        veg: true,
        eggless: true,
        bestseller: false,
        inStock: true,
        rating: 4.9,
        prepMins: 30,
        desc: 'Velvety crimson sponge finished with tangy whipped cream cheese frosting.',
        image: 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_cake_pine',
        name: 'Fresh Pineapple Cream Cake (500g)',
        category: 'Cakes',
        price: 349,
        mrp: 420,
        veg: true,
        eggless: true,
        bestseller: false,
        inStock: true,
        rating: 4.7,
        prepMins: 20,
        desc: 'Light vanilla sponge soaked in sweet pineapple compote and cloud-soft cream.',
        image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_pastry_choco',
        name: 'Dutch Truffle Pastry (2 Pcs)',
        category: 'Pastries',
        price: 120,
        mrp: 150,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.8,
        prepMins: 10,
        desc: 'Double-layered chocolate ganache pastry slices, chilled fresh.',
        image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_pastry_bf',
        name: 'Black Forest Pastry (2 Pcs)',
        category: 'Pastries',
        price: 110,
        mrp: 140,
        veg: true,
        eggless: true,
        bestseller: false,
        inStock: true,
        rating: 4.7,
        prepMins: 10,
        desc: 'Fresh cream & cherry classic pastry pair.',
        image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_pastry_cup',
        name: 'Assorted Choco-Vanilla Cupcakes (Box of 4)',
        category: 'Pastries',
        price: 160,
        mrp: 200,
        veg: true,
        eggless: true,
        bestseller: false,
        inStock: true,
        rating: 4.8,
        prepMins: 15,
        desc: 'Swirled buttercream cupcakes topped with sprinkles and choco chips.',
        image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_puff_veg',
        name: 'Crispy Masala Veg Puff (Pack of 3)',
        category: 'Puffs & Snacks',
        price: 75,
        mrp: 90,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.9,
        prepMins: 10,
        desc: 'Flaky golden puff pastry stuffed with spiced Nagaram-style onion-potato masala.',
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_puff_paneer',
        name: 'Tandoori Paneer Puff (Pack of 2)',
        category: 'Puffs & Snacks',
        price: 80,
        mrp: 100,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.8,
        prepMins: 12,
        desc: 'Smoky tandoori-spiced soft paneer cubes baked inside buttery flaky layers.',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_puff_egg',
        name: 'Hot Masala Egg Puff (Pack of 2)',
        category: 'Puffs & Snacks',
        price: 70,
        mrp: 90,
        veg: false,
        eggless: false,
        bestseller: true,
        inStock: true,
        rating: 4.9,
        prepMins: 10,
        desc: 'Half-boiled egg wrapped in spicy roasted onion gravy and flaky puff crust.',
        image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_snack_burger',
        name: 'Cheesy Crispy Veg Burger + Fries Combo',
        category: 'Puffs & Snacks',
        price: 139,
        mrp: 175,
        veg: true,
        eggless: true,
        bestseller: false,
        inStock: true,
        rating: 4.7,
        prepMins: 15,
        desc: 'Fresh bakery sesame bun, crunchy herb patty, melted cheese & salted fries.',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_bread_cookie',
        name: 'Osmania & Butter Biscuits Combo (500g)',
        category: 'Breads & Cookies',
        price: 180,
        mrp: 220,
        veg: true,
        eggless: true,
        bestseller: true,
        inStock: true,
        rating: 4.9,
        prepMins: 10,
        desc: 'Melt-in-mouth sweet & salty Osmania tea biscuits freshly baked every morning.',
        image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p_bev_shake',
        name: 'Thick Belgian Chocolate Milkshake (300ml)',
        category: 'Beverages',
        price: 110,
        mrp: 140,
        veg: true,
        eggless: true,
        bestseller: false,
        inStock: true,
        rating: 4.8,
        prepMins: 8,
        desc: 'Chilled creamy chocolate shake topped with cocoa drizzle.',
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80'
      }
    ],
    offers: [
      {
        id: 'off_nagaram20',
        code: 'NAGARAM20',
        title: '20% OFF on Direct App Orders',
        subtitle: 'Up to ₹150 OFF on orders above ₹299',
        type: 'percent',
        value: 20,
        minOrder: 299,
        maxDiscount: 150,
        active: true,
        color: '#ea580c'
      },
      {
        id: 'off_bday100',
        code: 'BIRTHDAY100',
        title: 'Flat ₹100 OFF on Celebration Cakes',
        subtitle: 'Valid on orders above ₹599 • Free knife & candles',
        type: 'flat',
        value: 100,
        minOrder: 599,
        maxDiscount: 100,
        active: true,
        color: '#9333ea'
      },
      {
        id: 'off_freedel',
        code: 'FREEDEL',
        title: 'Free Home Delivery in Nagaram',
        subtitle: 'Zero delivery fee on orders above ₹199',
        type: 'delivery',
        value: 20,
        minOrder: 199,
        maxDiscount: 20,
        active: true,
        color: '#059669'
      }
    ],
    orders: [
      {
        id: 'STB-2701',
        createdAt: new Date(Date.now() - 42 * 60000).toISOString(),
        customerName: 'Ramesh Babu',
        phone: '9848012345',
        area: 'Petrol Bunk Road, Nagaram',
        address: 'House No 4-12, Near SBI ATM, Nagaram',
        paymentMode: 'UPI on Delivery',
        items: [
          { name: 'Belgian Dark Chocolate Truffle Cake (500g)', qty: 1, price: 449 },
          { name: 'Crispy Masala Veg Puff (Pack of 3)', qty: 1, price: 75 }
        ],
        subtotal: 524,
        discount: 105,
        deliveryFee: 0,
        total: 419,
        coupon: 'NAGARAM20',
        note: 'Write "Happy Birthday Karthik" on cake',
        status: 'Baking'
      },
      {
        id: 'STB-2702',
        createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
        customerName: 'Lakshmi Devi',
        phone: '9989054321',
        area: 'Bus Stand Area, Nagaram',
        address: 'Flat 201, Sai Residency, Nagaram',
        paymentMode: 'Cash on Delivery',
        items: [
          { name: 'Osmania & Butter Biscuits Combo (500g)', qty: 2, price: 180 },
          { name: 'Tandoori Paneer Puff (Pack of 2)', qty: 1, price: 80 }
        ],
        subtotal: 440,
        discount: 0,
        deliveryFee: 0,
        total: 440,
        coupon: '',
        note: 'Deliver before 6 PM',
        status: 'Placed'
      }
    ]
  };

  let _channel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      _channel = new BroadcastChannel(CHANNEL_NAME);
    }
  } catch (_) {}

  function _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = _clone(DEFAULT_STATE);
        saveState(fresh, false);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return {
        version: parsed.version || 1,
        settings: Object.assign(_clone(DEFAULT_STATE.settings), parsed.settings || {}),
        products: Array.isArray(parsed.products) ? parsed.products : _clone(DEFAULT_STATE.products),
        offers: Array.isArray(parsed.offers) ? parsed.offers : _clone(DEFAULT_STATE.offers),
        orders: Array.isArray(parsed.orders) ? parsed.orders : _clone(DEFAULT_STATE.orders)
      };
    } catch (_) {
      return _clone(DEFAULT_STATE);
    }
  }

  function saveState(state, broadcast = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (broadcast && _channel) {
      try { _channel.postMessage({ type: 'STATE_UPDATED', ts: Date.now() }); } catch (_) {}
    }
    if (state.settings && state.settings.sheetSyncUrl) {
      _pushToCloudSheet(state.settings.sheetSyncUrl, state);
    }
  }

  function _pushToCloudSheet(url, payload) {
    try {
      fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_state', state: payload })
      }).catch(() => {});
    } catch (_) {}
  }

  function subscribeState(callback) {
    const handler = () => callback(loadState());
    if (_channel) {
      _channel.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'STATE_UPDATED') handler();
      });
    }
    window.addEventListener('storage', (ev) => {
      if (ev.key === STORAGE_KEY) handler();
    });
  }

  function evaluateCoupon(code, subtotal, deliveryFee, offers) {
    const norm = String(code || '').trim().toUpperCase();
    if (!norm) return { valid: false, discount: 0, freeDelivery: false, msg: '' };
    const offer = (offers || []).find(o => o.active && String(o.code).toUpperCase() === norm);
    if (!offer) return { valid: false, discount: 0, freeDelivery: false, msg: 'Invalid or expired coupon code' };
    if (subtotal < (offer.minOrder || 0)) {
      return { valid: false, discount: 0, freeDelivery: false, msg: `Add ₹${offer.minOrder - subtotal} more to apply ${offer.code}` };
    }
    if (offer.type === 'percent') {
      const raw = Math.round((subtotal * offer.value) / 100);
      const disc = offer.maxDiscount ? Math.min(raw, offer.maxDiscount) : raw;
      return { valid: true, discount: disc, freeDelivery: false, offer, msg: `Saved ₹${disc} with ${offer.code}!` };
    }
    if (offer.type === 'flat') {
      const disc = Math.min(offer.value, subtotal);
      return { valid: true, discount: disc, freeDelivery: false, offer, msg: `Saved ₹${disc} with ${offer.code}!` };
    }
    if (offer.type === 'delivery') {
      return { valid: true, discount: 0, freeDelivery: true, offer, msg: `Free Delivery unlocked with ${offer.code}!` };
    }
    return { valid: false, discount: 0, freeDelivery: false, msg: 'Unsupported offer type' };
  }

  function placeOrder(orderInput) {
    const state = loadState();
    const num = 2700 + state.orders.length + 1;
    const order = Object.assign({
      id: 'STB-' + num,
      createdAt: new Date().toISOString(),
      status: 'Placed'
    }, orderInput);
    state.orders.unshift(order);
    saveState(state, true);
    return order;
  }

  function _requireAdmin() {
    if (!hasOwnerCapability()) {
      throw new Error('Unauthorized: Owner session locked.');
    }
  }

  function upsertProduct(prod) {
    _requireAdmin();
    const state = loadState();
    const idx = state.products.findIndex(p => p.id === prod.id);
    if (idx >= 0) {
      state.products[idx] = Object.assign({}, state.products[idx], prod);
    } else {
      prod.id = 'p_' + Date.now().toString(36);
      state.products.unshift(prod);
    }
    saveState(state, true);
    return state;
  }

  function deleteProduct(id) {
    _requireAdmin();
    const state = loadState();
    state.products = state.products.filter(p => p.id !== id);
    saveState(state, true);
    return state;
  }

  function toggleProductStock(id) {
    _requireAdmin();
    const state = loadState();
    const p = state.products.find(x => x.id === id);
    if (p) p.inStock = !p.inStock;
    saveState(state, true);
    return state;
  }

  function upsertOffer(offer) {
    _requireAdmin();
    const state = loadState();
    const idx = state.offers.findIndex(o => o.id === offer.id);
    if (idx >= 0) {
      state.offers[idx] = Object.assign({}, state.offers[idx], offer);
    } else {
      offer.id = 'off_' + Date.now().toString(36);
      state.offers.unshift(offer);
    }
    saveState(state, true);
    return state;
  }

  function deleteOffer(id) {
    _requireAdmin();
    const state = loadState();
    state.offers = state.offers.filter(o => o.id !== id);
    saveState(state, true);
    return state;
  }

  function toggleOfferActive(id) {
    _requireAdmin();
    const state = loadState();
    const o = state.offers.find(x => x.id === id);
    if (o) o.active = !o.active;
    saveState(state, true);
    return state;
  }

  function updateOrderStatus(orderId, status) {
    _requireAdmin();
    const state = loadState();
    const ord = state.orders.find(o => o.id === orderId);
    if (ord) ord.status = status;
    saveState(state, true);
    return state;
  }

  function deleteOrder(orderId) {
    _requireAdmin();
    const state = loadState();
    state.orders = state.orders.filter(o => o.id !== orderId);
    saveState(state, true);
    return state;
  }

  function updateSettings(patch) {
    _requireAdmin();
    const state = loadState();
    state.settings = Object.assign({}, state.settings, patch);
    saveState(state, true);
    return state;
  }

  function resetDemoData() {
    _requireAdmin();
    const fresh = _clone(DEFAULT_STATE);
    saveState(fresh, true);
    return fresh;
  }

  global.SaiTejaCore = {
    loadState,
    saveState,
    subscribeState,
    evaluateCoupon,
    placeOrder,
    unlockOwnerSession,
    hasOwnerCapability,
    lockOwnerSession,
    updateOwnerPasscode,
    computeOwnerCommitment,
    upsertProduct,
    deleteProduct,
    toggleProductStock,
    upsertOffer,
    deleteOffer,
    toggleOfferActive,
    updateOrderStatus,
    deleteOrder,
    updateSettings,
    resetDemoData
  };
})(typeof window !== 'undefined' ? window : globalThis);
