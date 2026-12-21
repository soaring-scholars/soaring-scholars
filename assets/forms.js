/*
 * Sends every website form to Janelle's Google Sheet (via Google Apps Script).
 *
 * SHEET_URL is the only line you ever need to change: paste the "Web app URL"
 * you get when you deploy the Apps Script (see google-apps-script/SETUP.md).
 */
var SHEET_URL = 'https://script.google.com/macros/s/AKfycbynDx-zi4WqeSF2445_kd3JWLGlvV8Ehc7T6gCBNWggtTKp0cQnD9JiffDvPxHecDQ0yQ/exec';

/*
 * formName: the label that appears in the sheet's "Form" column.
 * formData: a FormData object with the submitted fields.
 * Resolves to { ok: true } when the row was saved, { ok: false } otherwise.
 * Throws on a network failure, so callers' catch blocks still work.
 */
function sendToSheet(formName, formData) {
  var params = new URLSearchParams();
  var order = [];
  params.append('form', formName);
  formData.forEach(function (value, key) {
    if (typeof value !== 'string') return;
    params.append(key, value);
    if (key.charAt(0) !== '_' && order.indexOf(key) === -1) order.push(key);
  });
  // Tells the sheet which order to add new columns in (same order as the form).
  params.append('_order', JSON.stringify(order));

  // URL-encoded body = a "simple" request, which Apps Script accepts from any site.
  return fetch(SHEET_URL, { method: 'POST', body: params })
    .then(function (res) { return res.json(); })
    .then(function (data) { return { ok: data.result === 'success', data: data }; });
}
