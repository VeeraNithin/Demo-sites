/* ==========================================================================
   MEDIYODHA™ POS Core Engine — Shared Store, Live Sync, Tax & Print Engine
   Shared by: mediyodha-billing.html (Counter) & mediyodha-billing-admin.html (Admin)
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'mediyodha_pos_v2';
  const CHANNEL_NAME = 'mediyodha_pos_sync';

  const DEFAULT_STATE = {
    version: 2,
    updatedAt: new Date().toISOString(),
    store: {
      brandName: 'MEDIYODHA™',
      subTitle: 'Pharmacy & Agency Billing',
      legalName: 'Mediyodha Health Care Pvt. Ltd.',
      tmNote: 'TM App #7868372 (Class 35)',
      gstin: '37AABCM4821K1Z5',
      dlNo: 'AP/KKD/20B/2026-1042 | 21B/2026-1043',
      address: 'Main Road, Kakinada, Andhra Pradesh - 533001',
      phone: '+91 94933 03939',
      email: 'mediyodha@gmail.com',
      upiId: 'mediyodha@upi',
      stateCode: '37',
      retailPrefix: 'MY-R-',
      b2bPrefix: 'MY-B2B-',
      nextRetailNo: 1007,
      nextB2BNo: 2004,
      invoiceFooter: 'Get well soon! Medicines once sold will not be taken back without original invoice.'
    },
    rules: {
      maxCashierDiscount: 15,
      defaultRetailDiscount: 5,
      defaultB2BDiscount: 10,
      allowRateEdit: true,
      allowBillEdit: true,
      enableB2BCredit: true,
      autoRoundOff: true,
      defaultPrintFormat: 'thermal',
      lowStockThreshold: 25,
      expiryAlertDays: 90,
      sheetsWebhookUrl: ''
    },
    cashiers: [
      { id: 'c1', name: 'Siva Kumar', role: 'Senior Cashier', pin: '1234', active: true },
      { id: 'c2', name: 'Anjali Devi', role: 'Counter 2', pin: '2222', active: true },
      { id: 'c3', name: 'Dr. Rammurthy', role: 'Owner / Admin', pin: '0000', active: true }
    ],
    activeCashierId: 'c1',
    medicines: [
      { id: 'm1', name: 'Dolo 650mg Tablet', salt: 'Paracetamol 650mg', mfr: 'Micro Labs', hsn: '30049099', batch: 'DL26A14', expiry: '2028-04', rack: 'A-01', pack: '15 Tabs', mrp: 33.75, b2bRate: 24.50, purchaseRate: 21.00, gst: 12, stock: 240, fav: true },
      { id: 'm2', name: 'Augmentin 625 Duo', salt: 'Amoxycillin 500mg + Clavulanic Acid 125mg', mfr: 'GSK', hsn: '30041030', batch: 'AG26C09', expiry: '2027-09', rack: 'A-04', pack: '10 Tabs', mrp: 223.00, b2bRate: 168.00, purchaseRate: 152.00, gst: 12, stock: 95, fav: true },
      { id: 'm3', name: 'Pan-D Capsule PR', salt: 'Pantoprazole 40mg + Domperidone 30mg', mfr: 'Alkem', hsn: '30049099', batch: 'PD26F22', expiry: '2027-11', rack: 'B-02', pack: '15 Caps', mrp: 199.00, b2bRate: 146.00, purchaseRate: 130.00, gst: 12, stock: 160, fav: true },
      { id: 'm4', name: 'Azithral 500 Tablet', salt: 'Azithromycin 500mg', mfr: 'Alembic', hsn: '30042064', batch: 'AZ26D11', expiry: '2027-08', rack: 'A-06', pack: '5 Tabs', mrp: 132.00, b2bRate: 96.00, purchaseRate: 84.00, gst: 12, stock: 88, fav: true },
      { id: 'm5', name: 'Telma 40 Tablet', salt: 'Telmisartan 40mg', mfr: 'Glenmark', hsn: '30049099', batch: 'TM26B07', expiry: '2028-01', rack: 'C-01', pack: '15 Tabs', mrp: 248.00, b2bRate: 184.00, purchaseRate: 165.00, gst: 12, stock: 120, fav: false },
      { id: 'm6', name: 'Glycomet-GP 2 Tablet', salt: 'Glimepiride 2mg + Metformin 500mg', mfr: 'USV', hsn: '30049099', batch: 'GG26E18', expiry: '2027-10', rack: 'C-03', pack: '15 Tabs', mrp: 186.50, b2bRate: 139.00, purchaseRate: 124.00, gst: 12, stock: 74, fav: false },
      { id: 'm7', name: 'Allegra 120mg Tablet', salt: 'Fexofenadine 120mg', mfr: 'Sanofi', hsn: '30049099', batch: 'AL26A03', expiry: '2027-03', rack: 'B-05', pack: '10 Tabs', mrp: 215.00, b2bRate: 162.00, purchaseRate: 145.00, gst: 12, stock: 18, fav: false },
      { id: 'm8', name: 'Shelcal 500 Tablet', salt: 'Calcium 500mg + Vitamin D3 250IU', mfr: 'Torrent', hsn: '30045090', batch: 'SH26G04', expiry: '2028-02', rack: 'D-01', pack: '15 Tabs', mrp: 144.00, b2bRate: 105.00, purchaseRate: 92.00, gst: 12, stock: 150, fav: true },
      { id: 'm9', name: 'Ecosprin 75 Tablet', salt: 'Aspirin 75mg', mfr: 'USV', hsn: '30049099', batch: 'EC26C19', expiry: '2028-05', rack: 'C-02', pack: '14 Tabs', mrp: 5.50, b2bRate: 4.10, purchaseRate: 3.50, gst: 12, stock: 420, fav: false },
      { id: 'm10', name: 'Montair LC Tablet', salt: 'Montelukast 10mg + Levocetirizine 5mg', mfr: 'Cipla', hsn: '30049099', batch: 'ML26B12', expiry: '2027-02', rack: 'B-06', pack: '15 Tabs', mrp: 298.00, b2bRate: 224.00, purchaseRate: 202.00, gst: 12, stock: 22, fav: false },
      { id: 'm11', name: 'Thyronorm 50mcg', salt: 'Levothyroxine Sodium 50mcg', mfr: 'Abbott', hsn: '30043919', batch: 'TH26H01', expiry: '2028-03', rack: 'C-05', pack: '120 Tabs', mrp: 218.00, b2bRate: 164.00, purchaseRate: 148.00, gst: 5, stock: 64, fav: false },
      { id: 'm12', name: 'Omez 20 Capsule', salt: 'Omeprazole 20mg', mfr: 'Dr. Reddys', hsn: '30049099', batch: 'OM26D06', expiry: '2027-12', rack: 'B-01', pack: '20 Caps', mrp: 68.00, b2bRate: 49.00, purchaseRate: 42.00, gst: 12, stock: 190, fav: false },
      { id: 'm13', name: 'Becosules Z Capsule', salt: 'B-Complex + Vitamin C + Zinc', mfr: 'Pfizer', hsn: '30045090', batch: 'BZ26E15', expiry: '2028-01', rack: 'D-03', pack: '20 Caps', mrp: 54.60, b2bRate: 41.00, purchaseRate: 36.00, gst: 12, stock: 210, fav: true },
      { id: 'm14', name: 'Electral ORS Sachet', salt: 'WHO Oral Rehydration Salts', mfr: 'FDC', hsn: '30049099', batch: 'EL26F08', expiry: '2028-06', rack: 'E-02', pack: '21.8g', mrp: 22.50, b2bRate: 16.50, purchaseRate: 14.00, gst: 5, stock: 310, fav: true },
      { id: 'm15', name: 'Volini Pain Relief Gel', salt: 'Diclofenac + Methyl Salicylate', mfr: 'Sun Pharma', hsn: '30049099', batch: 'VL26C21', expiry: '2027-07', rack: 'E-05', pack: '30g Tube', mrp: 145.00, b2bRate: 108.00, purchaseRate: 95.00, gst: 12, stock: 46, fav: false },
      { id: 'm16', name: 'Accu-Chek Active Strips', salt: 'Blood Glucose Test Strips', mfr: 'Roche', hsn: '38220090', batch: 'AC26A27', expiry: '2027-06', rack: 'F-01', pack: '50 Strips', mrp: 1049.00, b2bRate: 830.00, purchaseRate: 760.00, gst: 12, stock: 19, fav: false }
    ],
    parties: [
      { id: 'p1', name: 'Sri Sai Medicals', gstin: '37AAHFS3291L1Z8', dlNo: 'AP/KKD/20B/4412', phone: '9848123456', city: 'Kakinada', stateCode: '37', creditLimit: 100000, balance: 14200 },
      { id: 'p2', name: 'Godavari Pharma Distributors', gstin: '37AABCG9812D1Z2', dlNo: 'AP/KKD/20B/3109', phone: '9440198765', city: 'Kakinada', stateCode: '37', creditLimit: 250000, balance: 32500 },
      { id: 'p3', name: 'Lakshmi Nursing Home Pharmacy', gstin: '37AADCL7741M1Z4', dlNo: 'AP/EG/20B/2188', phone: '9989045612', city: 'Samalkot', stateCode: '37', creditLimit: 150000, balance: 0 },
      { id: 'p4', name: 'City Care Hospital Pharmacy', gstin: '37AAFCC5512N1Z9', dlNo: 'AP/RJY/20B/8821', phone: '9701234987', city: 'Rajahmundry', stateCode: '37', creditLimit: 200000, balance: 18900 },
      { id: 'p5', name: 'Deccan Medicos (Telangana)', gstin: '36AABCD4410K1Z1', dlNo: 'TS/HYD/20B/6614', phone: '9000188221', city: 'Hyderabad', stateCode: '36', creditLimit: 300000, balance: 0 }
    ],
    bills: [
      {
        id: 'MY-R-1005',
        type: 'retail',
        date: new Date(Date.now() - 3600000 * 3).toISOString(),
        cashier: 'Siva Kumar',
        customerName: 'Ramesh Babu',
        customerPhone: '9848011223',
        doctorName: 'Dr. Rammurthy',
        partyId: null,
        partyGstin: '',
        partyDl: '',
        taxMode: 'intra',
        paymentMode: 'UPI',
        items: [
          { medId: 'm1', name: 'Dolo 650mg Tablet', hsn: '30049099', batch: 'DL26A14', expiry: '2028-04', qty: 2, freeQty: 0, rate: 33.75, discPct: 5, gst: 12 },
          { medId: 'm3', name: 'Pan-D Capsule PR', hsn: '30049099', batch: 'PD26F22', expiry: '2027-11', qty: 1, freeQty: 0, rate: 199.00, discPct: 5, gst: 12 }
        ],
        subtotal: 266.50,
        discountTotal: 13.33,
        taxableTotal: 226.04,
        cgst: 13.56,
        sgst: 13.56,
        igst: 0,
        roundOff: -0.16,
        grandTotal: 253.00,
        status: 'PAID'
      },
      {
        id: 'MY-R-1006',
        type: 'retail',
        date: new Date(Date.now() - 3600000 * 1.4).toISOString(),
        cashier: 'Siva Kumar',
        customerName: 'Sujatha Kumari',
        customerPhone: '9490233445',
        doctorName: 'Dr. Priya',
        partyId: null,
        partyGstin: '',
        partyDl: '',
        taxMode: 'intra',
        paymentMode: 'Cash',
        items: [
          { medId: 'm8', name: 'Shelcal 500 Tablet', hsn: '30045090', batch: 'SH26G04', expiry: '2028-02', qty: 2, freeQty: 0, rate: 144.00, discPct: 5, gst: 12 },
          { medId: 'm13', name: 'Becosules Z Capsule', hsn: '30045090', batch: 'BZ26E15', expiry: '2028-01', qty: 1, freeQty: 0, rate: 54.60, discPct: 5, gst: 12 }
        ],
        subtotal: 342.60,
        discountTotal: 17.13,
        taxableTotal: 290.60,
        cgst: 17.44,
        sgst: 17.44,
        igst: 0,
        roundOff: -0.48,
        grandTotal: 325.00,
        status: 'PAID'
      },
      {
        id: 'MY-B2B-2003',
        type: 'b2b',
        date: new Date(Date.now() - 3600000 * 2.1).toISOString(),
        cashier: 'Siva Kumar',
        customerName: 'Sri Sai Medicals',
        customerPhone: '9848123456',
        doctorName: '',
        partyId: 'p1',
        partyGstin: '37AAHFS3291L1Z8',
        partyDl: 'AP/KKD/20B/4412',
        taxMode: 'intra',
        paymentMode: 'Credit',
        items: [
          { medId: 'm2', name: 'Augmentin 625 Duo', hsn: '30041030', batch: 'AG26C09', expiry: '2027-09', qty: 20, freeQty: 2, rate: 168.00, discPct: 10, gst: 12 },
          { medId: 'm4', name: 'Azithral 500 Tablet', hsn: '30042064', batch: 'AZ26D11', expiry: '2027-08', qty: 30, freeQty: 3, rate: 96.00, discPct: 10, gst: 12 }
        ],
        subtotal: 6240.00,
        discountTotal: 624.00,
        taxableTotal: 5616.00,
        cgst: 336.96,
        sgst: 336.96,
        igst: 0,
        roundOff: 0.08,
        grandTotal: 6290.00,
        status: 'CREDIT'
      }
    ]
  };

  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(CHANNEL_NAME);
    }
  } catch (e) {
    bc = null;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = clone(DEFAULT_STATE);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...parsed,
        store: { ...DEFAULT_STATE.store, ...(parsed.store || {}) },
        rules: { ...DEFAULT_STATE.rules, ...(parsed.rules || {}) }
      };
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(state, sourceTag) {
    state.updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (bc) {
      try {
        bc.postMessage({ type: 'STATE_UPDATED', source: sourceTag || 'app', updatedAt: state.updatedAt });
      } catch (e) {}
    }
    return state;
  }

  function subscribeSync(callback) {
    if (bc) {
      bc.onmessage = function (ev) {
        if (ev.data && ev.data.type === 'STATE_UPDATED') {
          callback(loadState(), ev.data.source);
        }
      };
    }
    window.addEventListener('storage', function (ev) {
      if (ev.key === STORAGE_KEY) {
        callback(loadState(), 'storage');
      }
    });
  }

  function resetDemoData() {
    const fresh = clone(DEFAULT_STATE);
    saveState(fresh, 'reset');
    return fresh;
  }

  function computeBillTotals(items, mode, taxMode, autoRoundOff) {
    let subtotal = 0;
    let discountTotal = 0;
    let taxableTotal = 0;
    let totalTax = 0;

    const computedItems = items.map(function (it) {
      const qty = Math.max(0, Number(it.qty) || 0);
      const rate = Math.max(0, Number(it.rate) || 0);
      const discPct = Math.max(0, Math.min(100, Number(it.discPct) || 0));
      const gst = Math.max(0, Number(it.gst) || 0);

      const gross = qty * rate;
      const discAmt = gross * (discPct / 100);
      const afterDisc = gross - discAmt;

      let taxable = 0;
      let taxAmt = 0;
      let lineTotal = 0;

      if (mode === 'retail') {
        taxable = afterDisc / (1 + gst / 100);
        taxAmt = afterDisc - taxable;
        lineTotal = afterDisc;
      } else {
        taxable = afterDisc;
        taxAmt = taxable * (gst / 100);
        lineTotal = taxable + taxAmt;
      }

      subtotal += gross;
      discountTotal += discAmt;
      taxableTotal += taxable;
      totalTax += taxAmt;

      return {
        ...it,
        qty,
        rate,
        discPct,
        gst,
        gross: round2(gross),
        discAmt: round2(discAmt),
        taxable: round2(taxable),
        taxAmt: round2(taxAmt),
        lineTotal: round2(lineTotal)
      };
    });

    const rawGrand = mode === 'retail' ? (subtotal - discountTotal) : (taxableTotal + totalTax);
    const grandTotal = autoRoundOff ? Math.round(rawGrand) : round2(rawGrand);
    const roundOff = round2(grandTotal - rawGrand);

    const isInter = taxMode === 'inter';
    const cgst = isInter ? 0 : round2(totalTax / 2);
    const sgst = isInter ? 0 : round2(totalTax / 2);
    const igst = isInter ? round2(totalTax) : 0;

    return {
      items: computedItems,
      subtotal: round2(subtotal),
      discountTotal: round2(discountTotal),
      taxableTotal: round2(taxableTotal),
      cgst,
      sgst,
      igst,
      totalTax: round2(totalTax),
      roundOff,
      grandTotal
    };
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function fmtINR(n) {
    const val = Number(n) || 0;
    return '₹' + val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
        d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch (e) {
      return iso;
    }
  }

  function daysUntilExpiry(yyyyMm) {
    if (!yyyyMm) return 999;
    const parts = String(yyyyMm).split('-');
    if (parts.length < 2) return 999;
    const expDate = new Date(Number(parts[0]), Number(parts[1]), 0);
    return Math.ceil((expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  }

  function syncBillToSheets(state, bill) {
    const url = (state.rules && state.rules.sheetsWebhookUrl || '').trim();
    if (!url) return Promise.resolve({ skipped: true });
    const payload = {
      source: 'MEDIYODHA_POS',
      invoiceNo: bill.id,
      type: bill.type.toUpperCase(),
      date: bill.date,
      cashier: bill.cashier,
      customer: bill.customerName || 'Walk-in',
      phone: bill.customerPhone || '',
      partyGstin: bill.partyGstin || '',
      paymentMode: bill.paymentMode,
      itemCount: bill.items.length,
      taxableTotal: bill.taxableTotal,
      cgst: bill.cgst,
      sgst: bill.sgst,
      igst: bill.igst,
      grandTotal: bill.grandTotal,
      itemsSummary: bill.items.map(function (i) { return i.name + ' x' + i.qty; }).join('; ')
    };
    return fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload)
    }).then(function () { return { ok: true }; })
      .catch(function (err) { return { ok: false, error: String(err) }; });
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildPrintHtml(state, bill, format) {
    const s = state.store;
    const isThermal = format === 'thermal';
    const isB2B = bill.type === 'b2b';
    const rows = bill.items.map(function (it, idx) {
      const gross = it.qty * it.rate;
      const net = gross * (1 - (it.discPct || 0) / 100);
      const lineTotal = isB2B ? net * (1 + (it.gst || 0) / 100) : net;
      if (isThermal) {
        return '<tr><td style="padding:3px 0;font-weight:600">' + (idx + 1) + '. ' + escapeHtml(it.name) +
          '<br><span style="font-size:10px;color:#555">B:' + escapeHtml(it.batch || '-') + ' E:' + escapeHtml(it.expiry || '-') + ' | GST ' + it.gst + '%</span></td>' +
          '<td style="text-align:center">' + it.qty + (it.freeQty ? '+' + it.freeQty + 'F' : '') + '</td>' +
          '<td style="text-align:right">' + Number(it.rate).toFixed(2) + '</td>' +
          '<td style="text-align:right;font-weight:600">' + lineTotal.toFixed(2) + '</td></tr>';
      }
      return '<tr><td>' + (idx + 1) + '</td><td><strong>' + escapeHtml(it.name) + '</strong></td><td>' + escapeHtml(it.hsn || '3004') +
        '</td><td>' + escapeHtml(it.batch || '-') + '</td><td>' + escapeHtml(it.expiry || '-') +
        '</td><td style="text-align:center">' + it.qty + (it.freeQty ? ' +' + it.freeQty + 'F' : '') +
        '</td><td style="text-align:right">' + Number(it.rate).toFixed(2) +
        '</td><td style="text-align:right">' + Number(it.discPct || 0).toFixed(1) + '%</td>' +
        '<td style="text-align:right">' + it.gst + '%</td><td style="text-align:right;font-weight:600">' + lineTotal.toFixed(2) + '</td></tr>';
    }).join('');

    if (isThermal) {
      return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(bill.id) + '</title>' +
        '<style>@page{size:80mm auto;margin:0}body{font-family:"Courier New",monospace;width:74mm;margin:0 auto;padding:10px 6px;color:#111;font-size:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.c{text-align:center}.r{text-align:right}hr{border:none;border-top:1px dashed #333;margin:6px 0}table{width:100%;border-collapse:collapse;font-size:11px}th{border-bottom:1px dashed #333;text-align:left;padding-bottom:3px}@media print{html,body{margin:0 auto;padding:4mm 3mm;width:74mm}}</style></head><body>' +
        '<div class="c"><div style="font-size:16px;font-weight:700">' + escapeHtml(s.brandName) + '</div>' +
        '<div style="font-size:11px">' + escapeHtml(s.legalName) + '</div>' +
        '<div style="font-size:10px">' + escapeHtml(s.address) + '</div>' +
        '<div style="font-size:10px">Ph: ' + escapeHtml(s.phone) + ' | GSTIN: ' + escapeHtml(s.gstin) + '</div>' +
        '<div style="font-size:10px">DL: ' + escapeHtml(s.dlNo) + '</div></div><hr>' +
        '<div><strong>Inv:</strong> ' + escapeHtml(bill.id) + ' (' + (isB2B ? 'B2B GST' : 'RETAIL') + ')</div>' +
        '<div><strong>Date:</strong> ' + fmtDate(bill.date) + '</div>' +
        '<div><strong>' + (isB2B ? 'Party' : 'Patient') + ':</strong> ' + escapeHtml(bill.customerName || 'Walk-in') + (bill.customerPhone ? ' (' + escapeHtml(bill.customerPhone) + ')' : '') + '</div>' +
        (bill.partyGstin ? '<div><strong>Party GSTIN:</strong> ' + escapeHtml(bill.partyGstin) + '</div>' : '') +
        (bill.doctorName ? '<div><strong>Doctor:</strong> ' + escapeHtml(bill.doctorName) + '</div>' : '') +
        '<hr><table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Amt</th></tr></thead><tbody>' + rows + '</tbody></table><hr>' +
        '<table><tr><td>Subtotal</td><td class="r">' + bill.subtotal.toFixed(2) + '</td></tr>' +
        '<tr><td>Discount</td><td class="r">-' + bill.discountTotal.toFixed(2) + '</td></tr>' +
        (bill.igst > 0 ? '<tr><td>IGST</td><td class="r">' + bill.igst.toFixed(2) + '</td></tr>' : '<tr><td>CGST + SGST</td><td class="r">' + bill.cgst.toFixed(2) + ' + ' + bill.sgst.toFixed(2) + '</td></tr>') +
        (bill.roundOff ? '<tr><td>Round Off</td><td class="r">' + bill.roundOff.toFixed(2) + '</td></tr>' : '') +
        '<tr style="font-size:15px;font-weight:700;border-top:1px dashed #333"><td style="padding-top:4px">GRAND TOTAL</td><td class="r" style="padding-top:4px">₹' + bill.grandTotal.toFixed(2) + '</td></tr></table><hr>' +
        '<div class="c" style="font-size:11px">Mode: <strong>' + escapeHtml(bill.paymentMode) + '</strong> | Cashier: ' + escapeHtml(bill.cashier) + '</div>' +
        '<div class="c" style="font-size:10px;margin-top:6px">' + escapeHtml(s.invoiceFooter) + '</div></body></html>';
    }

    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(bill.id) + '</title>' +
      '<style>@page{size:A4;margin:10mm}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;margin:16px;font-size:13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.box{max-width:820px;margin:0 auto;border:1.5px solid #0f766e;border-radius:10px;overflow:hidden}.head{background:#0f766e;color:#fff;padding:18px 22px;display:flex;justify-content:space-between;align-items:flex-start}.meta{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px 22px;background:#f8fafc;border-bottom:1px solid #e2e8f0}table{width:100%;border-collapse:collapse;font-size:12px}th{background:#f1f5f9;color:#334155;text-align:left;padding:9px 10px;border-bottom:1px solid #cbd5e1}td{padding:8px 10px;border-bottom:1px solid #e2e8f0}.foot{display:flex;justify-content:space-between;padding:16px 22px;background:#f8fafc;align-items:flex-end}.sum{width:280px}.sum-row{display:flex;justify-content:space-between;padding:3px 0}.grand{font-size:18px;font-weight:800;color:#0f766e;border-top:2px solid #0f766e;padding-top:6px;margin-top:4px}@media print{body{margin:0}}</style></head><body>' +
      '<div class="box"><div class="head"><div><div style="font-size:22px;font-weight:800">' + escapeHtml(s.brandName) + '</div>' +
      '<div style="font-size:12px;opacity:0.92">' + escapeHtml(s.legalName) + ' · ' + escapeHtml(s.tmNote) + '</div>' +
      '<div style="font-size:11px;opacity:0.86;margin-top:4px">' + escapeHtml(s.address) + '</div>' +
      '<div style="font-size:11px;opacity:0.86">Ph: ' + escapeHtml(s.phone) + ' | Email: ' + escapeHtml(s.email) + '</div></div>' +
      '<div style="text-align:right"><div style="font-size:12px;font-weight:700;background:rgba(255,255,255,0.18);padding:4px 10px;border-radius:6px;display:inline-block">' + (isB2B ? 'TAX INVOICE (B2B AGENCY)' : 'RETAIL PHARMACY INVOICE') + '</div>' +
      '<div style="font-size:15px;font-weight:700;margin-top:6px">' + escapeHtml(bill.id) + '</div>' +
      '<div style="font-size:11px;opacity:0.9">GSTIN: ' + escapeHtml(s.gstin) + '</div>' +
      '<div style="font-size:11px;opacity:0.9">DL: ' + escapeHtml(s.dlNo) + '</div></div></div>' +
      '<div class="meta"><div><div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:700">' + (isB2B ? 'Billed To (Agency Party)' : 'Patient Details') + '</div>' +
      '<div style="font-size:15px;font-weight:700;margin-top:2px">' + escapeHtml(bill.customerName || 'Walk-in Customer') + '</div>' +
      '<div>Phone: ' + escapeHtml(bill.customerPhone || '-') + '</div>' +
      (bill.partyGstin ? '<div>GSTIN: <strong>' + escapeHtml(bill.partyGstin) + '</strong> | DL: ' + escapeHtml(bill.partyDl || '-') + '</div>' : '') +
      (bill.doctorName ? '<div>Prescribed By: ' + escapeHtml(bill.doctorName) + '</div>' : '') +
      '</div><div style="text-align:right"><div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:700">Invoice Info</div>' +
      '<div style="margin-top:2px">Date: <strong>' + fmtDate(bill.date) + '</strong></div>' +
      '<div>Payment: <strong>' + escapeHtml(bill.paymentMode) + '</strong> (' + escapeHtml(bill.status || 'PAID') + ')</div>' +
      '<div>Cashier: ' + escapeHtml(bill.cashier) + '</div></div></div>' +
      '<table><thead><tr><th>#</th><th>Medicine / Product</th><th>HSN</th><th>Batch</th><th>Exp</th><th style="text-align:center">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Disc</th><th style="text-align:right">GST</th><th style="text-align:right">Amount</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="foot"><div style="max-width:420px;font-size:11px;color:#475569"><div style="font-weight:700;color:#0f172a;margin-bottom:4px">Terms & Declaration</div><div>' + escapeHtml(s.invoiceFooter) + '</div><div style="margin-top:16px;font-weight:600;color:#0f172a">For ' + escapeHtml(s.legalName) + ' — Authorized Signatory</div></div>' +
      '<div class="sum"><div class="sum-row"><span>Subtotal</span><span>₹' + bill.subtotal.toFixed(2) + '</span></div>' +
      '<div class="sum-row"><span>Discount</span><span>-₹' + bill.discountTotal.toFixed(2) + '</span></div>' +
      '<div class="sum-row"><span>Taxable Value</span><span>₹' + bill.taxableTotal.toFixed(2) + '</span></div>' +
      (bill.igst > 0 ? '<div class="sum-row"><span>IGST</span><span>₹' + bill.igst.toFixed(2) + '</span></div>' : '<div class="sum-row"><span>CGST</span><span>₹' + bill.cgst.toFixed(2) + '</span></div><div class="sum-row"><span>SGST</span><span>₹' + bill.sgst.toFixed(2) + '</span></div>') +
      '<div class="sum-row"><span>Round Off</span><span>₹' + bill.roundOff.toFixed(2) + '</span></div>' +
      '<div class="sum-row grand"><span>Grand Total</span><span>₹' + bill.grandTotal.toFixed(2) + '</span></div></div></div></div></body></html>';
  }

  const APPS_SCRIPT_TEMPLATE = 'function doPost(e) {\n' +
    '  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();\n' +
    '  if (sheet.getLastRow() === 0) {\n' +
    '    sheet.appendRow(["Timestamp","Invoice No","Type","Customer/Party","Phone","Party GSTIN","Payment","Items","Taxable","CGST","SGST","IGST","Grand Total","Cashier","Summary"]);\n' +
    '  }\n' +
    '  var d = JSON.parse(e.postData.contents);\n' +
    '  sheet.appendRow([\n' +
    '    d.date, d.invoiceNo, d.type, d.customer, d.phone, d.partyGstin,\n' +
    '    d.paymentMode, d.itemCount, d.taxableTotal, d.cgst, d.sgst, d.igst,\n' +
    '    d.grandTotal, d.cashier, d.itemsSummary\n' +
    '  ]);\n' +
    '  return ContentService.createTextOutput(JSON.stringify({status:"ok"})).setMimeType(ContentService.MimeType.JSON);\n' +
    '}';

  global.MediyodhaPOS = {
    STORAGE_KEY,
    DEFAULT_STATE,
    loadState,
    saveState,
    subscribeSync,
    resetDemoData,
    computeBillTotals,
    round2,
    fmtINR,
    fmtDate,
    daysUntilExpiry,
    syncBillToSheets,
    buildPrintHtml,
    escapeHtml,
    APPS_SCRIPT_TEMPLATE
  };
})(window);
