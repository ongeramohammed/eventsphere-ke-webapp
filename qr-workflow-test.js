const { chromium } = require('playwright');
const assert = require('assert');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('console', msg => { if (['error','warning'].includes(msg.type())) errors.push(`${msg.type()}: ${msg.text()}`); });
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));

  const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:8097').replace(/\/$/, '');
  await page.goto(baseUrl + '/mvp.html', { waitUntil: 'networkidle' });
  await page.click('button[data-tab="tickets"]');
  await page.fill('#ticketForm input[name="guest"]', 'QR Test Guest');
  await page.fill('#ticketForm input[name="phone"]', '0722481199');
  await page.fill('#ticketForm input[name="amount"]', '1000');
  await page.fill('#ticketForm input[name="mpesa"]', 'RGTQR1');
  await page.click('#ticketForm button.primary');
  await page.waitForSelector('#latestTicket canvas');
  const ticket = await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('eventsphere_ke_mvp_v2'));
    return db.tickets[db.tickets.length - 1].id;
  });
  const qrPng = await page.$eval('#latestTicket canvas', c => c.toDataURL('image/png'));

  await page.goto(baseUrl + '/staff-app.html', { waitUntil: 'networkidle' });
  const decoded = await page.evaluate(async (dataUrl) => {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], 'ticket.png', { type: 'image/png' });
    return await window.EventSphereQR.decodeImageFile(file);
  }, qrPng);
  const decodedPass = await page.evaluate(value => window.EventSphereQR.extractPassCode(value), decoded);
  assert.strictEqual(decodedPass, ticket, `decoded QR ${decoded} did not contain ticket ${ticket}`);
  assert(decoded.includes('/ticket.html?pass='), `decoded QR should be an openable ticket URL: ${decoded}`);
  await page.evaluate(value => window.acceptScannedPass(value), decoded);
  await page.waitForFunction(() => document.querySelector('#staffResult')?.textContent.includes('VALID'), null, { timeout: 5000 });
  const duplicate = await page.evaluate(async value => { window.acceptScannedPass(value); await new Promise(r => setTimeout(r, 200)); return document.querySelector('#staffResult')?.textContent || ''; }, decoded);
  assert(duplicate.includes('ALREADY USED') || duplicate.includes('DUPLICATE'), 'duplicate scan was not blocked: ' + duplicate);
  assert(errors.length === 0, errors.join('\n'));
  await browser.close();
  console.log(JSON.stringify({ ok: true, ticket, decoded, duplicateBlocked: true }));
})().catch(err => { console.error(err); process.exit(1); });
