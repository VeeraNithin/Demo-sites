/* ==========================================================================
   MEDIYODHA™ 3-Office Suite Core Engine (v3)
   Live-syncs: Pharmacy + Clinic + Medical Agency + Master Admin Panel
   Zero-reinstall live config, real SVG Barcodes, Google Sheets/Drive Backup
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'mediyodha_suite_v3';
  const CHANNEL_NAME = 'mediyodha_suite_sync_v3';

  const DEFAULT_STATE = {
    version: 3,
    updatedAt: new Date().toISOString(),
    store: {
      brandName: 'MEDIYODHA™',
      legalName: 'Mediyodha Health Care Pvt. Ltd.',
      tmNote: 'TM App #7868372 (Class 35)',
      gstin: '37AABCM4821K1Z5',
      dlNo: 'AP/KKD/20B/2026-1042 | 21B/2026-1043',
      address: 'Main Road, Kakinada, Andhra Pradesh - 533001',
      phone: '+91 94933 03939',
      email: 'mediyodha@gmail.com',
      upiId: 'mediyodha@upi',
      stateCode: '37',
      pharmacyPrefix: 'MY-PH-',
      clinicPrefix: 'MY-CL-',
      agencyPrefix: 'MY-AG-',
      nextPharmacyNo: 1007,
      nextClinicNo: 504,
      nextAgencyNo: 2004,
      nextTokenNo: 14,
      invoiceFooter: 'Get well soon! Medicines once sold will not be taken back without original invoice.',
      ngiBranding: 'Software by NGI · ngiai.me'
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
      sheetsWebhookUrl: '',
      driveBackupFolder: 'MEDIYODHA_BACKUPS / Auto Nightly 11:30 PM',
      lastBackupAt: new Date().toISOString()
    },
    offers: [
      { id: 'of1', name: 'Regular Pharmacy 5% Off', scope: 'pharmacy', discPct: 5, minBill: 0, active: true },
      { id: 'of2', name: 'Senior Citizen 10% Off', scope: 'pharmacy', discPct: 10, minBill: 200, active: true },
      { id: 'of3', name: 'Health Camp Flat 12% Off', scope: 'all', discPct: 12, minBill: 500, active: true },
      { id: 'of4', name: 'Agency Bulk Extra 2% Off', scope: 'agency', discPct: 12, minBill: 5000, active: true }
    ],
    doctors: [
      { id: 'd1', name: 'Dr. Rammurthy', qual: 'MBBS, MD (General Medicine)', dept: 'General Physician', fee: 300, followupFee: 150, room: 'Room 101', active: true },
      { id: 'd2', name: 'Dr. Priya Sharma', qual: 'MBBS, MS (OBG)', dept: 'Gynecology', fee: 400, followupFee: 200, room: 'Room 102', active: true },
      { id: 'd3', name: 'Dr. Suresh Reddy', qual: 'MBBS, D.Ortho', dept: 'Orthopedics', fee: 400, followupFee: 200, room: 'Room 103', active: true }
    ],
    clinicServices: [
      { id: 's1', name: 'Blood Sugar (RBS)', category: 'Lab', rate: 80, active: true },
      { id: 's2', name: 'ECG (12-Lead)', category: 'Diagnostics', rate: 250, active: true },
      { id: 's3', name: 'Nebulization', category: 'Procedure', rate: 120, active: true },
      { id: 's4', name: 'Wound Dressing', category: 'Procedure', rate: 150, active: true },
      { id: 's5', name: 'IM / IV Injection', category: 'Nursing', rate: 60, active: true },
      { id: 's6', name: 'CBC Blood Test', category: 'Lab', rate: 300, active: true }
    ],
    cashiers: [
      { id: 'c1', name: 'Siva Kumar', role: 'Pharmacy Counter', active: true },
      { id: 'c2', name: 'Anjali Devi', role: 'Clinic Desk', active: true },
      { id: 'c3', name: 'Raju Naidu', role: 'Agency Billing', active: true },
      { id: 'c4', name: 'Dr. Rammurthy', role: 'Owner / Admin', active: true }
    ],
    activeCashierId: 'c1',
    medicines: [
      { id: 'm1', barcode: 'MY8901001', name: 'Dolo 650mg Tablet', salt: 'Paracetamol 650mg', mfr: 'Micro Labs', hsn: '30049099', batch: 'DL26A14', expiry: '2028-04', rack: 'A-01', pack: '15 Tabs', mrp: 33.75, b2bRate: 24.50, purchaseRate: 21.00, gst: 12, stock: 240, fav: true },
      { id: 'm2', barcode: 'MY8901002', name: 'Augmentin 625 Duo', salt: 'Amoxycillin 500mg + Clavulanic Acid 125mg', mfr: 'GSK', hsn: '30041030', batch: 'AG26C09', expiry: '2027-09', rack: 'A-04', pack: '10 Tabs', mrp: 223.00, b2bRate: 168.00, purchaseRate: 152.00, gst: 12, stock: 95, fav: true },
      { id: 'm3', barcode: 'MY8901003', name: 'Pan-D Capsule PR', salt: 'Pantoprazole 40mg + Domperidone 30mg', mfr: 'Alkem', hsn: '30049099', batch: 'PD26F22', expiry: '2027-11', rack: 'B-02', pack: '15 Caps', mrp: 199.00, b2bRate: 146.00, purchaseRate: 130.00, gst: 12, stock: 160, fav: true },
      { id: 'm4', barcode: 'MY8901004', name: 'Azithral 500 Tablet', salt: 'Azithromycin 500mg', mfr: 'Alembic', hsn: '30042064', batch: 'AZ26D11', expiry: '2027-08', rack: 'A-06', pack: '5 Tabs', mrp: 132.00, b2bRate: 96.00, purchaseRate: 84.00, gst: 12, stock: 88, fav: true },
      { id: 'm5', barcode: 'MY8901005', name: 'Telma 40 Tablet', salt: 'Telmisartan 40mg', mfr: 'Glenmark', hsn: '30049099', batch: 'TM26B07', expiry: '2028-01', rack: 'C-01', pack: '15 Tabs', mrp: 248.00, b2bRate: 184.00, purchaseRate: 165.00, gst: 12, stock: 120, fav: false },
      { id: 'm6', barcode: 'MY8901006', name: 'Glycomet-GP 2 Tablet', salt: 'Glimepiride 2mg + Metformin 500mg', mfr: 'USV', hsn: '30049099', batch: 'GG26E18', expiry: '2027-10', rack: 'C-03', pack: '15 Tabs', mrp: 186.50, b2bRate: 139.00, purchaseRate: 124.00, gst: 12, stock: 74, fav: false },
      { id: 'm7', barcode: 'MY8901007', name: 'Allegra 120mg Tablet', salt: 'Fexofenadine 120mg', mfr: 'Sanofi', hsn: '30049099', batch: 'AL26A03', expiry: '2027-03', rack: 'B-05', pack: '10 Tabs', mrp: 215.00, b2bRate: 162.00, purchaseRate: 145.00, gst: 12, stock: 18, fav: false },
      { id: 'm8', barcode: 'MY8901008', name: 'Shelcal 500 Tablet', salt: 'Calcium 500mg + Vitamin D3 250IU', mfr: 'Torrent', hsn: '30045090', batch: 'SH26G04', expiry: '2028-02', rack: 'D-01', pack: '15 Tabs', mrp: 144.00, b2bRate: 105.00, purchaseRate: 92.00, gst: 12, stock: 150, fav: true },
      { id: 'm9', barcode: 'MY8901009', name: 'Ecosprin 75 Tablet', salt: 'Aspirin 75mg', mfr: 'USV', hsn: '30049099', batch: 'EC26C19', expiry: '2028-05', rack: 'C-02', pack: '14 Tabs', mrp: 5.50, b2bRate: 4.10, purchaseRate: 3.50, gst: 12, stock: 420, fav: false },
      { id: 'm10', barcode: 'MY8901010', name: 'Montair LC Tablet', salt: 'Montelukast 10mg + Levocetirizine 5mg', mfr: 'Cipla', hsn: '30049099', batch: 'ML26B12', expiry: '2027-02', rack: 'B-06', pack: '15 Tabs', mrp: 298.00, b2bRate: 224.00, purchaseRate: 202.00, gst: 12, stock: 22, fav: false },
      { id: 'm11', barcode: 'MY8901011', name: 'Thyronorm 50mcg', salt: 'Levothyroxine Sodium 50mcg', mfr: 'Abbott', hsn: '30043919', batch: 'TH26H01', expiry: '2028-03', rack: 'C-05', pack: '120 Tabs', mrp: 218.00, b2bRate: 164.00, purchaseRate: 148.00, gst: 5, stock: 64, fav: false },
      { id: 'm12', barcode: 'MY8901012', name: 'Omez 20 Capsule', salt: 'Omeprazole 20mg', mfr: 'Dr. Reddys', hsn: '30049099', batch: 'OM26D06', expiry: '2027-12', rack: 'B-01', pack: '20 Caps', mrp: 68.00, b2bRate: 49.00, purchaseRate: 42.00, gst: 12, stock: 190, fav: false },
      { id: 'm13', barcode: 'MY8901013', name: 'Becosules Z Capsule', salt: 'B-Complex + Vitamin C + Zinc', mfr: 'Pfizer', hsn: '30045090', batch: 'BZ26E15', expiry: '2028-01', rack: 'D-03', pack: '20 Caps', mrp: 54.60, b2bRate: 41.00, purchaseRate: 36.00, gst: 12, stock: 210, fav: true },
      { id: 'm14', barcode: 'MY8901014', name: 'Electral ORS Sachet', salt: 'WHO Oral Rehydration Salts', mfr: 'FDC', hsn: '30049099', batch: 'EL26F08', expiry: '2028-06', rack: 'E-02', pack: '21.8g', mrp: 22.50, b2bRate: 16.50, purchaseRate: 14.00, gst: 5, stock: 310, fav: true },
      { id: 'm15', barcode: 'MY8901015', name: 'Volini Pain Relief Gel', salt: 'Diclofenac + Methyl Salicylate', mfr: 'Sun Pharma', hsn: '30049099', batch: 'VL26C21', expiry: '2027-07', rack: 'E-05', pack: '30g Tube', mrp: 145.00, b2bRate: 108.00, purchaseRate: 95.00, gst: 12, stock: 46, fav: false },
      { id: 'm16', barcode: 'MY8901016', name: 'Accu-Chek Active Strips', salt: 'Blood Glucose Test Strips', mfr: 'Roche', hsn: '38220090', batch: 'AC26A27', expiry: '2027-06', rack: 'F-01', pack: '50 Strips', mrp: 1049.00, b2bRate: 830.00, purchaseRate: 760.00, gst: 12, stock: 19, fav: false }
    ],
    parties: [
      { id: 'p1', name: 'Sri Sai Medicals', gstin: '37AAHFS3291L1Z8', dlNo: 'AP/KKD/20B/4412', phone: '9848123456', city: 'Kakinada', stateCode: '37', creditLimit: 100000, balance: 14200 },
      { id: 'p2', name: 'Godavari Pharma Distributors', gstin: '37AABCG9812D1Z2', dlNo: 'AP/KKD/20B/3109', phone: '9440198765', city: 'Kakinada', stateCode: '37', creditLimit: 250000, balance: 32500 },
      { id: 'p3', name: 'Lakshmi Nursing Home Pharmacy', gstin: '37AADCL7741M1Z4', dlNo: 'AP/EG/20B/2188', phone: '9989045612', city: 'Samalkot', stateCode: '37', creditLimit: 150000, balance: 0 },
      { id: 'p4', name: 'City Care Hospital Pharmacy', gstin: '37AAFCC5512N1Z9', dlNo: 'AP/RJY/20B/8821', phone: '9701234987', city: 'Rajahmundry', stateCode: '37', creditLimit: 200000, balance: 18900 },
      { id: 'p5', name: 'Deccan Medicos (Telangana)', gstin: '36AABCD4410K1Z1', dlNo: 'TS/HYD/20B/6614', phone: '9000188221', city: 'Hyderabad', stateCode: '36', creditLimit: 300000, balance: 0 }
    ],
    purchaseReceipts: [
      {
        id: 'PR-2026-01',
        supplier: 'Sri Venkateswara Pharma Stockists, Vijayawada',
        invoiceNo: 'SVP/26-27/8841',
        date: new Date(Date.now() - 86400000).toISOString(),
        itemCount: 4,
        totalValue: 18420,
        source: 'Scanned Purchase Bill',
        driveStatus: 'Backed up to Drive'
      }
    ],
    bills: [
      {
        id: 'MY-PH-1005', office: 'pharmacy', type: 'retail',
        date: new Date(Date.now() - 3600000 * 3).toISOString(),
        cashier: 'Siva Kumar', customerName: 'Ramesh Babu', customerPhone: '9848011223', doctorName: 'Dr. Rammurthy',
        partyId: null, partyGstin: '', partyDl: '', taxMode: 'intra', paymentMode: 'UPI', offerName: 'Regular Pharmacy 5% Off',
        items: [
          { medId: 'm1', name: 'Dolo 650mg Tablet', hsn: '30049099', batch: 'DL26A14', expiry: '2028-04', qty: 2, freeQty: 0, rate: 33.75, discPct: 5, gst: 12 },
          { medId: 'm3', name: 'Pan-D Capsule PR', hsn: '30049099', batch: 'PD26F22', expiry: '2027-11', qty: 1, freeQty: 0, rate: 199.00, discPct: 5, gst: 12 }
        ],
        subtotal: 266.50, discountTotal: 13.33, taxableTotal: 226.04, cgst: 13.56, sgst: 13.56, igst: 0, roundOff: -0.16, grandTotal: 253.00, status: 'PAID'
      },
      {
        id: 'MY-CL-503', office: 'clinic', type: 'clinic', tokenNo: 13,
        date: new Date(Date.now() - 3600000 * 2).toISOString(),
        cashier: 'Anjali Devi', customerName: 'Lakshmi Narayana', customerPhone: '9866123987', ageSex: '52 / M',
        doctorId: 'd1', doctorName: 'Dr. Rammurthy', doctorDept: 'General Physician', visitType: 'New Consultation',
        paymentMode: 'Cash', vitals: 'BP: 130/84 · Temp: 99.1°F · Wt: 72kg', diagnosis: 'Viral Fever & Mild Gastritis',
        items: [
          { name: 'Consultation — Dr. Rammurthy (New)', qty: 1, rate: 300, lineTotal: 300 },
          { name: 'Blood Sugar (RBS)', qty: 1, rate: 80, lineTotal: 80 }
        ],
        rxList: [
          { name: 'Dolo 650mg Tablet', dose: '1-0-1', days: '3 Days', timing: 'After Food' },
          { name: 'Pan-D Capsule PR', dose: '1-0-0', days: '5 Days', timing: 'Before Breakfast' }
        ],
        subtotal: 380, discountTotal: 0, taxableTotal: 380, cgst: 0, sgst: 0, igst: 0, roundOff: 0, grandTotal: 380, status: 'PAID'
      },
      {
        id: 'MY-AG-2003', office: 'agency', type: 'b2b',
        date: new Date(Date.now() - 3600000 * 1.5).toISOString(),
        cashier: 'Raju Naidu', customerName: 'Sri Sai Medicals', customerPhone: '9848123456', doctorName: '',
        partyId: 'p1', partyGstin: '37AAHFS3291L1Z8', partyDl: 'AP/KKD/20B/4412', taxMode: 'intra', paymentMode: 'Credit',
        items: [
          { medId: 'm2', name: 'Augmentin 625 Duo', hsn: '30041030', batch: 'AG26C09', expiry: '2027-09', qty: 20, freeQty: 2, rate: 168.00, discPct: 10, gst: 12 },
          { medId: 'm4', name: 'Azithral 500 Tablet', hsn: '30042064', batch: 'AZ26D11', expiry: '2027-08', qty: 30, freeQty: 3, rate: 96.00, discPct: 10, gst: 12 }
        ],
        subtotal: 6240.00, discountTotal: 624.00, taxableTotal: 5616.00, cgst: 336.96, sgst: 336.96, igst: 0, roundOff: 0.08, grandTotal: 6290.00, status: 'CREDIT'
      }
    ],
    auditLog: [
      { ts: new Date(Date.now() - 3600000 * 4).toISOString(), actor: 'System', office: 'Admin', action: 'Initialized MEDIYODHA™ 3-Office Suite with auto-backup protection' }
    ]
  };

  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') bc = new BroadcastChannel(CHANNEL_NAME);
  } catch (e) { bc = null; }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = clone(DEFAULT_STATE);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const p = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...p,
        store: { ...DEFAULT_STATE.store, ...(p.store || {}) },
        rules: { ...DEFAULT_STATE.rules, ...(p.rules || {}) },
        offers: Array.isArray(p.offers) ? p.offers : clone(DEFAULT_STATE.offers),
        doctors: Array.isArray(p.doctors) ? p.doctors : clone(DEFAULT_STATE.doctors),
        clinicServices: Array.isArray(p.clinicServices) ? p.clinicServices : clone(DEFAULT_STATE.clinicServices),
        purchaseReceipts: Array.isArray(p.purchaseReceipts) ? p.purchaseReceipts : clone(DEFAULT_STATE.purchaseReceipts),
        auditLog: Array.isArray(p.auditLog) ? p.auditLog : clone(DEFAULT_STATE.auditLog)
      };
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(state, sourceTag) {
    state.updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (bc) {
      try { bc.postMessage({ type: 'STATE_UPDATED', source: sourceTag || 'app', updatedAt: state.updatedAt }); } catch (e) {}
    }
    return state;
  }

  function addAudit(state, office, actor, action) {
    if (!Array.isArray(state.auditLog)) state.auditLog = [];
    state.auditLog.unshift({ ts: new Date().toISOString(), office, actor: actor || 'Admin', action });
    if (state.auditLog.length > 250) state.auditLog.length = 250;
  }

  function subscribeSync(callback) {
    if (bc) {
      bc.onmessage = function (ev) {
        if (ev.data && ev.data.type === 'STATE_UPDATED') callback(loadState(), ev.data.source);
      };
    }
    window.addEventListener('storage', function (ev) {
      if (ev.key === STORAGE_KEY) callback(loadState(), 'storage');
    });
  }

  function resetDemoData() {
    const fresh = clone(DEFAULT_STATE);
    saveState(fresh, 'reset');
    return fresh;
  }

  function round2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function fmtINR(n) { return '₹' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fmtDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
        d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch (e) { return iso; }
  }

  function daysUntilExpiry(yyyyMm) {
    if (!yyyyMm) return 999;
    const parts = String(yyyyMm).split('-');
    if (parts.length < 2) return 999;
    const expDate = new Date(Number(parts[0]), Number(parts[1]), 0);
    return Math.ceil((expDate.getTime() - Date.now()) / 86400000);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function nextBarcode(state) {
    let maxNum = 8901000;
    (state.medicines || []).forEach(function (m) {
      const match = String(m.barcode || '').match(/(\d+)$/);
      if (match) {
        const n = Number(match[1]);
        if (n > maxNum) maxNum = n;
      }
    });
    return 'MY' + (maxNum + 1);
  }

  /* Crisp Scannable Code-39 SVG Barcode Generator (Zero external CDN needed) */
  const CODE39 = {
    '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw',
    '5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
    'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn',
    'F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
    'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn',
    'P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
    'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn',
    'Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn'
  };

  function renderBarcodeSvg(code, height) {
    const h = height || 40;
    const clean = '*' + String(code || 'MY8901001').toUpperCase().replace(/[^0-9A-Z\-\. ]/g, '') + '*';
    let x = 6;
    let rects = '';
    for (let i = 0; i < clean.length; i++) {
      const pat = CODE39[clean[i]] || CODE39['0'];
      for (let j = 0; j < pat.length; j++) {
        const w = pat[j] === 'w' ? 3 : 1;
        if (j % 2 === 0) rects += '<rect x="' + x + '" y="0" width="' + w + '" height="' + h + '" fill="#000"/>';
        x += w;
      }
      x += 2;
    }
    const totalW = x + 4;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + totalW + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none">' + rects + '</svg>';
  }

  function playBeep(ok) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = ok === false ? 280 : 1040;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(function () { osc.stop(); ctx.close(); }, ok === false ? 180 : 85);
    } catch (e) {}
  }

  /* Global USB Hardware Barcode Scanner Listener (<55ms inter-keystroke detection) */
  function attachHardwareScanner(onScan) {
    let buf = '';
    let lastTime = 0;
    document.addEventListener('keydown', function (e) {
      const now = Date.now();
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (e.key === 'Enter' && buf.length >= 4 && (now - lastTime) < 120) {
        const code = buf.trim();
        buf = '';
        if (tag !== 'textarea') {
          e.preventDefault();
          onScan(code);
        }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (now - lastTime > 65) buf = '';
        buf += e.key;
        lastTime = now;
      } else if (e.key !== 'Shift') {
        buf = '';
      }
    });
  }

  function computeBillTotals(items, mode, taxMode, autoRoundOff) {
    let subtotal = 0, discountTotal = 0, taxableTotal = 0, totalTax = 0;
    const computedItems = items.map(function (it) {
      const qty = Math.max(0, Number(it.qty) || 0);
      const rate = Math.max(0, Number(it.rate) || 0);
      const discPct = Math.max(0, Math.min(100, Number(it.discPct) || 0));
      const gst = Math.max(0, Number(it.gst) || 0);
      const gross = qty * rate;
      const discAmt = gross * (discPct / 100);
      const afterDisc = gross - discAmt;
      let taxable = 0, taxAmt = 0, lineTotal = 0;
      if (mode === 'retail') {
        taxable = afterDisc / (1 + gst / 100);
        taxAmt = afterDisc - taxable;
        lineTotal = afterDisc;
      } else {
        taxable = afterDisc;
        taxAmt = taxable * (gst / 100);
        lineTotal = taxable + taxAmt;
      }
      subtotal += gross; discountTotal += discAmt; taxableTotal += taxable; totalTax += taxAmt;
      return { ...it, qty, rate, discPct, gst, gross: round2(gross), discAmt: round2(discAmt), taxable: round2(taxable), taxAmt: round2(taxAmt), lineTotal: round2(lineTotal) };
    });
    const rawGrand = mode === 'retail' ? (subtotal - discountTotal) : (taxableTotal + totalTax);
    const grandTotal = autoRoundOff ? Math.round(rawGrand) : round2(rawGrand);
    const roundOff = round2(grandTotal - rawGrand);
    const isInter = taxMode === 'inter';
    return {
      items: computedItems, subtotal: round2(subtotal), discountTotal: round2(discountTotal), taxableTotal: round2(taxableTotal),
      cgst: isInter ? 0 : round2(totalTax / 2), sgst: isInter ? 0 : round2(totalTax / 2), igst: isInter ? round2(totalTax) : 0,
      totalTax: round2(totalTax), roundOff, grandTotal
    };
  }

  function syncToGoogleSheets(state, eventType, payload) {
    const url = (state.rules && state.rules.sheetsWebhookUrl || '').trim();
    if (!url) return Promise.resolve({ skipped: true });
    return fetch(url, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ source: 'MEDIYODHA_SUITE_V3', eventType, timestamp: new Date().toISOString(), data: payload })
    }).then(function () { return { ok: true }; }).catch(function (e) { return { ok: false, error: String(e) }; });
  }

  /* Subtle tiny NGI branding footer for all printed outputs */
  function ngiTinyFooter(state) {
    const txt = (state.store && state.store.ngiBranding) || 'Software by NGI · ngiai.me';
    return '<div style="text-align:center;font-size:8px;color:#888;letter-spacing:0.03em;margin-top:8px;padding-top:4px;border-top:0.5px dotted #ccc">' + escapeHtml(txt) + '</div>';
  }

  /* Pharmacy / Agency Invoice Print HTML */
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
        '<div><strong>Inv:</strong> ' + escapeHtml(bill.id) + ' (' + (isB2B ? 'AGENCY B2B' : 'PHARMACY') + ')</div>' +
        '<div><strong>Date:</strong> ' + fmtDate(bill.date) + '</div>' +
        '<div><strong>' + (isB2B ? 'Party' : 'Patient') + ':</strong> ' + escapeHtml(bill.customerName || 'Walk-in') + (bill.customerPhone ? ' (' + escapeHtml(bill.customerPhone) + ')' : '') + '</div>' +
        (bill.partyGstin ? '<div><strong>Party GSTIN:</strong> ' + escapeHtml(bill.partyGstin) + '</div>' : '') +
        (bill.doctorName ? '<div><strong>Doctor:</strong> ' + escapeHtml(bill.doctorName) + '</div>' : '') +
        (bill.offerName ? '<div><strong>Offer:</strong> ' + escapeHtml(bill.offerName) + '</div>' : '') +
        '<hr><table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Amt</th></tr></thead><tbody>' + rows + '</tbody></table><hr>' +
        '<table><tr><td>Subtotal</td><td class="r">' + bill.subtotal.toFixed(2) + '</td></tr>' +
        '<tr><td>Discount</td><td class="r">-' + bill.discountTotal.toFixed(2) + '</td></tr>' +
        (bill.igst > 0 ? '<tr><td>IGST</td><td class="r">' + bill.igst.toFixed(2) + '</td></tr>' : '<tr><td>CGST + SGST</td><td class="r">' + bill.cgst.toFixed(2) + ' + ' + bill.sgst.toFixed(2) + '</td></tr>') +
        (bill.roundOff ? '<tr><td>Round Off</td><td class="r">' + bill.roundOff.toFixed(2) + '</td></tr>' : '') +
        '<tr style="font-size:15px;font-weight:700;border-top:1px dashed #333"><td style="padding-top:4px">GRAND TOTAL</td><td class="r" style="padding-top:4px">₹' + bill.grandTotal.toFixed(2) + '</td></tr></table><hr>' +
        '<div class="c" style="font-size:11px">Mode: <strong>' + escapeHtml(bill.paymentMode) + '</strong> | Cashier: ' + escapeHtml(bill.cashier) + '</div>' +
        '<div class="c" style="font-size:10px;margin-top:5px">' + escapeHtml(s.invoiceFooter) + '</div>' +
        ngiTinyFooter(state) + '</body></html>';
    }

    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(bill.id) + '</title>' +
      '<style>@page{size:A4;margin:10mm}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;margin:14px;font-size:13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.box{max-width:820px;margin:0 auto;border:1.5px solid #0f766e;border-radius:10px;overflow:hidden}.head{background:#0f766e;color:#fff;padding:18px 22px;display:flex;justify-content:space-between;align-items:flex-start}.meta{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px 22px;background:#f8fafc;border-bottom:1px solid #e2e8f0}table{width:100%;border-collapse:collapse;font-size:12px}th{background:#f1f5f9;color:#334155;text-align:left;padding:9px 10px;border-bottom:1px solid #cbd5e1}td{padding:8px 10px;border-bottom:1px solid #e2e8f0}.foot{display:flex;justify-content:space-between;padding:16px 22px;background:#f8fafc;align-items:flex-end}.sum{width:280px}.sum-row{display:flex;justify-content:space-between;padding:3px 0}.grand{font-size:18px;font-weight:800;color:#0f766e;border-top:2px solid #0f766e;padding-top:6px;margin-top:4px}@media print{body{margin:0}}</style></head><body>' +
      '<div class="box"><div class="head"><div><div style="font-size:22px;font-weight:800">' + escapeHtml(s.brandName) + '</div>' +
      '<div style="font-size:12px;opacity:0.92">' + escapeHtml(s.legalName) + ' · ' + escapeHtml(s.tmNote) + '</div>' +
      '<div style="font-size:11px;opacity:0.86;margin-top:4px">' + escapeHtml(s.address) + '</div>' +
      '<div style="font-size:11px;opacity:0.86">Ph: ' + escapeHtml(s.phone) + ' | Email: ' + escapeHtml(s.email) + '</div></div>' +
      '<div style="text-align:right"><div style="font-size:12px;font-weight:700;background:rgba(255,255,255,0.18);padding:4px 10px;border-radius:6px;display:inline-block">' + (isB2B ? 'TAX INVOICE — MEDICAL AGENCY' : 'PHARMACY RETAIL INVOICE') + '</div>' +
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
      '<div class="sum-row grand"><span>Grand Total</span><span>₹' + bill.grandTotal.toFixed(2) + '</span></div></div></div></div>' +
      ngiTinyFooter(state) + '</body></html>';
  }

  /* Clinic OP Receipt + Rx Prescription Print HTML */
  function buildClinicPrintHtml(state, bill, printKind) {
    const s = state.store;
    const isRx = printKind === 'rx';
    const itemRows = (bill.items || []).map(function (it, i) {
      return '<tr><td>' + (i + 1) + '</td><td><strong>' + escapeHtml(it.name) + '</strong></td><td style="text-align:center">' + it.qty + '</td><td style="text-align:right">₹' + Number(it.lineTotal || it.rate).toFixed(2) + '</td></tr>';
    }).join('');
    const rxRows = (bill.rxList || []).map(function (r, i) {
      return '<tr><td>' + (i + 1) + '</td><td><strong>' + escapeHtml(r.name) + '</strong></td><td>' + escapeHtml(r.dose) + '</td><td>' + escapeHtml(r.days) + '</td><td>' + escapeHtml(r.timing) + '</td></tr>';
    }).join('');

    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(bill.id) + '</title>' +
      '<style>@page{size:A4;margin:10mm}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;margin:14px;font-size:13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.box{max-width:780px;margin:0 auto;border:1.5px solid #0369a1;border-radius:10px;overflow:hidden}.head{background:#0369a1;color:#fff;padding:16px 22px;display:flex;justify-content:space-between}.meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:14px 22px;background:#f8fafc;border-bottom:1px solid #e2e8f0}.sec{padding:14px 22px}table{width:100%;border-collapse:collapse;font-size:12.5px}th{background:#f1f5f9;text-align:left;padding:8px 10px;border-bottom:1px solid #cbd5e1}td{padding:8px 10px;border-bottom:1px solid #e2e8f0}@media print{body{margin:0}}</style></head><body>' +
      '<div class="box"><div class="head"><div><div style="font-size:21px;font-weight:800">' + escapeHtml(s.brandName) + ' CLINIC</div>' +
      '<div style="font-size:12px;opacity:0.92">' + escapeHtml(s.legalName) + '</div>' +
      '<div style="font-size:11px;opacity:0.86;margin-top:3px">' + escapeHtml(s.address) + ' · Ph: ' + escapeHtml(s.phone) + '</div></div>' +
      '<div style="text-align:right"><div style="font-size:12px;font-weight:700;background:rgba(255,255,255,0.2);padding:4px 10px;border-radius:6px;display:inline-block">' + (isRx ? 'OP PRESCRIPTION (Rx)' : 'OP CONSULTATION RECEIPT') + '</div>' +
      '<div style="font-size:15px;font-weight:800;margin-top:6px">Token #' + escapeHtml(bill.tokenNo || '-') + ' · ' + escapeHtml(bill.id) + '</div>' +
      '<div style="font-size:11px;opacity:0.9">' + fmtDate(bill.date) + '</div></div></div>' +
      '<div class="meta"><div><div style="font-size:11px;color:#64748b;font-weight:700;text-transform:uppercase">Patient</div>' +
      '<div style="font-size:15px;font-weight:700">' + escapeHtml(bill.customerName) + (bill.ageSex ? ' (' + escapeHtml(bill.ageSex) + ')' : '') + '</div>' +
      '<div>Phone: ' + escapeHtml(bill.customerPhone || '-') + '</div>' +
      (bill.vitals ? '<div style="margin-top:4px;font-size:12px;color:#334155"><strong>Vitals:</strong> ' + escapeHtml(bill.vitals) + '</div>' : '') + '</div>' +
      '<div style="text-align:right"><div style="font-size:11px;color:#64748b;font-weight:700;text-transform:uppercase">Consulting Doctor</div>' +
      '<div style="font-size:15px;font-weight:700">' + escapeHtml(bill.doctorName) + '</div>' +
      '<div style="font-size:12px;color:#475569">' + escapeHtml(bill.doctorDept || '') + ' · ' + escapeHtml(bill.visitType || 'OP Visit') + '</div></div></div>' +
      (isRx ? ('<div class="sec">' + (bill.diagnosis ? '<div style="margin-bottom:12px;padding:10px 12px;background:#f0f9ff;border-left:3px solid #0369a1;border-radius:6px"><strong>Clinical Notes / Diagnosis:</strong> ' + escapeHtml(bill.diagnosis) + '</div>' : '') +
        '<div style="font-size:18px;font-weight:800;color:#0369a1;margin-bottom:8px">℞ Prescribed Medicines</div>' +
        (rxRows ? '<table><thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Duration</th><th>Instructions</th></tr></thead><tbody>' + rxRows + '</tbody></table>' : '<div style="height:220px;border:1px dashed #cbd5e1;border-radius:8px;padding:14px;color:#94a3b8">Doctor Rx Space</div>') +
        '<div style="margin-top:42px;text-align:right;font-weight:700">' + escapeHtml(bill.doctorName) + '<br><span style="font-weight:500;font-size:11px;color:#64748b">Signature &amp; Stamp</span></div></div>')
      : ('<div class="sec"><table><thead><tr><th>#</th><th>Consultation / Clinic Service</th><th style="text-align:center">Qty</th><th style="text-align:right">Amount</th></tr></thead><tbody>' + itemRows + '</tbody></table>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:12px;border-top:2px solid #0369a1">' +
        '<div style="font-size:12px;color:#475569">Payment Mode: <strong>' + escapeHtml(bill.paymentMode) + '</strong> · Desk: ' + escapeHtml(bill.cashier) + '</div>' +
        '<div style="font-size:20px;font-weight:800;color:#0369a1">Total Paid: ₹' + Number(bill.grandTotal).toFixed(2) + '</div></div></div>')) +
      '</div>' + ngiTinyFooter(state) + '</body></html>';
  }

  /* Barcode Sticker Sheet Print HTML (Admin Panel) */
  function buildBarcodeSheetHtml(state, list) {
    const s = state.store;
    const labels = [];
    list.forEach(function (item) {
      const copies = Math.max(1, Math.min(40, Number(item.copies) || 1));
      for (let c = 0; c < copies; c++) {
        labels.push('<div class="lbl"><div class="b">' + escapeHtml(s.brandName) + '</div>' +
          '<div class="n">' + escapeHtml(item.name) + '</div>' +
          '<div class="svg">' + renderBarcodeSvg(item.barcode, 34) + '</div>' +
          '<div class="code">' + escapeHtml(item.barcode) + '</div>' +
          '<div class="m"><span>MRP ₹' + Number(item.mrp).toFixed(2) + '</span><span>B:' + escapeHtml(item.batch) + ' E:' + escapeHtml(item.expiry) + '</span></div></div>');
      }
    });
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>MEDIYODHA Barcode Labels</title>' +
      '<style>@page{size:A4;margin:8mm}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin:0;color:#000}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px}.lbl{border:1px dashed #94a3b8;border-radius:6px;padding:7px 8px;page-break-inside:avoid;background:#fff}.b{font-size:9px;font-weight:800;letter-spacing:0.04em;text-align:center}.n{font-size:10.5px;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:2px 0 4px}.svg{padding:0 4px}.code{font-family:"Courier New",monospace;font-size:10px;font-weight:700;text-align:center;letter-spacing:0.08em;margin-top:2px}.m{display:flex;justify-content:space-between;font-size:9px;font-weight:700;margin-top:3px;border-top:0.5px solid #cbd5e1;padding-top:2px}@media print{.lbl{border:0.5px solid #e2e8f0}}</style></head><body>' +
      '<div class="grid">' + labels.join('') + '</div>' + ngiTinyFooter(state) + '</body></html>';
  }

  const APPS_SCRIPT_TEMPLATE =
