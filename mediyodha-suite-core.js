/* ==========================================================================
   MEDIYODHA™ 3-Office Healthcare Software Suite — Core Engine (v4 Production)
   Live-syncs: Pharmacy + Clinic + Medical Agency + Master Admin Control
   Zero-reinstall live config, Code-39 Barcodes, Auto ITR & GST Filing Engine
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'mediyodha_suite_v4';
  const CHANNEL_NAME = 'mediyodha_suite_sync_v4';

  const DEFAULT_STATE = {
    version: 4,
    updatedAt: new Date().toISOString(),
    store: {
      brandName: 'MEDIYODHA™',
      legalName: 'Mediyodha Health Care Pvt. Ltd.',
      tmNote: 'TM App #7868372 (Class 35)',
      pan: 'AABCM4821K',
      cin: 'U85110AP2026PTC124891',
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
      nextPharmacyNo: 1001,
      nextClinicNo: 501,
      nextAgencyNo: 2001,
      nextTokenNo: 1,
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
      aiProvider: 'gemini',
      aiApiKey: '',
      aiModel: 'gemini-2.5-flash',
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
      { id: 'p1', name: 'Sri Sai Medicals', gstin: '37AAHFS3291L1Z8', dlNo: 'AP/KKD/20B/4412', phone: '9848123456', city: 'Kakinada', stateCode: '37', creditLimit: 100000, balance: 0 },
      { id: 'p2', name: 'Godavari Pharma Distributors', gstin: '37AABCG9812D1Z2', dlNo: 'AP/KKD/20B/3109', phone: '9440198765', city: 'Kakinada', stateCode: '37', creditLimit: 250000, balance: 0 },
      { id: 'p3', name: 'Lakshmi Nursing Home Pharmacy', gstin: '37AADCL7741M1Z4', dlNo: 'AP/EG/20B/2188', phone: '9989045612', city: 'Samalkot', stateCode: '37', creditLimit: 150000, balance: 0 },
      { id: 'p4', name: 'City Care Hospital Pharmacy', gstin: '37AAFCC5512N1Z9', dlNo: 'AP/RJY/20B/8821', phone: '9701234987', city: 'Rajahmundry', stateCode: '37', creditLimit: 200000, balance: 0 },
      { id: 'p5', name: 'Deccan Medicos (Telangana)', gstin: '36AABCD4410K1Z1', dlNo: 'TS/HYD/20B/6614', phone: '9000188221', city: 'Hyderabad', stateCode: '36', creditLimit: 300000, balance: 0 }
    ],
    purchaseReceipts: [],
    expenses: [],
    bills: [],
    auditLog: [
      { ts: new Date().toISOString(), actor: 'System', office: 'Admin', action: 'Initialized MEDIYODHA™ 3-Office Production Suite' }
    ]
  };

  let bc = null;
  try { if (typeof BroadcastChannel !== 'undefined') bc = new BroadcastChannel(CHANNEL_NAME); } catch (e) { bc = null; }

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
        purchaseReceipts: Array.isArray(p.purchaseReceipts) ? p.purchaseReceipts : [],
        expenses: Array.isArray(p.expenses) ? p.expenses : [],
        bills: Array.isArray(p.bills) ? p.bills : [],
        auditLog: Array.isArray(p.auditLog) ? p.auditLog : clone(DEFAULT_STATE.auditLog)
      };
    } catch (e) { return clone(DEFAULT_STATE); }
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
    if (state.auditLog.length > 300) state.auditLog.length = 300;
  }

  function subscribeSync(callback) {
    let lastTs = '';
    function fire(src) {
      const st = loadState();
      if (st.updatedAt && st.updatedAt === lastTs) return;
      lastTs = st.updatedAt || '';
      callback(st, src);
    }
    if (bc) bc.onmessage = function (ev) { if (ev.data && ev.data.type === 'STATE_UPDATED') fire(ev.data.source); };
    window.addEventListener('storage', function (ev) { if (ev.key === STORAGE_KEY) fire('storage'); });
  }

  function resetFactoryLedger() {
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
    } catch (e) { return iso || '-'; }
  }
  function daysUntilExpiry(yyyyMm) {
    if (!yyyyMm) return 999;
    const parts = String(yyyyMm).split('-');
    if (parts.length < 2) return 999;
    const expDate = new Date(Number(parts[0]), Number(parts[1]), 0);
    return Math.ceil((expDate.getTime() - Date.now()) / 86400000);
  }
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function nextBarcode(state) {
    let maxNum = 8901000;
    (state.medicines || []).forEach(function (m) {
      const match = String(m.barcode || '').match(/(\d+)$/);
      if (match) { const n = Number(match[1]); if (n > maxNum) maxNum = n; }
    });
    return 'MY' + (maxNum + 1);
  }

  /* True ISO/IEC 15417 Code-128B Vector Barcode Engine (Modulo-103 Checksum + 12-Module Quiet Zones) */
  const CODE128 = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function renderBarcodeSvg(code, height) {
    const h = Math.max(42, Number(height) || 48);
    const raw = String(code || 'MY8901001').trim().replace(/[^\x20-\x7E]/g, '');
    const text = raw || 'MY8901001';
    const codes = [104]; // START B
    let checksum = 104;
    for (let i = 0; i < text.length; i++) {
      const val = text.charCodeAt(i) - 32;
      if (val >= 0 && val <= 94) {
        codes.push(val);
        checksum += val * (i + 1);
      }
    }
    codes.push(checksum % 103);
    codes.push(106); // STOP

    const modW = 2; // 2px per narrow module for sharp high-DPI & camera scanning
    const quiet = 12 * modW;
    let x = quiet, rects = '';
    for (let i = 0; i < codes.length; i++) {
      const pat = CODE128[codes[i]] || CODE128[0];
      for (let j = 0; j < pat.length; j++) {
        const w = Number(pat[j]) * modW;
        if (j % 2 === 0) {
          rects += '<rect x="' + x + '" y="4" width="' + w + '" height="' + h + '" fill="#000000"/>';
        }
        x += w;
      }
    }
    const totalW = x + quiet;
    const totalH = h + 8;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + totalW + ' ' + totalH + '" width="100%" height="' + totalH + '" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" style="display:block;max-width:100%;background:#ffffff">' +
      '<rect x="0" y="0" width="' + totalW + '" height="' + totalH + '" fill="#ffffff"/>' + rects + '</svg>';
  }

  function extractBarcodeCode(raw) {
    const str = String(raw || '').trim();
    if (!str) return '';
    // Support scanning MEDIYODHA Info QR codes ("... | Code: MY8901001")
    const m = str.match(/Code:\s*([A-Za-z0-9\-]+)/i);
    if (m && m[1]) return m[1].trim();
    return str;
  }

  let _zxingPromise = null;
  function _loadZxingLib() {
    if (global.ZXing && global.ZXing.BrowserMultiFormatReader) return Promise.resolve(global.ZXing);
    if (_zxingPromise) return _zxingPromise;
    _zxingPromise = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
      s.async = true;
      s.onload = function () { resolve(global.ZXing); };
      s.onerror = function () { reject(new Error('ZXing load failed')); };
      document.head.appendChild(s);
    });
    return _zxingPromise;
  }

  async function startLiveCameraScan(videoEl, statusEl, onMatch) {
    let stopped = false;
    let stream = null;
    let timer = null;
    let zxingReader = null;
    const stop = function () {
      stopped = true;
      if (timer) { clearInterval(timer); timer = null; }
      if (zxingReader) { try { zxingReader.reset(); } catch (_) {} zxingReader = null; }
      if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
      if (videoEl) videoEl.srcObject = null;
    };

    try {
      if ('BarcodeDetector' in global) {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stopped) { stop(); return stop; }
        videoEl.srcObject = stream;
        const detector = new global.BarcodeDetector({ formats: ['code_128', 'code_39', 'ean_13', 'ean_8', 'upc_a', 'qr_code'] });
        if (statusEl) statusEl.textContent = 'Live Camera Scanner active — hold Code-128 / EAN / QR in frame…';
        timer = setInterval(async function () {
          if (stopped || !videoEl || videoEl.readyState < 2) return;
          try {
            const hits = await detector.detect(videoEl);
            if (hits && hits.length) {
              const code = extractBarcodeCode(hits[0].rawValue);
              if (code && onMatch(code)) stop();
            }
          } catch (_) {}
        }, 280);
        return stop;
      }

      // Cross-browser ZXing-JS live scanner (Windows Chrome/Edge, Firefox, Safari, iOS)
      if (statusEl) statusEl.textContent = 'Starting universal camera barcode scanner…';
      const ZXing = await _loadZxingLib();
      if (stopped) return stop;
      zxingReader = new ZXing.BrowserMultiFormatReader();
      if (statusEl) statusEl.textContent = 'Camera active — hold Code-128 / EAN-13 / QR steady in frame…';
      await zxingReader.decodeFromConstraints(
        { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } },
        videoEl,
        function (result) {
          if (stopped || !result) return;
          const code = extractBarcodeCode(result.getText ? result.getText() : String(result));
          if (code && onMatch(code)) stop();
        }
      );
      return stop;
    } catch (e) {
      if (statusEl) statusEl.textContent = 'Camera unavailable — use USB Barcode Scanner or type code below';
      return stop;
    }
  }

  function playBeep(ok) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = ok === false ? 280 : 1040; gain.gain.value = 0.08;
      osc.connect(gain); gain.connect(ctx.destination); osc.start();
      setTimeout(function () { osc.stop(); ctx.close(); }, ok === false ? 170 : 80);
    } catch (e) {}
  }

  function attachHardwareScanner(onScan) {
    let buf = '', lastTime = 0;
    document.addEventListener('keydown', function (e) {
      const now = Date.now();
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (e.key === 'Enter' && buf.length >= 4 && (now - lastTime) < 120) {
        const code = buf.trim(); buf = '';
        if (tag !== 'textarea') { e.preventDefault(); onScan(code); }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (now - lastTime > 65) buf = '';
        buf += e.key; lastTime = now;
      } else if (e.key !== 'Shift') buf = '';
    });
  }

  function computeBillTotals(items, mode, taxMode, autoRoundOff) {
    let subtotal = 0, discountTotal = 0, taxableTotal = 0, totalTax = 0;
    const computedItems = items.map(function (it) {
      const qty = Math.max(0, Number(it.qty) || 0);
      const rate = Math.max(0, Number(it.rate) || 0);
      const discPct = Math.max(0, Math.min(100, Number(it.discPct) || 0));
      const gst = Math.max(0, Number(it.gst) || 0);
      const gross = qty * rate, discAmt = gross * (discPct / 100), afterDisc = gross - discAmt;
      let taxable = 0, taxAmt = 0, lineTotal = 0;
      if (mode === 'retail') { taxable = afterDisc / (1 + gst / 100); taxAmt = afterDisc - taxable; lineTotal = afterDisc; }
      else { taxable = afterDisc; taxAmt = taxable * (gst / 100); lineTotal = taxable + taxAmt; }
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

  /* Automatic ITR & GST Financial Computation Engine */
  function computeITRReport(state, fyLabel, fromDate, toDate) {
    const startTs = fromDate ? new Date(fromDate + 'T00:00:00').getTime() : 0;
    const endTs = toDate ? new Date(toDate + 'T23:59:59').getTime() : Number.MAX_SAFE_INTEGER;
    const inRange = function (iso) {
      const t = new Date(iso || 0).getTime();
      return t >= startTs && t <= endTs;
    };

    const bills = (state.bills || []).filter(function (b) { return inRange(b.date); });
    const purchases = (state.purchaseReceipts || []).filter(function (p) { return inRange(p.date); });
    const expenses = (state.expenses || []).filter(function (e) { return inRange(e.date); });

    const officeRev = { pharmacy: 0, clinic: 0, agency: 0 };
    const officeTaxable = { pharmacy: 0, clinic: 0, agency: 0 };
    const officeCount = { pharmacy: 0, clinic: 0, agency: 0 };
    const paySplit = { Cash: 0, UPI: 0, Card: 0, Credit: 0, Cheque: 0 };
    const gstSlabs = { 0: { taxable: 0, tax: 0 }, 5: { taxable: 0, tax: 0 }, 12: { taxable: 0, tax: 0 }, 18: { taxable: 0, tax: 0 } };
    let totalGross = 0, totalDiscount = 0, totalTaxable = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0;

    bills.forEach(function (b) {
      const off = b.office || 'pharmacy';
      officeRev[off] = round2((officeRev[off] || 0) + (Number(b.grandTotal) || 0));
      officeTaxable[off] = round2((officeTaxable[off] || 0) + (Number(b.taxableTotal) || 0));
      officeCount[off] = (officeCount[off] || 0) + 1;
      totalGross += Number(b.grandTotal) || 0;
      totalDiscount += Number(b.discountTotal) || 0;
      totalTaxable += Number(b.taxableTotal) || 0;
      totalCgst += Number(b.cgst) || 0;
      totalSgst += Number(b.sgst) || 0;
      totalIgst += Number(b.igst) || 0;
      const pm = b.paymentMode || 'Cash';
      paySplit[pm] = round2((paySplit[pm] || 0) + (Number(b.grandTotal) || 0));

      if (off === 'clinic') {
        gstSlabs[0].taxable = round2(gstSlabs[0].taxable + (Number(b.grandTotal) || 0));
      } else {
        (b.items || []).forEach(function (it) {
          const slab = [0, 5, 12, 18].includes(Number(it.gst)) ? Number(it.gst) : 12;
          const gross = (Number(it.qty) || 0) * (Number(it.rate) || 0) * (1 - (Number(it.discPct) || 0) / 100);
          const taxable = b.type === 'b2b' ? gross : (gross / (1 + slab / 100));
          const tax = b.type === 'b2b' ? (taxable * slab / 100) : (gross - taxable);
          gstSlabs[slab].taxable = round2(gstSlabs[slab].taxable + taxable);
          gstSlabs[slab].tax = round2(gstSlabs[slab].tax + tax);
        });
      }
    });

    const totalPurchases = round2(purchases.reduce(function (a, p) { return a + (Number(p.totalValue) || 0); }, 0));
    const estimatedInputGst = round2(totalPurchases * 12 / 112);
    const totalExpenses = round2(expenses.reduce(function (a, e) { return a + (Number(e.amount) || 0); }, 0));
    const closingStockValue = round2((state.medicines || []).reduce(function (a, m) {
      return a + (Math.max(0, Number(m.stock) || 0) * (Number(m.purchaseRate) || Number(m.b2bRate) || 0));
    }, 0));
    const totalReceivables = round2((state.parties || []).reduce(function (a, p) { return a + (Number(p.balance) || 0); }, 0));
    const totalOutputGst = round2(totalCgst + totalSgst + totalIgst);
    const netGstPayable = round2(Math.max(0, totalOutputGst - estimatedInputGst));
    const netProfitBeforeTax = round2(totalTaxable - totalPurchases - totalExpenses);

    return {
      fyLabel: fyLabel || 'FY 2026-27 (AY 2027-28)',
      fromDate: fromDate || '2026-04-01',
      toDate: toDate || '2027-03-31',
      generatedAt: new Date().toISOString(),
      billCount: bills.length,
      officeRev, officeTaxable, officeCount, paySplit, gstSlabs,
      totalGross: round2(totalGross),
      totalDiscount: round2(totalDiscount),
      totalTaxable: round2(totalTaxable),
      totalCgst: round2(totalCgst),
      totalSgst: round2(totalSgst),
      totalIgst: round2(totalIgst),
      totalOutputGst, estimatedInputGst, netGstPayable,
      totalPurchases, purchaseCount: purchases.length,
      totalExpenses, expenseCount: expenses.length,
      closingStockValue, totalReceivables, netProfitBeforeTax,
      bills, purchases, expenses
    };
  }

  /* === REAL CRM GOOGLE SHEETS SYNC ENGINE (QUEUE + RETRY + 2-WAY PULL) === */
  const SYNC_QUEUE_KEY = 'mediyodha_sync_queue_v4';
  const SYNC_META_KEY = 'mediyodha_sync_meta_v4';
  let _syncFlushing = false;

  function _readSyncQueue() {
    try { return JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]'); } catch (_) { return []; }
  }
  function _writeSyncQueue(q) {
    try { localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(q.slice(-250))); } catch (_) {}
  }
  function getSyncQueueCount() { return _readSyncQueue().length; }

  async function flushSyncQueue(explicitState) {
    if (_syncFlushing) return { busy: true };
    const st = explicitState || loadState();
    const url = (st.rules && st.rules.sheetsWebhookUrl || '').trim();
    if (!url) return { skipped: true };
    const q = _readSyncQueue();
    if (!q.length) return { ok: true, flushed: 0 };
    _syncFlushing = true;
    let flushed = 0;
    const remaining = [];
    for (let i = 0; i < q.length; i++) {
      const item = q[i];
      try {
        await fetch(url, {
          method: 'POST', mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify(item)
        });
        flushed++;
      } catch (_) {
        remaining.push(item);
      }
    }
    _writeSyncQueue(remaining);
    try {
      localStorage.setItem(SYNC_META_KEY, JSON.stringify({ lastPushAt: new Date().toISOString(), pending: remaining.length }));
    } catch (_) {}
    _syncFlushing = false;
    return { ok: remaining.length === 0, flushed, pending: remaining.length };
  }

  function syncToGoogleSheets(state, eventType, payload) {
    const url = (state.rules && state.rules.sheetsWebhookUrl || '').trim();
    if (!url) return Promise.resolve({ skipped: true });
    const envelope = {
      source: 'MEDIYODHA_CRM_V4',
      eventType,
      timestamp: new Date().toISOString(),
      data: payload
    };
    const q = _readSyncQueue();
    q.push(envelope);
    _writeSyncQueue(q);
    return flushSyncQueue(state);
  }

  async function pullFromGoogleSheets(explicitState) {
    const st = explicitState || loadState();
    const url = (st.rules && st.rules.sheetsWebhookUrl || '').trim();
    if (!url) return { skipped: true };
    try {
      const sep = url.indexOf('?') === -1 ? '?' : '&';
      const res = await fetch(url + sep + 'action=pull&t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return { ok: false, status: res.status };
      const cloud = await res.json();
      if (!cloud || cloud.status !== 'ok') return { ok: false };
      let changed = false;
      if (cloud.config) {
        if (cloud.config.STORE_PROFILE && typeof cloud.config.STORE_PROFILE === 'object') {
          st.store = Object.assign({}, st.store, cloud.config.STORE_PROFILE);
          changed = true;
        }
        if (Array.isArray(cloud.config.DOCTORS_FEES) && cloud.config.DOCTORS_FEES.length) {
          st.doctors = cloud.config.DOCTORS_FEES;
          changed = true;
        }
        if (Array.isArray(cloud.config.OFFERS_DISCOUNTS) && cloud.config.OFFERS_DISCOUNTS.length) {
          st.offers = cloud.config.OFFERS_DISCOUNTS;
          changed = true;
        }
        if (cloud.config.OFFICE_RULES && typeof cloud.config.OFFICE_RULES === 'object') {
          const keepUrl = st.rules.sheetsWebhookUrl;
          const keepKey = st.rules.aiApiKey;
          st.rules = Object.assign({}, st.rules, cloud.config.OFFICE_RULES);
          if (!st.rules.sheetsWebhookUrl) st.rules.sheetsWebhookUrl = keepUrl;
          if (!st.rules.aiApiKey) st.rules.aiApiKey = keepKey;
          changed = true;
        }
      }
      if (Array.isArray(cloud.inventory) && cloud.inventory.length) {
        if (!Array.isArray(st.medicines)) st.medicines = [];
        const byId = {};
        st.medicines.forEach(it => { byId[it.id] = it; });
        cloud.inventory.forEach(c => {
          if (!c.id) return;
          if (byId[c.id]) {
            byId[c.id].stock = Number(c.stock);
            if (c.mrp) byId[c.id].mrp = Number(c.mrp);
            if (c.purchaseRate) byId[c.id].purchaseRate = Number(c.purchaseRate);
          } else {
            st.medicines.push({
              id: c.id, barcode: c.barcode || nextBarcode(st), name: c.name || 'Item',
              salt: '', mfr: c.supplier || '', hsn: c.hsn || '30049099', batch: c.batch || '',
              expiry: c.expiry || '', rack: 'A-01', pack: '1 Pack',
              mrp: Number(c.mrp || 0), b2bRate: Number(c.purchaseRate || 0),
              purchaseRate: Number(c.purchaseRate || 0), gst: Number(c.gstPct || 12),
              stock: Number(c.stock || 0), fav: false
            });
          }
        });
        changed = true;
      }
      if (changed) saveState(st);
      try {
        localStorage.setItem(SYNC_META_KEY, JSON.stringify({ lastPullAt: new Date().toISOString(), pending: getSyncQueueCount() }));
      } catch (_) {}
      return { ok: true, changed, updatedAt: cloud.updatedAt || new Date().toISOString() };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  // Background CRM Sync Loop (flushes offline queue every 15s + pulls live config/stock every 30s)
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('online', function () { flushSyncQueue(); pullFromGoogleSheets(); });
    setInterval(function () {
      if (getSyncQueueCount() > 0) flushSyncQueue();
    }, 15000);
    setInterval(function () {
      const st = loadState();
      if (st.rules && st.rules.sheetsWebhookUrl) pullFromGoogleSheets(st);
    }, 30000);
  }

  function ngiTinyFooter(state) {
    const txt = (state.store && state.store.ngiBranding) || 'Software by NGI · ngiai.me';
    return '<div style="text-align:center;font-size:8px;color:#888;letter-spacing:0.03em;margin-top:8px;padding-top:4px;border-top:0.5px dotted #ccc">' + escapeHtml(txt) + '</div>';
  }

  function buildPrintHtml(state, bill, format) {
    const s = state.store, isThermal = format === 'thermal', isB2B = bill.type === 'b2b';
    const rows = bill.items.map(function (it, idx) {
      const gross = it.qty * it.rate, net = gross * (1 - (it.discPct || 0) / 100);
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

  function buildClinicPrintHtml(state, bill, printKind) {
    const s = state.store, isRx = printKind === 'rx';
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

  const BARCODE_PRESETS = {
    a4_65: {
      id: 'a4_65', label: 'A4 65-Up (38.1×21.2mm · Oddy ST-65)',
      pageCss: '@page{size:A4 portrait;margin:10.7mm 4.75mm}',
      cols: 5, wMm: 38.1, hMm: 21.2, colGapMm: 2.5, rowGapMm: 0,
      barH: 20, qrPx: 22, defaultQr: false,
      brandFs: '5.5pt', nameFs: '6.5pt', metaFs: '5.5pt', codeFs: '6pt', pad: '1mm 1.5mm'
    },
    a4_40: {
      id: 'a4_40', label: 'A4 40-Up (52.5×29.7mm · Oddy ST-40)',
      pageCss: '@page{size:A4 portrait;margin:0}',
      cols: 4, wMm: 52.5, hMm: 29.7, colGapMm: 0, rowGapMm: 0,
      barH: 28, qrPx: 30, defaultQr: true,
      brandFs: '6pt', nameFs: '7.5pt', metaFs: '6.2pt', codeFs: '6.8pt', pad: '1.5mm 2mm'
    },
    a4_24: {
      id: 'a4_24', label: 'A4 24-Up (63.5×33.9mm · Oddy ST-24)',
      pageCss: '@page{size:A4 portrait;margin:12.9mm 7.2mm}',
      cols: 3, wMm: 63.5, hMm: 33.9, colGapMm: 2.5, rowGapMm: 0,
      barH: 34, qrPx: 36, defaultQr: true,
      brandFs: '6.5pt', nameFs: '8.5pt', metaFs: '7pt', codeFs: '7.5pt', pad: '1.8mm 2.5mm'
    },
    roll_50x25: {
      id: 'roll_50x25', label: 'Thermal Roll 50×25mm (2×1" · 2-Up)',
      pageCss: '@page{size:104mm 25mm;margin:0}',
      cols: 2, wMm: 50, hMm: 25, colGapMm: 2, rowGapMm: 0,
      barH: 24, qrPx: 26, defaultQr: true,
      brandFs: '5.8pt', nameFs: '7pt', metaFs: '6pt', codeFs: '6.5pt', pad: '1.2mm 1.8mm'
    },
    roll_38x25: {
      id: 'roll_38x25', label: 'Thermal Roll 38×25mm (1.5×1" · 2-Up)',
      pageCss: '@page{size:80mm 25mm;margin:0}',
      cols: 2, wMm: 38, hMm: 25, colGapMm: 2, rowGapMm: 0,
      barH: 24, qrPx: 22, defaultQr: false,
      brandFs: '5.5pt', nameFs: '6.5pt', metaFs: '5.5pt', codeFs: '6pt', pad: '1mm 1.4mm'
    }
  };

  function buildBarcodeSheetHtml(state, list, presetId, opts) {
    const s = state.store;
    const p = BARCODE_PRESETS[presetId] || BARCODE_PRESETS.a4_40;
    const showQr = opts && typeof opts.includeQr === 'boolean' ? opts.includeQr : p.defaultQr;
    const labels = [];
    list.forEach(function (item) {
      const copies = Math.max(1, Math.min(200, Number(item.copies) || 1));
      const qrPayload = s.brandName + ' | ' + item.name + (item.salt ? ' (' + item.salt + ')' : '') +
        ' | Batch: ' + (item.batch || '-') + ' | Exp: ' + (item.expiry || '-') +
        ' | MRP: Rs.' + Number(item.mrp || 0).toFixed(2) + ' | Code: ' + item.barcode;
      const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=84x84&margin=1&data=' + encodeURIComponent(qrPayload);
      for (let c = 0; c < copies; c++) {
        labels.push('<div class="lbl">' +
          '<div class="top"><div class="info"><div class="b">' + escapeHtml(s.brandName) + '</div>' +
          '<div class="n">' + escapeHtml(item.name) + '</div>' +
          '<div class="m">₹' + Number(item.mrp || 0).toFixed(2) + ' · ' + escapeHtml(item.batch || '-') + ' · ' + escapeHtml(item.expiry || '-') + '</div></div>' +
          (showQr ? '<img class="qr" src="' + qrUrl + '" alt="QR">' : '') + '</div>' +
          '<div class="svg">' + renderBarcodeSvg(item.barcode, p.barH) + '</div>' +
          '<div class="code">' + escapeHtml(item.barcode) + '</div></div>');
      }
    });
    const gridCss = 'display:grid;grid-template-columns:repeat(' + p.cols + ',' + p.wMm + 'mm);column-gap:' + p.colGapMm + 'mm;row-gap:' + p.rowGapMm + 'mm;justify-content:center;';
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>MEDIYODHA Labels — ' + escapeHtml(p.label) + '</title>' +
      '<style>' + p.pageCss + '*{box-sizing:border-box;margin:0;padding:0}html,body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#000;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.grid{' + gridCss + '}.lbl{width:' + p.wMm + 'mm;height:' + p.hMm + 'mm;padding:' + p.pad + ';border:0.25pt dashed #cbd5e1;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;page-break-inside:avoid;break-inside:avoid;background:#fff}.top{display:flex;justify-content:space-between;align-items:flex-start;gap:1mm;min-height:0}.info{min-width:0;flex:1;overflow:hidden}.b{font-size:' + p.brandFs + ';font-weight:800;letter-spacing:0.03em;color:#0f766e;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.n{font-size:' + p.nameFs + ';font-weight:800;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:0.3mm}.m{font-size:' + p.metaFs + ';font-weight:700;color:#1e293b;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:0.3mm}.qr{width:' + p.qrPx + 'px;height:' + p.qrPx + 'px;flex-shrink:0;display:block}.svg{background:#fff;width:100%;line-height:0;overflow:hidden}.svg svg{width:100%;height:' + p.barH + 'px;display:block}.code{font-family:"Courier New",monospace;font-size:' + p.codeFs + ';font-weight:800;text-align:center;letter-spacing:0.08em;line-height:1}@media print{.lbl{border:none}}</style></head><body>' +
      '<div class="grid">' + labels.join('') + '</div></body></html>';
  }

  function buildITRPrintHtml(state, r) {
    const s = state.store;
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>ITR Filing Pack — ' + escapeHtml(s.legalName) + '</title>' +
      '<style>@page{size:A4;margin:10mm}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;margin:12px;font-size:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.wrap{max-width:820px;margin:0 auto;border:1.5px solid #0f172a;border-radius:8px;overflow:hidden}.hd{background:#0f172a;color:#fff;padding:16px 20px;display:flex;justify-content:space-between;align-items:flex-start}.sec{padding:12px 20px;border-bottom:1px solid #e2e8f0}.sec h3{font-size:12px;text-transform:uppercase;letter-spacing:0.05em;color:#0f766e;margin:0 0 8px}table{width:100%;border-collapse:collapse;font-size:11.5px}th{background:#f1f5f9;text-align:left;padding:7px 9px;border-bottom:1px solid #cbd5e1}td{padding:6px 9px;border-bottom:1px solid #e2e8f0}.r{text-align:right;font-family:"Courier New",monospace;font-weight:700}.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.tot{background:#f0fdfa;font-weight:800}@media print{body{margin:0}}</style></head><body>' +
      '<div class="wrap"><div class="hd"><div><div style="font-size:20px;font-weight:800">' + escapeHtml(s.legalName) + '</div>' +
      '<div style="font-size:11.5px;opacity:0.9;margin-top:2px">' + escapeHtml(s.address) + '</div>' +
      '<div style="font-size:11px;opacity:0.86;margin-top:3px">PAN: <strong>' + escapeHtml(s.pan || '-') + '</strong> · GSTIN: <strong>' + escapeHtml(s.gstin) + '</strong> · CIN: ' + escapeHtml(s.cin || '-') + '</div></div>' +
      '<div style="text-align:right"><div style="font-size:11px;font-weight:800;background:#0f766e;padding:4px 10px;border-radius:6px;display:inline-block">CA-READY ITR &amp; GST FILING PACK</div>' +
      '<div style="font-size:14px;font-weight:800;margin-top:6px">' + escapeHtml(r.fyLabel) + '</div>' +
      '<div style="font-size:10.5px;opacity:0.85">Period: ' + escapeHtml(r.fromDate) + ' to ' + escapeHtml(r.toDate) + '</div></div></div>' +

      '<div class="sec"><h3>1. Consolidated Profit &amp; Loss Statement (ITR-6 / ITR-3 Ready)</h3>' +
      '<table><thead><tr><th>Particulars</th><th style="text-align:right">Amount (₹)</th></tr></thead><tbody>' +
      '<tr><td>Office 1 — Pharmacy Retail Turnover (' + r.officeCount.pharmacy + ' bills, excl. GST)</td><td class="r">' + fmtINR(r.officeTaxable.pharmacy) + '</td></tr>' +
      '<tr><td>Office 2 — Clinic OP &amp; Diagnostics Income (' + r.officeCount.clinic + ' visits, Exempt SAC 9993)</td><td class="r">' + fmtINR(r.officeTaxable.clinic) + '</td></tr>' +
      '<tr><td>Office 3 — Medical Agency B2B Wholesale (' + r.officeCount.agency + ' invoices, excl. GST)</td><td class="r">' + fmtINR(r.officeTaxable.agency) + '</td></tr>' +
      '<tr class="tot"><td>Total Net Turnover (Excl. GST)</td><td class="r">' + fmtINR(r.totalTaxable) + '</td></tr>' +
      '<tr><td>Less: Wholesale Stock Purchases (' + r.purchaseCount + ' purchase bills)</td><td class="r">-' + fmtINR(r.totalPurchases) + '</td></tr>' +
      '<tr><td>Less: Operating Expenses (' + r.expenseCount + ' entries — Rent, Salaries, Utilities, etc.)</td><td class="r">-' + fmtINR(r.totalExpenses) + '</td></tr>' +
      '<tr class="tot" style="color:#0f766e;font-size:13px"><td>Estimated Net Profit Before Tax (PBT)</td><td class="r">' + fmtINR(r.netProfitBeforeTax) + '</td></tr>' +
      '<tr><td>Closing Stock Valuation (At Purchase Cost — Balance Sheet Asset)</td><td class="r">' + fmtINR(r.closingStockValue) + '</td></tr>' +
      '<tr><td>Sundry Debtors / Agency Credit Receivables</td><td class="r">' + fmtINR(r.totalReceivables) + '</td></tr>' +
      '</tbody></table></div>' +

      '<div class="sec grid2"><div><h3>2. GST Return Summary (GSTR-1 &amp; GSTR-3B)</h3>' +
      '<table><thead><tr><th>GST Slab</th><th style="text-align:right">Taxable</th><th style="text-align:right">GST</th></tr></thead><tbody>' +
      '<tr><td>Exempt (0% / Clinic)</td><td class="r">' + fmtINR(r.gstSlabs[0].taxable) + '</td><td class="r">₹0.00</td></tr>' +
      '<tr><td>GST 5%</td><td class="r">' + fmtINR(r.gstSlabs[5].taxable) + '</td><td class="r">' + fmtINR(r.gstSlabs[5].tax) + '</td></tr>' +
      '<tr><td>GST 12%</td><td class="r">' + fmtINR(r.gstSlabs[12].taxable) + '</td><td class="r">' + fmtINR(r.gstSlabs[12].tax) + '</td></tr>' +
      '<tr><td>GST 18%</td><td class="r">' + fmtINR(r.gstSlabs[18].taxable) + '</td><td class="r">' + fmtINR(r.gstSlabs[18].tax) + '</td></tr>' +
      '<tr class="tot"><td>Output GST (CGST ' + fmtINR(r.totalCgst) + ' + SGST ' + fmtINR(r.totalSgst) + ' + IGST ' + fmtINR(r.totalIgst) + ')</td><td class="r" colspan="2">' + fmtINR(r.totalOutputGst) + '</td></tr>' +
      '<tr><td>Less: Est. Input Tax Credit (ITC on Purchases)</td><td class="r" colspan="2">-' + fmtINR(r.estimatedInputGst) + '</td></tr>' +
      '<tr class="tot"><td>Net GST Payable</td><td class="r" colspan="2">' + fmtINR(r.netGstPayable) + '</td></tr>' +
      '</tbody></table></div>' +

      '<div><h3>3. Bank &amp; Cash Reconciliation (ITR Audit)</h3>' +
      '<table><thead><tr><th>Receipt Mode</th><th style="text-align:right">Gross Collected (₹)</th></tr></thead><tbody>' +
      '<tr><td>Cash Receipts</td><td class="r">' + fmtINR(r.paySplit.Cash || 0) + '</td></tr>' +
      '<tr><td>UPI / NEFT / Bank Transfer</td><td class="r">' + fmtINR(r.paySplit.UPI || 0) + '</td></tr>' +
      '<tr><td>Card / POS Swipe</td><td class="r">' + fmtINR(r.paySplit.Card || 0) + '</td></tr>' +
      '<tr><td>Cheque Receipts</td><td class="r">' + fmtINR(r.paySplit.Cheque || 0) + '</td></tr>' +
      '<tr><td>B2B Credit Sales (Receivable)</td><td class="r">' + fmtINR(r.paySplit.Credit || 0) + '</td></tr>' +
      '<tr class="tot"><td>Total Gross Billed (Incl. GST)</td><td class="r">' + fmtINR(r.totalGross) + '</td></tr>' +
      '</tbody></table></div></div>' +

      '<div class="sec" style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:none">' +
      '<div style="font-size:10.5px;color:#475569">Generated automatically from live 3-Office ledger on ' + fmtDate(r.generatedAt) + '.<br>Verify with Chartered Accountant prior to final Income Tax Portal / GSTN upload.</div>' +
      '<div style="text-align:right;font-weight:700">For ' + escapeHtml(s.legalName) + '<br><span style="font-weight:500;font-size:10.5px;color:#64748b">Director / Authorized Signatory</span></div></div></div>' +
      ngiTinyFooter(state) + '</body></html>';
  }

  const APPS_SCRIPT_TEMPLATE =
`// MEDIYODHA™ 3-Office Real-CRM Google Sheets + Google Drive Backup Engine (v4)
// Matches Master Sheet: "MEDIYODHA™ 3-Office Healthcare CRM & ERP (Master Database)"
// 1. Open Extensions -> Apps Script in your MEDIYODHA Master Google Sheet
// 2. Paste this entire script and Save
// 3. Deploy -> New Deployment -> Web App (Execute as: Me | Who has access: Anyone)
// 4. Copy the Web App URL into MEDIYODHA Admin Panel -> Cloud & Backup
// 5. Add Time-Driven Trigger on nightlyImmutableBackup() -> Every day 11:30 PM

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var out = { status: 'ok', updatedAt: new Date().toISOString(), config: {}, inventory: [], crm: [] };

  var cfgSh = ss.getSheetByName('Admin_Config');
  if (cfgSh && cfgSh.getLastRow() > 1) {
    var cfgRows = cfgSh.getRange(2, 1, cfgSh.getLastRow() - 1, 4).getValues();
    cfgRows.forEach(function(r) {
      if (r[0] && r[3]) {
        try { out.config[String(r[0]).trim()] = JSON.parse(r[3]); } catch (_) {}
      }
    });
  }

  var invSh = ss.getSheetByName('Live_Inventory');
  if (invSh && invSh.getLastRow() > 1) {
    var invRows = invSh.getRange(2, 1, invSh.getLastRow() - 1, 14).getValues();
    invRows.forEach(function(r) {
      if (!r[0]) return;
      out.inventory.push({
        id: String(r[0]), barcode: String(r[1] || ''), name: String(r[2] || ''),
        batch: String(r[3] || ''), expiry: String(r[4] || ''), hsn: String(r[5] || ''),
        gstPct: Number(r[6] || 12), stock: Number(r[7] || 0),
        purchaseRate: Number(r[9] || 0), mrp: Number(r[10] || 0), supplier: String(r[12] || '')
      });
    });
  }

  var crmSh = ss.getSheetByName('CRM_Patients_Buyers');
  if (crmSh && crmSh.getLastRow() > 1) {
    var crmRows = crmSh.getRange(2, 1, crmSh.getLastRow() - 1, 12).getValues();
    crmRows.forEach(function(r) {
      if (!r[0]) return;
      out.crm.push({
        crmId: String(r[0]), name: String(r[1]), phone: String(r[2]), type: String(r[3]),
        office: String(r[4]), lastVisit: String(r[5]), visits: Number(r[6] || 0),
        spend: Number(r[7] || 0), credit: Number(r[8] || 0), stage: String(r[10] || 'Active')
      });
    });
  }

  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var payload = JSON.parse(e.postData.contents);
    var type = payload.eventType || 'BILL';
    var d = payload.data || {};
    var nowIso = new Date().toISOString();
    var todayYmd = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
    var office = d.office || (type === 'PURCHASE' || type === 'STOCK' || type === 'CONFIG' ? 'Admin' : 'pharmacy');

    if (type === 'BILL') {
      var itemsSummary = (d.items || []).map(function(it) { return (it.name || it.medicine || 'Item') + ' x' + (it.qty || 1); }).join('; ');
      if (office === 'clinic') {
        var cSh = ss.getSheetByName('Clinic_OP_Bills') || ss.insertSheet('Clinic_OP_Bills');
        cSh.appendRow([nowIso, d.tokenNo || '-', d.id || '-', d.customerName || d.patientName || '-', (d.age || '-') + ' / ' + (d.gender || '-'), d.customerPhone || '', d.doctorName || '-', d.diagnosis || itemsSummary, Number(d.consultationFee || d.grandTotal || 0), Number(d.grandTotal || 0), d.paymentMode || 'Cash', JSON.stringify(d)]);
        upsertCrmContact_(ss, d.customerName || d.patientName, d.customerPhone, 'Patient', 'Clinic', todayYmd, Number(d.grandTotal || 0), 0, d.diagnosis || 'OP Consultation');
      } else if (office === 'agency') {
        var aSh = ss.getSheetByName('Agency_B2B_Bills') || ss.insertSheet('Agency_B2B_Bills');
        var gstTot = Number(d.gstTotal || d.taxTotal || 0);
        var isCredit = String(d.paymentMode || '').toLowerCase() === 'credit';
        aSh.appendRow([nowIso, d.id || '-', d.customerName || d.partyName || '-', d.partyGstin || '', d.customerPhone || '', itemsSummary, Number(d.taxableTotal || d.subtotal || 0), gstTot / 2, gstTot / 2, gstTot, Number(d.grandTotal || 0), isCredit ? 'Credit' : 'Paid', JSON.stringify(d)]);
        upsertCrmContact_(ss, d.customerName || d.partyName, d.customerPhone, 'B2B Buyer', 'Agency', todayYmd, Number(d.grandTotal || 0), isCredit ? Number(d.grandTotal || 0) : 0, 'B2B GST Invoice ' + (d.id || ''));
        adjustInventoryAtomic_(ss, d.items || [], -1, todayYmd);
      } else {
        var pSh = ss.getSheetByName('Pharmacy_Bills') || ss.insertSheet('Pharmacy_Bills');
        pSh.appendRow([nowIso, d.id || '-', d.customerName || 'Walk-in', d.customerPhone || '', itemsSummary, Number(d.subtotal || d.grandTotal || 0), Number(d.discountTotal || 0), Number(d.gstTotal || 0), Number(d.grandTotal || 0), d.paymentMode || 'Cash', d.cashier || 'Counter', JSON.stringify(d)]);
        upsertCrmContact_(ss, d.customerName, d.customerPhone, 'Pharmacy Customer', 'Pharmacy', todayYmd, Number(d.grandTotal || 0), 0, itemsSummary);
        adjustInventoryAtomic_(ss, d.items || [], -1, todayYmd);
      }
    } else if (type === 'PURCHASE') {
      var prSh = ss.getSheetByName('Purchase_Receipts') || ss.insertSheet('Purchase_Receipts');
      prSh.appendRow([nowIso, d.id || d.invoiceNo || '-', d.supplier || '-', d.supplierGstin || '', Number(d.taxableValue || d.subtotal || 0), Number(d.gstTotal || d.inputGst || 0), Number(d.totalValue || d.grandTotal || 0), (d.items || []).length, d.scanSource || 'AI Vision Receipt Scanner', JSON.stringify(d)]);
      adjustInventoryAtomic_(ss, d.items || [], +1, todayYmd);
    } else if (type === 'EXPENSE') {
      var exSh = ss.getSheetByName('Operating_Expenses') || ss.insertSheet('Operating_Expenses');
      exSh.appendRow([nowIso, d.id || '-', d.category || 'General', d.note || d.description || '-', Number(d.amount || 0), d.paymentMode || 'UPI', d.office || 'All Offices', JSON.stringify(d)]);
    } else if (type === 'STOCK') {
      adjustInventoryAtomic_(ss, Array.isArray(d) ? d : [d], 0, todayYmd);
    } else if (type === 'CONFIG') {
      upsertConfigKey_(ss, 'STORE_PROFILE', d.store, nowIso);
      upsertConfigKey_(ss, 'DOCTORS_FEES', d.doctors, nowIso);
      upsertConfigKey_(ss, 'OFFERS_DISCOUNTS', d.offers, nowIso);
      upsertConfigKey_(ss, 'OFFICE_RULES', d.rules, nowIso);
    }

    var audit = ss.getSheetByName('Audit_Log') || ss.insertSheet('Audit_Log');
    audit.appendRow([nowIso, type, office, d.id || d.invoiceNo || '-', d.cashier || d.doctorName || 'Admin', JSON.stringify(d)]);

    return ContentService.createTextOutput(JSON.stringify({ status: 'ok', eventType: type })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function upsertCrmContact_(ss, name, phone, type, office, todayYmd, spendDelta, creditDelta, note) {
  if (!name && !phone) return;
  var sh = ss.getSheetByName('CRM_Patients_Buyers');
  if (!sh) return;
  var lastRow = sh.getLastRow();
  var cleanPhone = String(phone || '').replace(/\\D/g, '').slice(-10);
  var matchRow = -1;
  if (lastRow > 1) {
    var rows = sh.getRange(2, 1, lastRow - 1, 12).getValues();
    for (var i = 0; i < rows.length; i++) {
      var rPhone = String(rows[i][2] || '').replace(/\\D/g, '').slice(-10);
      if ((cleanPhone && rPhone === cleanPhone) || (!cleanPhone && String(rows[i][1]).toLowerCase() === String(name).toLowerCase())) {
        matchRow = i + 2;
        break;
      }
    }
  }
  if (matchRow > 0) {
    var curVisits = Number(sh.getRange(matchRow, 7).getValue() || 0) + 1;
    var curSpend = Number(sh.getRange(matchRow, 8).getValue() || 0) + spendDelta;
    var curCredit = Number(sh.getRange(matchRow, 9).getValue() || 0) + creditDelta;
    var stage = curCredit > 0 ? 'Credit Due' : (curSpend >= 5000 ? 'VIP' : 'Active');
    sh.getRange(matchRow, 6).setValue(todayYmd);
    sh.getRange(matchRow, 7).setValue(curVisits);
    sh.getRange(matchRow, 8).setValue(curSpend);
    sh.getRange(matchRow, 9).setValue(curCredit);
    sh.getRange(matchRow, 11).setValue(stage);
    if (note) sh.getRange(matchRow, 12).setValue(note);
  } else {
    var newId = 'CRM-' + (1000 + lastRow);
    var stageNew = creditDelta > 0 ? 'Credit Due' : 'Active';
    sh.appendRow([newId, name || 'Customer', cleanPhone || '-', type, office, todayYmd, 1, spendDelta, creditDelta, '', stageNew, note || '']);
  }
}

function adjustInventoryAtomic_(ss, items, direction, todayYmd) {
  var sh = ss.getSheetByName('Live_Inventory');
  if (!sh || !items || !items.length) return;
  var lastRow = sh.getLastRow();
  var rows = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, 14).getValues() : [];
  items.forEach(function(it) {
    var qty = Number(it.qty || it.stock || 0);
    var matchRow = -1;
    for (var i = 0; i < rows.length; i++) {
      if ((it.id && String(rows[i][0]) === String(it.id)) ||
          (it.barcode && String(rows[i][1]) === String(it.barcode)) ||
          (it.name && String(rows[i][2]).toLowerCase() === String(it.name).toLowerCase())) {
        matchRow = i + 2;
        break;
      }
    }
    if (matchRow > 0) {
      var cur = Number(sh.getRange(matchRow, 8).getValue() || 0);
      var nextQty = direction === 0 ? qty : Math.max(0, cur + direction * qty);
      sh.getRange(matchRow, 8).setValue(nextQty);
      sh.getRange(matchRow, 14).setValue(todayYmd);
    } else if (direction >= 0) {
      var r = sh.getLastRow() + 1;
      sh.appendRow([it.id || ('MED-' + r), it.barcode || '', it.name || 'Item', it.batch || '', it.expiry || '', it.hsn || '30049099', Number(it.gstPct || 12), qty, '=IF(H' + r + '<=0,"OUT OF STOCK",IF(H' + r + '<25,"LOW STOCK","IN STOCK"))', Number(it.purchaseRate || 0), Number(it.mrp || 0), '=H' + r + '*J' + r, it.supplier || '', todayYmd]);
    }
  });
}

function upsertConfigKey_(ss, key, val, nowIso) {
  if (!val) return;
  var sh = ss.getSheetByName('Admin_Config');
  if (!sh) return;
  var lastRow = sh.getLastRow();
  var json = JSON.stringify(val);
  if (lastRow > 1) {
    var keys = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i][0]).trim() === key) {
        sh.getRange(i + 2, 2, 1, 3).setValues([[nowIso, 'Admin', json]]);
        return;
      }
    }
  }
  sh.appendRow([key, nowIso, 'Admin', json]);
}

function nightlyImmutableBackup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rootFolders = DriveApp.getFoldersByName('MEDIYODHA_BACKUPS');
  var root = rootFolders.hasNext() ? rootFolders.next() : DriveApp.createFolder('MEDIYODHA_BACKUPS');
  var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd_HHmm');
  DriveApp.getFileById(ss.getId()).makeCopy('MEDIYODHA_BACKUP_' + stamp, root);
}`;

  /* === NGI LICENSE & PAYMENT PROTECTION GUARD === */
  const LIC_STORAGE_KEY = 'mediyodha_ngi_license_v4';
  const LIC_SALT = 'NGI::MEDIYODHA::V4::2027';
  const LIC_SHA256 = '3249ea5dc5b8e30a098c8092092b7e3a3d80972f662f0a431215729e4c97ba6e';
  const LIC_FALLBACK = '7fc2427d7324e86b';
  const LIC_DEFAULT_EXPIRY = '2027-01-15';
  const LIC_DEFAULT_OFFLINE_DAYS = 3;
  const LIC_RAW_PRIMARY = atob('aHR0cHM6Ly9yYXcuZ2l0aHVidXNlcmNvbnRlbnQuY29tL1ZlZXJhTml0aGluL0RlbW8tc2l0ZXMvbWFpbi9tZWRpeW9kaGEtbGljZW5zZS5qc29u');
  const LIC_REMOTE_FALLBACK = atob('aHR0cHM6Ly92ZWVyYW5pdGhpbi5naXRodWIuaW8vRGVtby1zaXRlcy9tZWRpeW9kaGEtbGljZW5zZS5qc29u');
  let _origPrint = null;
  let _licLocked = false;
  let _licObserver = null;
  let _licState = null;

  function _fnvPair(str) {
    let h1 = 0x811c9dc5 >>> 0;
    let h2 = 0x01000193 >>> 0;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + 31);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
  }

  async function _verifyLifetimeKey(rawKey) {
    const cleaned = String(rawKey || '').trim().toUpperCase();
    if (!cleaned) return false;
    const payload = LIC_SALT + '::' + cleaned;
    if (_fnvPair(payload) !== LIC_FALLBACK) return false;
    try {
      if (global.crypto && global.crypto.subtle) {
        const buf = new TextEncoder().encode(payload);
        const hashBuf = await global.crypto.subtle.digest('SHA-256', buf);
        const hex = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
        return hex === LIC_SHA256;
      }
    } catch (_) {}
    return true;
  }

  function _readLicCache() {
    try {
      const raw = localStorage.getItem(LIC_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) { return {}; }
  }

  function _writeLicCache(obj) {
    try { localStorage.setItem(LIC_STORAGE_KEY, JSON.stringify(obj)); } catch (_) {}
  }

  function _parseDateEnd(ymd) {
    if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
    const parts = ymd.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999).getTime();
  }

  async function _fetchRemoteLicense() {
    const ts = Date.now();
    const urls = [LIC_RAW_PRIMARY + '?t=' + ts];
    if (global.location && /^https?:$/.test(global.location.protocol)) {
      urls.push('./mediyodha-license.json?t=' + ts);
    }
    urls.push(LIC_REMOTE_FALLBACK + '?t=' + ts);
    for (const url of urls) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === 'object' && data.status) return data;
        }
      } catch (_) {}
    }
    return null;
  }

  function _evaluateLicense(remote) {
    const now = Date.now();
    const cache = _readLicCache();

    // Clock rollback detection (> 2 hours backward)
    const maxSeen = Number(cache.maxSeenTs || 0);
    const clockTampered = maxSeen > 0 && (now + 2 * 3600 * 1000 < maxSeen);
    if (!clockTampered && now > maxSeen) cache.maxSeenTs = now;

    if (remote) {
      cache.remote = remote;
      cache.lastVerifiedTs = now;
      if (remote.status === 'paid') {
        cache.lifetimeUnlocked = true;
        cache.unlockedVia = 'remote_paid';
      } else if (!cache.lifetimeKeyActivated) {
        cache.lifetimeUnlocked = false;
      }
    }
    _writeLicCache(cache);

    const cfg = Object.assign({
      status: 'provisional',
      expiresOn: LIC_DEFAULT_EXPIRY,
      allowOfflineDays: LIC_DEFAULT_OFFLINE_DAYS,
      lockTitle: 'Software License Verification Required',
      lockMessage: 'Provisional access has paused pending final settlement with NGI. All your billing, inventory, and ITR records remain safely preserved.',
      contactName: 'Nithin — NGI',
      contactPhone: '+91 81878 27567',
      contactWhatsApp: '918187827567',
      website: 'https://ngiai.me'
    }, cache.remote || {});

    // Remote explicit suspension overrides provisional/cached state unless lifetime key was activated
    if (cfg.status === 'suspended' && !cache.lifetimeKeyActivated) {
      return { allowed: false, reason: 'suspended', cfg, cache };
    }

    // Permanent lifetime unlock (either remote 'paid' or verified key)
    if (cache.lifetimeUnlocked || cfg.status === 'paid') {
      return { allowed: true, reason: 'paid', cfg, cache };
    }

    if (clockTampered) {
      return {
        allowed: false,
        reason: 'clock_tampered',
        cfg: Object.assign({}, cfg, {
          lockTitle: 'Device Date/Time Sync Required',
          lockMessage: 'System clock mismatch detected. Please restore accurate date/time and reconnect to verify your MEDIYODHA™ license.'
        }),
        cache
      };
    }

    // Expiry date check
    const expTs = _parseDateEnd(cfg.expiresOn || LIC_DEFAULT_EXPIRY);
    if (expTs && now > expTs) {
      return { allowed: false, reason: 'expired', cfg, cache };
    }

    // Offline grace period check (prevents unplugging Wi-Fi forever to avoid remote kill-switch)
    const lastVer = Number(cache.lastVerifiedTs || 0);
    const maxOfflineMs = Math.max(1, Number(cfg.allowOfflineDays || LIC_DEFAULT_OFFLINE_DAYS)) * 86400000;
    if (lastVer > 0 && !remote && (now - lastVer > maxOfflineMs)) {
      return {
        allowed: false,
        reason: 'offline_expired',
        cfg: Object.assign({}, cfg, {
          lockTitle: 'Internet Verification Required',
          lockMessage: 'Provisional license requires an internet check every ' + (cfg.allowOfflineDays || LIC_DEFAULT_OFFLINE_DAYS) + ' days. Connect to the internet and click Recheck, or enter your NGI Lifetime Activation Key.'
        }),
        cache
      };
    }

    return { allowed: true, reason: 'provisional', cfg, cache };
  }

  function _removeLockOverlay() {
    _licLocked = false;
    if (_licObserver) { _licObserver.disconnect(); _licObserver = null; }
    if (_origPrint) { global.print = _origPrint; _origPrint = null; }
    const el = document.getElementById('ngi-license-lock');
    if (el) el.remove();
  }

  function _renderLockOverlay(evalRes, isModalOnly) {
    if (!document.body) return;
    const existing = document.getElementById('ngi-license-lock');
    if (existing) existing.remove();

    const cfg = evalRes.cfg;
    const isLocked = !evalRes.allowed && !isModalOnly;
    _licLocked = isLocked;

    if (isLocked && !_origPrint) {
      _origPrint = global.print;
      global.print = function () { return false; };
    }

    const wrap = document.createElement('div');
    wrap.id = 'ngi-license-lock';
    wrap.setAttribute('style',
      'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,0.92);backdrop-filter:blur(10px);' +
      'display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;'
    );

    const waText = encodeURIComponent('Hello Nithin (NGI), please help unlock our MEDIYODHA 3-Office Software license.');
    const waLink = 'https://wa.me/' + String(cfg.contactWhatsApp || '918187827567').replace(/\D/g, '') + '?text=' + waText;
    const statusLabel = evalRes.reason === 'paid'
      ? '<span style="background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">LIFETIME LICENSE ACTIVE</span>'
      : evalRes.allowed
        ? '<span style="background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">PROVISIONAL · VALID TILL ' + escapeHtml(cfg.expiresOn || LIC_DEFAULT_EXPIRY) + '</span>'
        : '<span style="background:#fee2e2;color:#991b1b;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700">ACCESS PAUSED · PAYMENT VERIFICATION PENDING</span>';

    wrap.innerHTML =
      '<div style="width:100%;max-width:460px;background:#ffffff;border-radius:18px;box-shadow:0 25px 60px rgba(0,0,0,0.45);overflow:hidden;border:1px solid #e2e8f0;color:#0f172a">' +
        '<div style="background:linear-gradient(135deg,#0f172a,#1e293b);padding:20px 24px;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px">' +
          '<div>' +
            '<div style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#38bdf8;font-weight:700">MEDIYODHA™ 3-Office Suite</div>' +
            '<div style="font-size:18px;font-weight:800;margin-top:2px">' + escapeHtml(isModalOnly ? 'Software License Status' : cfg.lockTitle) + '</div>' +
          '</div>' +
          (isModalOnly ? '<button id="ngi-lic-close" style="background:rgba(255,255,255,0.12);color:#fff;border:none;border-radius:8px;padding:6px 10px;cursor:pointer;font-weight:700">✕</button>' : '') +
        '</div>' +
        '<div style="padding:22px 24px">' +
          '<div style="margin-bottom:14px">' + statusLabel + '</div>' +
          '<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:#334155">' + escapeHtml(
            evalRes.reason === 'paid'
              ? 'This installation is permanently licensed for Mediyodha Health Care Pvt. Ltd. with lifetime offline & online access.'
              : cfg.lockMessage
          ) + '</p>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:#1e293b">' +
            '<div style="font-weight:700;margin-bottom:4px">Support &amp; Settlement Desk</div>' +
            '<div>' + escapeHtml(cfg.contactName) + ' · <strong>' + escapeHtml(cfg.contactPhone) + '</strong></div>' +
            '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">' +
              '<a href="' + waLink + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;background:#16a34a;color:#fff;text-decoration:none;padding:7px 12px;border-radius:8px;font-weight:700;font-size:12.5px">WhatsApp NGI</a>' +
              '<button id="ngi-lic-recheck" style="background:#0f172a;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:700;font-size:12.5px;cursor:pointer">Recheck License</button>' +
            '</div>' +
          '</div>' +
          (evalRes.reason !== 'paid'
            ? '<div style="border-top:1px solid #e2e8f0;padding-top:14px">' +
                '<label style="display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:6px">Enter NGI Lifetime Activation Key</label>' +
                '<div style="display:flex;gap:8px">' +
                  '<input id="ngi-lic-key" type="text" placeholder="NGI-XXXX-XXXX-XXXX" autocomplete="off" style="flex:1;padding:9px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;font-family:ui-monospace,monospace;text-transform:uppercase" />' +
                  '<button id="ngi-lic-activate" style="background:#0284c7;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer">Unlock</button>' +
                '</div>' +
                '<div id="ngi-lic-msg" style="margin-top:8px;font-size:12px;min-height:16px;color:#dc2626;font-weight:600"></div>' +
              '</div>'
            : '') +
          '<div style="margin-top:12px;text-align:center;font-size:11px;color:#94a3b8">All saved bills, stock &amp; ITR data remain 100% intact · ngiai.me</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);

    const closeBtn = document.getElementById('ngi-lic-close');
    if (closeBtn) closeBtn.onclick = () => wrap.remove();

    const recheckBtn = document.getElementById('ngi-lic-recheck');
    if (recheckBtn) recheckBtn.onclick = async () => {
      recheckBtn.textContent = 'Checking...';
      recheckBtn.disabled = true;
      const res = await checkLicense(true);
      if (res.allowed) {
        _removeLockOverlay();
      } else {
        recheckBtn.textContent = 'Recheck License';
        recheckBtn.disabled = false;
        const msg = document.getElementById('ngi-lic-msg');
        if (msg) msg.textContent = 'License is still paused. Contact NGI once payment is completed.';
      }
    };

    const actBtn = document.getElementById('ngi-lic-activate');
    if (actBtn) actBtn.onclick = async () => {
      const inp = document.getElementById('ngi-lic-key');
      const msg = document.getElementById('ngi-lic-msg');
      const ok = await activateLicense(inp ? inp.value : '');
      if (ok) {
        if (msg) { msg.style.color = '#16a34a'; msg.textContent = 'Lifetime license activated! Unlocking...'; }
        setTimeout(() => _removeLockOverlay(), 450);
      } else {
        if (msg) { msg.style.color = '#dc2626'; msg.textContent = 'Invalid activation key. Please contact NGI (+91 81878 27567).'; }
      }
    };

    if (isLocked && !_licObserver && global.MutationObserver) {
      _licObserver = new MutationObserver(() => {
        if (_licLocked && !document.getElementById('ngi-license-lock')) {
          _renderLockOverlay(_licState || evalRes, false);
        }
      });
      _licObserver.observe(document.body, { childList: true });
    }
  }

  async function checkLicense(forceRemote) {
    const remote = await _fetchRemoteLicense();
    const res = _evaluateLicense(remote);
    _licState = res;
    if (!res.allowed) {
      _renderLockOverlay(res, false);
    } else if (_licLocked) {
      _removeLockOverlay();
    }
    return res;
  }

  async function activateLicense(key) {
    const valid = await _verifyLifetimeKey(key);
    if (!valid) return false;
    const cache = _readLicCache();
    cache.lifetimeUnlocked = true;
    cache.lifetimeKeyActivated = true;
    cache.unlockedVia = 'activation_key';
    cache.unlockedAt = new Date().toISOString();
    _writeLicCache(cache);
    _licState = _evaluateLicense(null);
    return true;
  }

  function openLicenseModal() {
    const res = _licState || _evaluateLicense(null);
    _renderLockOverlay(res, res.allowed);
  }

  function _initLicenseGuard() {
    // Fast immediate local check before remote response
    const initial = _evaluateLicense(null);
    _licState = initial;
    if (!initial.allowed) _renderLockOverlay(initial, false);

    // Live remote check + instant 30-second Pause/Play polling + focus/online check
    checkLicense(true);
    setInterval(() => { checkLicense(true); }, 30 * 1000);
    global.addEventListener('focus', () => { checkLicense(true); });
    global.addEventListener('online', () => { checkLicense(true); });
    setInterval(() => {
      if (_licLocked && document.body && !document.getElementById('ngi-license-lock')) {
        _renderLockOverlay(_licState || initial, false);
      }
    }, 2000);

    // Owner shortcut: Ctrl + Shift + L to view status or enter Lifetime Activation Key
    global.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) {
        e.preventDefault();
        openLicenseModal();
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', _initLicenseGuard);
    } else {
      _initLicenseGuard();
    }
  }

  global.MediyodhaSuite = {
    STORAGE_KEY, DEFAULT_STATE, loadState, saveState, addAudit, subscribeSync, resetFactoryLedger,
    round2, fmtINR, fmtDate, daysUntilExpiry, escapeHtml, nextBarcode, renderBarcodeSvg, extractBarcodeCode, startLiveCameraScan,
    playBeep, attachHardwareScanner, computeBillTotals, computeITRReport, syncToGoogleSheets, flushSyncQueue, pullFromGoogleSheets, getSyncQueueCount,
    BARCODE_PRESETS, buildPrintHtml, buildClinicPrintHtml, buildBarcodeSheetHtml, buildITRPrintHtml, APPS_SCRIPT_TEMPLATE,
    license: { check: checkLicense, activate: activateLicense, openModal: openLicenseModal, getStatus: () => _licState }
  };
})(window);
