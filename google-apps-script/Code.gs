/**
 * Sổ lời chúc thiệp cưới — Google Apps Script (dán vào Extensions → Apps Script của Google Sheet).
 *
 * POST  : thiệp gửi { name, message, attend } → thêm 1 dòng vào sheet "LoiChuc".
 * GET   : trả về danh sách (Tên, Lời chúc, Tham dự, Thời gian) để hiển thị trên thiệp.
 *         Thiệp chỉ hiện "Tham dự" khi bật data-show-attend="true" trong index.html.
 *
 * Cột trong sheet: Thời gian | Tên | Lời chúc | Tham dự | Hiện
 *   - "Tham dự": Có / Không.
 *   - Bỏ tích cột "Hiện" (hoặc ghi FALSE) để ẩn một lời chúc khỏi thiệp.
 */

const SHEET_NAME = 'LoiChuc';
const MAX_ITEMS = 300; // số lời chúc tối đa trả về cho thiệp

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = clean_(data.name, 60);
    const message = clean_(data.message, 500);
    const attend = data.attend === 'yes' ? 'Có' : data.attend === 'no' ? 'Không' : '';
    if (!name) return json_({ ok: false, error: 'missing name' });

    const now = new Date();
    const sh = sheet_();
    sh.appendRow([now, safe_(name), safe_(message), attend, true]);
    sh.getRange(sh.getLastRow(), 5).insertCheckboxes().check();

    return json_({ ok: true, item: { name: name, message: message, attend: data.attend === 'yes' || data.attend === 'no' ? data.attend : '', time: now.toISOString() } });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const sh = sheet_();
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues() : [];
  const items = rows
    .filter(function (r) { return r[1] && (r[2] || r[3]) && r[4] !== false && String(r[4]).toUpperCase() !== 'FALSE'; })
    .map(function (r) {
      const attend = r[3] === 'Có' ? 'yes' : r[3] === 'Không' ? 'no' : '';
      return { name: String(r[1]), message: String(r[2]), attend: attend, time: new Date(r[0]).toISOString() };
    })
    .reverse() // mới nhất lên đầu
    .slice(0, MAX_ITEMS);
  return json_({ ok: true, items: items });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Thời gian', 'Tên', 'Lời chúc', 'Tham dự', 'Hiện']);
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('HH:mm dd.MM.yyyy');
  }
  return sh;
}

function clean_(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

// Chặn chèn công thức: nội dung bắt đầu bằng = + - @ sẽ được lưu như chữ thường
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