`// MEDIYODHA™ 3-Office Google Sheets + Google Drive + Auto Nightly Backup Script
// Deploy as Web App (Execute as: Me | Who has access: Anyone)
// Add Time-Driven Trigger on nightlyImmutableBackup() -> Every day 11:30 PM

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var payload = JSON.parse(e.postData.contents);
  var type = payload.eventType || 'BILL';
  var d = payload.data || {};

  var sheetName = type === 'PURCHASE' ? 'Purchase_Receipts'
                : type === 'STOCK'    ? 'Live_Inventory'
                : type === 'CONFIG'   ? 'Admin_Config'
                : (d.office === 'clinic' ? 'Clinic_OP_Bills' : d.office === 'agency' ? 'Agency_B2B_Bills' : 'Pharmacy_Bills');

  var sh = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  if (sh.getLastRow() === 0) {
    sh.appendRow(['Timestamp', 'Event', 'ID / Ref', 'Customer / Party / Supplier', 'Phone', 'Total ₹', 'Mode', 'Cashier / Doctor', 'Raw JSON Backup']);
  }
  sh.appendRow([new Date().toISOString(), type, d.id || d.invoiceNo || '-', d.customerName || d.supplier || '-', d.customerPhone || '', d.grandTotal || d.totalValue || 0, d.paymentMode || '', d.cashier || d.doctorName || '', JSON.stringify(d)]);

  // Append-Only Permanent Audit Trail (Never Delete)
  var audit = ss.getSheetByName('Audit_Log') || ss.insertSheet('Audit_Log');
  if (audit.getLastRow() === 0) audit.appendRow(['Timestamp', 'EventType', 'RefID', 'SnapshotJSON']);
  audit.appendRow([new Date().toISOString(), type, d.id || '-', JSON.stringify(d)]);

  return ContentService.createTextOutput(JSON.stringify({ status: 'ok', sheet: sheetName })).setMimeType(ContentService.MimeType.JSON);
}

// Run automatically every night at 11:30 PM via Apps Script Triggers
function nightlyImmutableBackup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rootFolders = DriveApp.getFoldersByName('MEDIYODHA_BACKUPS');
  var root = rootFolders.hasNext() ? rootFolders.next() : DriveApp.createFolder('MEDIYODHA_BACKUPS');
  var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd_HHmm');
  DriveApp.getFileById(ss.getId()).makeCopy('MEDIYODHA_BACKUP_' + stamp, root);
}`;

  global.MediyodhaSuite = {
    STORAGE_KEY, DEFAULT_STATE, loadState, saveState, addAudit, subscribeSync, resetDemoData,
    round2, fmtINR, fmtDate, daysUntilExpiry, escapeHtml, nextBarcode, renderBarcodeSvg,
    playBeep, attachHardwareScanner, computeBillTotals, syncToGoogleSheets,
    buildPrintHtml, buildClinicPrintHtml, buildBarcodeSheetHtml, APPS_SCRIPT_TEMPLATE
  };
})(window);
