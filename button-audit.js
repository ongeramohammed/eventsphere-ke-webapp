const { chromium } = require('playwright');
const assert = require('assert');

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:8097').replace(/\/$/, '');

async function collect(page, path){
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  return await page.evaluate(() => [...document.querySelectorAll('button,a')].map((el, i) => ({
    i,
    tag: el.tagName.toLowerCase(),
    text: (el.innerText || el.getAttribute('aria-label') || el.id || el.href || '').trim().replace(/\s+/g,' ').slice(0,120),
    id: el.id || '',
    href: el.href || '',
    type: el.getAttribute('type') || '',
    disabled: el.disabled || false,
    visible: !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length)
  })));
}

async function run(){
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true, permissions:[] });
  const page = await context.newPage();
  const errors = [];
  page.on('console', msg => { if(['error','warning'].includes(msg.type())) errors.push(`${msg.type()}: ${msg.text()}`); });
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
  page.on('dialog', async d => { await d.accept().catch(()=>{}); });

  const inventory = {};
  for (const path of ['/index.html','/mvp.html','/staff-app.html','/ticket.html?pass=ES-VIP-001']) {
    inventory[path] = await collect(page, path);
  }
  console.log(JSON.stringify({inventory}, null, 2));

  // Command center navigation buttons
  await page.goto(BASE + '/mvp.html', { waitUntil:'networkidle' });
  for (const tab of ['overview','events','tickets','checkin','score','multisport','timing','replay','reports']) {
    await page.click(`#mvpNav button[data-tab="${tab}"]`);
    await page.waitForTimeout(50);
    const active = await page.$eval(`#${tab}`, el => el.classList.contains('active'));
    assert(active, `MVP nav button did not activate ${tab}`);
  }

  // Forms/actions on mvp page
  await page.click('#seedBtn');
  await page.waitForTimeout(100);
  await page.click('#mvpNav button[data-tab="events"]');
  await page.fill('#eventForm input[name="name"]', 'Button Audit Event');
  await page.fill('#eventForm input[name="venue"]', 'Audit Hall');
  await page.click('#eventForm button.primary');
  await page.waitForTimeout(100);
  assert((await page.locator('#eventsTable').innerText()).includes('Button Audit Event'), 'Save Event button failed');

  await page.click('#mvpNav button[data-tab="tickets"]');
  await page.fill('#ticketForm input[name="guest"]', 'Button Audit Guest');
  await page.fill('#ticketForm input[name="phone"]', '0722000000');
  await page.fill('#ticketForm input[name="amount"]', '250');
  await page.fill('#ticketForm input[name="mpesa"]', 'BTN123');
  await page.click('#ticketForm button.primary');
  await page.waitForSelector('#latestTicket canvas');
  const passId = await page.evaluate(() => JSON.parse(localStorage.getItem('eventsphere_ke_mvp_v2')).tickets.at(-1).id);
  assert((await page.locator('#latestTicket').innerText()).includes(passId), 'Generate Ticket button failed');

  await page.click('#mvpNav button[data-tab="checkin"]');
  await page.fill('#checkForm input[name="passId"]', passId);
  await page.click('#checkForm button.primary');
  await page.waitForTimeout(150);
  assert(/VALID|DUPLICATE|ALREADY/.test(await page.locator('#checkResult').innerText()), 'Validate Check In button failed');

  await page.click('#mvpNav button[data-tab="score"]');
  await page.fill('#scoreForm input[name="minute"]', '12');
  await page.fill('#scoreForm input[name="second"]', '34');
  await page.fill('#scoreForm input[name="team"]', 'Audit FC');
  await page.fill('#scoreForm input[name="player"]', 'Player One');
  await page.click('#scoreForm button.primary');
  await page.waitForTimeout(100);
  assert((await page.locator('#scoreTimeline').innerText()).includes('Player One'), 'Log Match Event button failed');

  await page.click('#mvpNav button[data-tab="multisport"]');
  await page.fill('#multiSportForm input[name="competitorA"]', 'A');
  await page.fill('#multiSportForm input[name="competitorB"]', 'B');
  await page.fill('#multiSportForm input[name="scoreA"]', '1');
  await page.fill('#multiSportForm input[name="scoreB"]', '0');
  await page.click('#multiSportForm button.primary');
  await page.waitForTimeout(100);
  assert((await page.locator('#multiSportsTable').innerText()).includes('A vs B'), 'Save Game Result button failed');

  await page.click('#mvpNav button[data-tab="timing"]');
  await page.fill('#raceForm input[name="bib"]', '101');
  await page.fill('#raceForm input[name="name"]', 'Runner One');
  await page.click('#raceForm button.primary');
  await page.waitForTimeout(100);
  assert((await page.locator('#raceTable').innerText()).includes('Runner One'), 'Capture Finish Time button failed');

  await page.click('#mvpNav button[data-tab="replay"]');
  await page.fill('#replayForm input[name="camera"]', 'Audit Cam');
  await page.fill('#replayForm input[name="time"]', '00:01:02');
  await page.fill('#replayForm input[name="note"]', 'Audit Replay');
  await page.click('#replayForm button.primary');
  await page.waitForTimeout(100);
  assert((await page.locator('#replayTimeline').innerText()).includes('Audit Replay'), 'Add Replay Tag button failed');

  await page.click('#mvpNav button[data-tab="reports"]');
  await page.click('#refreshReport');
  assert((await page.locator('#reportBox').inputValue()).includes('EVENTSPHERE KE'), 'Refresh Report button failed');
  await page.click('#copyReport');
  await page.click('#syncDashBtn');
  await page.click('#realtimeBtn');
  await page.click('#apiSave');
  await page.click('#exportBtn');

  // Staff app tabs and core action buttons
  await page.goto(BASE + '/staff-app.html?pass=' + encodeURIComponent(passId), { waitUntil:'networkidle' });
  for (const pane of ['scan','score','games','time','incident']) {
    await page.click(`.staff-tabs button[data-pane="${pane}"]`);
    await page.waitForTimeout(50);
    const active = await page.$eval(`#${pane}`, el => el.classList.contains('active'));
    assert(active, `Staff tab button did not activate ${pane}`);
  }
  await page.click('.staff-tabs button[data-pane="scan"]');
  await page.click('#staffCheck');
  await page.waitForTimeout(100);
  assert(/VALID|DUPLICATE|ALREADY/.test(await page.locator('#staffResult').innerText()), 'Staff Validate Ticket button failed');
  await page.click('#stopQrScan');
  await page.click('#apiSave');
  await page.click('#staffLiveBtn');

  await page.click('.staff-tabs button[data-pane="score"]');
  await page.fill('#scorePlayer','Audit Player');
  await page.click('#scoreNow');
  assert((await page.locator('#scoreOut').innerText()).includes('Saved'), 'Staff Capture Score Moment button failed');

  await page.click('.staff-tabs button[data-pane="games"]');
  await page.fill('#gameA','Audit A');
  await page.fill('#gameB','Audit B');
  await page.fill('#gameScoreA','2');
  await page.fill('#gameScoreB','1');
  await page.click('#gameSave');
  assert((await page.locator('#gameOut').innerText()).includes('Saved'), 'Staff Save Game Result button failed');

  await page.click('.staff-tabs button[data-pane="time"]');
  await page.fill('#bib','202');
  await page.click('#finishNow');
  assert((await page.locator('#finishOut').innerText()).includes('Finish saved'), 'Staff Capture Finish Time button failed');

  await page.click('.staff-tabs button[data-pane="incident"]');
  await page.fill('#incidentNote','Audit incident');
  await page.click('#incidentSave');
  assert((await page.locator('#incidentOut').innerText()).includes('Saved'), 'Staff Incident Save button failed');

  // Ticket page buttons/links
  await page.goto(BASE + '/ticket.html?pass=' + encodeURIComponent(passId), { waitUntil:'networkidle' });
  await page.click('#copyPass');
  const staffHref = await page.getAttribute('#staffLink','href');
  assert(staffHref.includes('staff-app.html') && staffHref.includes(passId), 'Open Staff Scanner link failed');

  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close();
  console.log(JSON.stringify({ok:true, passId}));
}
run().catch(err => { console.error(err); process.exit(1); });
