// MEDIYODHA™ 3-Office Real-CRM Google Sheets + Google Drive Backup Engine (v4)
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
  var cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
  var matchRow = -1;
  if (lastRow > 1) {
    var rows = sh.getRange(2, 1, lastRow - 1, 12).getValues();
    for (var i = 0; i < rows.length; i++) {
      var rPhone = String(rows[i][2] || '').replace(/\D/g, '').slice(-10);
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
}
