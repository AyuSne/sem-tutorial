import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { siteBase as base } from './site-paths.mjs';

const directory = '_scratch/review';
await mkdir(directory, { recursive: true });
const output = await mkdtemp(join(directory, base === '/' ? 'root-' : 'sub-'));
console.log('验收目录', output);
const errors = [];
const report = { base, errors, checks: [], visualReview: '待人工审片' };
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const home = 'http://127.0.0.1:' + server.port + base;
let browser;
let page;

function checked(name) {
  assert.deepEqual(errors, []);
  report.checks.push(name);
  console.log('通过', name);
}

async function open(options = {}) {
  page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1,
    reducedMotion: 'no-preference', colorScheme: 'light', ...options });
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(home) && response.status() >= 400)
      errors.push(response.status() + ' ' + response.url());
  });
  await page.goto(home);
  if (options.javaScriptEnabled !== false) await page.evaluate(() => document.fonts.ready);
}

const button = (name, scope = page) => scope.getByRole('button', {name, exact: true});
const click = (name, scope) => button(name, scope).click();
const panel = () => page.locator('.column-panel');
const chamber = () => page.locator('.chamber');
const settle = () => page.locator('.column-panel:not(.changing)').waitFor();
const settledChannel = () => page.locator('.chamber:not([data-switching])').waitFor();
const capture = async (name, element) => {
  await element.screenshot({path: join(output, name + '.png')});
};
async function slider(name, value, scope = page) {
  await scope.getByRole('slider', { name }).evaluate((input, next) => {
    input.value = String(next);
    input.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

async function barrierLab() {
  await open({reducedMotion:'reduce'});
  await page.goto(home+'chapters/02-electron-source-and-gun/#ch02-barrier-lab');
  const lab=page.locator('#ch02-barrier-lab');
  const reading=()=>lab.locator('.em-reading').innerText();
  await click('高能电子',lab);
  assert.match(await reading(),/可以越垒/);
  await click('热发射',lab);
  await click('3000 K',lab);
  assert.match(await reading(),/× 3.98/);
  await slider('热发射温度',3100,lab);
  await slider('表面功函数',3.1,lab);
  assert.match(await reading(),/× 4.25/);
  await capture('emission-temperature',lab);
  await click('肖特基降垒',lab);
  assert.match(await reading(),/0.379 eV/);
  await click('关场',lab);
  assert.match(await reading(),/未越过门槛/);
  await click('冷场隧穿',lab);
  assert.match(await reading(),/1.50 nm/);
  await click('1.5 V/nm',lab);
  assert.match(await reading(),/3.00 nm/);
  await click('放大尖端',lab);
  await capture('emission-wave',lab);
  const source=page.locator('[data-lab-action="barrier:radius"]');
  await source.click();
  const popup=page.locator('dialog[open]');
  await slider('小球半径',100,popup);
  assert.match(await popup.locator("svg").textContent(),/×5\.0/);
  await page.keyboard.press('Escape');
  await popup.waitFor({state:'hidden'});
  assert.ok(await source.evaluate(el=>document.activeElement===el));
  await page.setViewportSize({width:320,height:844});
  assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  checked('第二篇越垒、温度对照、降垒与关场、隧穿宽度、两球等势回位及窄屏');
  await page.close();
}

async function focusLab() {
  await open({reducedMotion:'reduce'});
  await page.goto(home+'chapters/04-aberrations-and-low-voltage/#ch04-spot-lab');
  const lab=page.locator('#ch04-spot-lab');
  const settled=(scope=lab)=>scope.locator('.evidence[aria-busy=false] .images').waitFor();
  const size=async()=> {
    await settled();
    return Number((await lab.locator('.mass span').first().innerText()).match(/[\d.]+/)[0]);
  };
  const envelope=async()=>Number((await lab.locator('.metric strong').last().innerText()).split(' ')[0]);
  const spot=async()=>lab.locator('.images canvas').first().evaluate(c=>c.toDataURL());
  const broad=await size();
  const original=await spot();
  await slider('入射环半径占孔半径',25,lab);
  assert.match(await lab.locator('.selection').innerText(),/-24.5 nm/);
  await slider('入射环半径占孔半径',100,lab);
  assert.match(await lab.locator('.selection').innerText(),/-392 nm/);
  assert.equal(await spot(),original);
  const before=await envelope();
  await click('最小弥散圆',lab);
  assert.ok(await size()<broad);
  assert.ok(Math.abs(before-4*await envelope())<.03);
  await capture('sphere-best',lab);
  await click('放大焦区',lab);
  await click('18 mrad',lab);
  await settled();
  assert.match(await lab.locator('.parameter').innerText(),/5.832 nm/);
  await click('9 mrad',lab);
  await settled();
  assert.match(await lab.locator('.parameter').innerText(),/0.729 nm/);
  const src=page.locator('[data-lab-action="spot:slow"]');
  await src.click();
  const popup=page.locator('.focus-popup[open]');
  await settled(popup);
  assert.match(await popup.locator('.selection').innerText(),/999.7 eV/);
  await click('移到所选焦点',popup);
  await settled(popup);
  assert.match(await popup.locator('.selection').innerText(),/落点离轴 0 nm/);
  await page.keyboard.press('Escape');
  await popup.waitFor({state:'hidden'});
  assert.ok(await src.evaluate(el=>document.activeElement===el));
  assert.match(await lab.locator('.parameter').innerText(),/0.729 nm/);
  await click('色差 · 电子能量',lab);
  const low=await size();
  assert.equal(await envelope(),14.4);
  await capture('chromatic-low',lab);
  await click('20 kV',lab);
  assert.ok(await size()<low);
  assert.equal(await envelope(),.72);
  await capture('chromatic-high',lab);
  await slider('色差能量展宽',0,lab);
  assert.ok(await size()>0);
  assert.equal(await envelope(),0);
  await click('磁场追迹',lab);
  await lab.getByText('快电子',{exact:true}).waitFor();
  await click('综合调节',lab);
  await click('像散与 90° 翻转',lab);
  await lab.getByRole('button',{name:'欠焦焦线'}).waitFor();
  await click('像散 · 八极校正',lab);
  const metrics = () => lab.locator('.stig .metric strong').allTextContents();
  assert.deepEqual(await metrics(),['200.0 μm','竖向']);
  await click('只看先聚射线',lab);
  await click('焦区全景',lab);
  await click('穿焦观察',lab);
  assert.deepEqual(await metrics(),['200.0 μm','圆斑']);
  await click('穿焦观察',lab);
  assert.deepEqual(await metrics(),['200.0 μm','横向']);
  await capture('stig-over',lab);
  await click('俯看八极',lab);
  await click('试 30° 像散',lab);
  await click('只调 X',lab);
  assert.deepEqual(await metrics(),['173.2 μm','135°']);
  await capture('stig-single',lab);
  await slider('八极 Stig Y',-86.6,lab);
  assert.deepEqual(await metrics(),['0.0 μm','圆斑']);
  await click('断电',lab);
  assert.deepEqual(await metrics(),['200.0 μm','120°']);
  await click('双路抵消',lab);
  await capture('stig-pair',lab);
  const originalLine=page.locator('[data-lab-action="spot:astig-middle"]');
  await originalLine.click();
  await popup.locator('.stig').waitFor();
  assert.match(await popup.locator('.result').innerText(),/焦线仍分开/);
  await page.keyboard.press('Escape');
  await popup.waitFor({state:'hidden'});
  assert.ok(await originalLine.evaluate(el=>document.activeElement===el));
  await click('回焦区复查',lab);
  assert.deepEqual(await metrics(),['0.0 μm','圆斑']);
  await click('穿焦观察',lab);
  assert.deepEqual(await metrics(),['0.0 μm','圆斑']);
  checked('第四篇两焦线、方向翻转、双路抵消、穿焦复查与弹窗现场隔离');
  await click('球差 · 入射位置',lab);
  await settled();
  for(const width of [390,320]){
    await page.setViewportSize({width,height:844});
    assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await capture('sphere-'+width,lab);
  }
  await page.setViewportSize({width:1440,height:960});
  await lab.locator('a[href*="ch06-resolution-lab"]').click();
  await page.locator('#ch06-resolution-lab').getByText(/第四篇二维物理束斑核.*球差穿焦/).waitFor();
  checked('第四篇入射环、最小圆、能量焦移、单能反例、原句返回及第六篇传递');
  await page.close();
}

async function scanLab() {
  await open({reducedMotion:'reduce'});
  await click('放大镜筒');
  await page.getByRole('link',{name:'上下扫描',exact:true}).click();
  const lab = page.locator('#pivot');
  const modal = page.locator('#big[open]');
  const shows = (scope, text) => scope.getByText(text,{exact:true}).waitFor();
  await shows(lab,'穿过光阑中心');
  await capture('scan-dual',lab);
  await click('单偏转',lab);
  await shows(lab,'射线被孔板截断');
  await capture('scan-single',lab);
  await slider('目标偏移',27,lab);
  await shows(lab,'过孔但偏轴');
  await slider('目标偏移',28,lab);
  await shows(lab,'射线被孔板截断');
  await click('双偏转',lab);
  await shows(lab,'穿过光阑中心');
  await click('XY 线圈',lab);
  await slider('相对电流',100,lab);
  await click('Y 偏转',lab);
  await click('反向',lab);
  assert.equal(await lab.getByRole('slider').inputValue(),'-100');
  await capture('scan-coil',lab);
  await click('逐行扫描',lab);
  await click('到行末',lab);
  await shows(lab,'第 1 行 · 第 24 列');
  await click('单步',lab);
  await shows(lab,'行回扫 · 不写入');
  assert.match(await lab.locator('.outer').innerText(), /已写 24 .*灰度 —/);
  await capture('scan-blank',lab);
  await slider('扫描进度',29,lab);
  await shows(lab,'第 2 行 · 第 1 列');
  await click('俯看样品',lab);
  await capture('scan-sample',lab);
  const source = page.locator('[data-phrase-action="scan-preset"][data-phrase-arg="single"]');
  await source.click();
  await shows(modal,'射线被孔板截断');
  await page.keyboard.press('Escape');
  await shows(lab,'第 2 行 · 第 1 列');
  assert.ok(await source.evaluate(el => el===document.activeElement));
  await page.locator('#pivot [data-closeup="sample"]').waitFor();
  const raster = page.locator('#raster');
  await slider('像素列、行',47,raster);
  await click('在三维中看这一点',raster);
  await shows(modal,'第 2 行 · 第 24 列');
  await click('单步',modal);
  await shows(modal,'行回扫 · 不写入');
  await page.keyboard.press('Escape');
  await shows(lab,'第 2 行 · 第 1 列');
  await click('回到束路',lab);
  await slider('扫描进度',456,lab);
  await click('播放',lab);
  await shows(lab,'第 16 行 · 第 24 列');
  await shows(lab,'重播');
  await click('重播',lab);
  await click('暂停',lab);
  await slider('扫描进度',197,lab);
  await click('放大倍率',lab);
  const screen = lab.locator('.monitor canvas');
  const measure = () => screen.evaluate(el => {
    const data = el.getContext('2d').getImageData(0,128,256,1).data;
    const profile = Array.from({length:256},(_,i)=>data[i*4]);
    return {width:el.clientWidth, height:el.clientHeight, centre:profile[128],
      peak:Math.max(...profile.slice(78,178))};
  });
  const screenWidth = (await measure()).width;
  for (const [width,mag] of [[100,'1,000×'],[10,'10,000×'],[1,'100,000×'],[.2,'500,000×']]) {
    await click(width+' μm',lab);
    await shows(lab,mag);
    assert.equal((await measure()).width,screenWidth);
    assert.equal(await lab.getByRole('slider',{name:'扫描电流幅度'}).getAttribute('aria-valuetext'),width+'%');
    assert.equal(+(await lab.locator('.specimen rect').getAttribute('width')),width*2.56);
    await capture('mag-'+width,lab);
    if(width<=1) {
      const {centre,peak}=await measure();
      assert.equal(centre,peak);
    }
  }
  await shows(lab,'束斑约 64 格');
  await click('2 nm',lab);
  await shows(lab,'双峰间出现低谷');
  const resolved=await measure();
  assert.ok(resolved.centre<.65*resolved.peak);
  assert.equal(resolved.width,screenWidth);
  await capture('mag-resolved',lab);
  const empty = page.locator('[data-phrase-action="magnification"][data-phrase-arg="empty"]');
  await empty.click();
  await shows(modal,'100,000×');
  await shows(modal,'空放大 · 仍是单峰');
  await page.keyboard.press('Escape');
  await shows(lab,'500,000×');
  await shows(lab,'双峰间出现低谷');
  assert.ok(await empty.evaluate(el=>el===document.activeElement));
  await click('逐行扫描',lab);
  assert.equal(await lab.getByRole('slider').inputValue(),'197');
  checked('固定画幅、扫描范围、单峰与双峰、空放大原句返回');
  for (const width of [390,320]) {
    await page.setViewportSize({width,height:844});
    for (const el of [lab,raster])
      assert.ok(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await capture('scan-'+width,lab);
    await click('放大倍率',lab);
    assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await capture('mag-mobile-'+width,lab);
    await click('逐行扫描',lab);
  }
  checked('XY 受力、扫描支点、回扫消隐、三维落点与原句返回');
  await page.close();
}

async function columnLabs() {
  await open({ reducedMotion: 'reduce' });
  await click('放大镜筒');
  await click('三级偏转');
  await page.getByRole('link', {name:'进入选孔实验 →'}).click();
  const sap = page.locator('#sap');
  const condense = page.locator('#condense');
  const aperture = page.locator('#aperture3d');
  const ui = (scope, key) => scope.locator(`[data-ui="${key}"]`).click();
  const detail = (scope, key) => scope.locator(`[data-detail="${key}"]`).click();
  const expectText = (scope, value) => scope.getByText(value, {exact:true}).waitFor();
  await detail(sap, 'bore');
  await expectText(sap, '44.7%');
  await capture('bore', sap);
  await slider('钼片厚度 t', 120, sap);
  await expectText(sap, '0.0%');
  await capture('bore-stop', sap);
  await ui(sap, 'st4');
  await expectText(sap, '100.0%');
  await capture('bore-through', sap);
  const before = page.url();
  const source = page.locator('[data-phrase-arg="thickSlope"]');
  await source.click();
  const dialog = page.locator('#big[open]');
  await expectText(dialog, '10.4%');
  await ui(dialog, 'st4');
  await expectText(dialog, '100.0%');
  await page.keyboard.press('Escape');
  await expectText(sap, '100.0%');
  assert.equal(page.url(),before);
  assert.ok(await source.evaluate(el => document.activeElement === el));
  assert.equal(await sap.locator('[data-key="thick"]').inputValue(), '120');
  await click('多孔盘', sap);
  await click('选孔 7.5 μm', sap);
  await sap.locator('[data-ui="dhole5"][aria-pressed="true"]').waitFor();
  await capture('disk', sap);
  await detail(aperture, 'strip');
  await click('选孔 120 μm', aperture);
  await expectText(aperture, '120 μm 孔');
  await capture('strip', aperture);
  await click('电子对中', aperture);
  await slider('纯平移 Shift', 35, aperture);
  await expectText(aperture, '部分截断');
  await ui(aperture, 'alignZero');
  await expectText(aperture, '已精准对中 ✓');
  await detail(condense, 'd2');
  await expectText(condense, 'd₂ = 2 μm');
  await capture('first-image', condense);
  await detail(condense, 'spray');
  await slider('C1 像距 v₁', 52, condense);
  await condense.locator(".primary").filter({hasText:"100%"}).waitFor();
  await click('变焦锁焦', condense);
  await detail(condense, 'd3');
  await expectText(condense, '像面位置　232.00 mm');
  await capture('second-image', condense);
  await ui(condense, 'zoomLock');
  await condense.locator('.outer').filter({hasText:'漂移'}).waitFor();
  await click('偏转选孔', sap);
  await detail(sap, 'bore');
  for (const width of [390,320]) {
    await page.setViewportSize({width,height:844});
    for (const station of [sap, aperture, condense])
      assert.ok(await station.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await capture('selector-' + width, sap);
  }
  checked('第三篇束腰、换孔、擦边、斜穿截止与原句返回');
  await page.close();
}

async function reader() {
  await open();
  await button('放大样品室').waitFor();
  assert.ok(await page.evaluate(() => [...document.styleSheets].some(sheet =>
    sheet.href && sheet.href.startsWith(document.baseURI) && sheet.cssRules.length)));
  await page.screenshot({path: join(output, 'home.png')});
  checked('首页样式表与样品室入口');
  await click('放大镜筒');
  await click('四级偏转');
  await page.waitForFunction(() => document.querySelector('.column-lines text') !== null);
  await capture('column', panel());
  await click('← 整机');
  await click('放大样品室');
  await page.locator('.column-panel.changing').waitFor();
  await page.keyboard.press('Escape');
  await settle();
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === '放大样品室');
  await click('放大样品室');
  await settle();
  await chamber().locator('canvas.lens').waitFor();
  assert.equal(new URL(page.url()).pathname, base);
  const progress = page.getByLabel('回放进度');
  const initial = await progress.inputValue();
  await page.waitForFunction(value => document.querySelector('[aria-label="回放进度"]').value !== value, initial);
  await click('暂停');
  await slider('回放进度', .51);
  await capture('et', panel());
  checked('镜筒对照、原位进入、Esc 中断、播放与暂停');
  await slider('WD', 8.8);
  assert.match(await page.locator('.result').innerText(), /撞到网丝/);
  assert.equal(await button('导光').count(), 0);
  await slider('WD', 8.5);
  await click('−50 V');
  assert.match(await page.locator('.result').innerText(), /偏转离开/);
  await click('BSE');
  assert.match(await page.locator('.result').innerText(), /击中闪烁体/);
  await click('导光');
  await capture('light', panel());
  await click('恢复原例');
  await slider('回放进度', .51);
  checked('ET 撞网、负偏压、BSE 命中和读出');
  const names = ['侧装 ET', '镜筒内 In-lens', '环状分瓣 BSE', 'X 射线 EDS'];
  const pairs = new Set();
  let previous = 0;
  for (const target of [1,2,3,2,0,2,1,3,1,0,3,0]) {
    await click(names[target]);
    await page.locator('.chamber[data-switching]').waitFor();
    await settledChannel();
    assert.equal(await button(names[target]).getAttribute('aria-pressed'), 'true');
    assert.equal(Number(await progress.inputValue()), .51);
    pairs.add(previous + '-' + target);
    previous = target;
  }
  assert.equal(pairs.size, 12);
  checked('四通道 12 种有向切换与暂停进度');
  for (const width of [1156,1024,961,960,768,390,320]) {
    await page.setViewportSize({width, height:844});
    const bounds = await panel().evaluate(node => [node.clientWidth, node.scrollWidth]);
    assert.ok(bounds[1] <= bounds[0] + 1, width + ' px 容器溢出 ' + bounds);
    if (width === 390 || width === 320) await capture('mobile-' + width, panel());
  }
  for (const index of [1, 2, 3, 0, 2]) await click(names[index]);
  await settledChannel();
  assert.equal(await page.locator('canvas.channel-blend').count(), 0);
  await slider('倾转',30);
  const before = await readMeters();
  await click('遮住 A');
  await capture('tilt', panel());
  const after = await readMeters();
  assert.ok(before.every(value => value > 0));
  assert.deepEqual(after, [0, ...before.slice(1)]);
  await slider('WD', 5);
  await slider('倾转', 70);
  await page.getByText(/台缘可能干涉/).waitFor();
  assert.equal(await page.locator('.sectors').count(), 0);
  await slider('倾转',0);
  assert.ok((await readMeters())[1] > after[1]);
  checked('遮片独立响应、条长与读数、干涉停收及恢复');
  await slider('WD',8.8);
  await click('转台 0° ↻');
  await page.locator('.continue').click();
  assert.ok(new URL(page.url()).pathname.startsWith(base + 'chapters/05-'));
  const local = page.locator('.lab5[data-kind="chamber"]');
  await button('打开 A', local).waitFor();
  assert.equal(await local.getByRole('slider', {name:'WD'}).inputValue(), '8.8');
  await button('转台 90° ↻', local).waitFor();
  for (const name of ['X 射线 EDS', '环状分瓣 BSE']) {
    await click(name, local);
    await local.locator('.chamber[data-switching]').waitFor();
    await local.locator('.chamber:not([data-switching])').waitFor();
  }
  await button('打开 A', local).waitFor();
  checked('断点、320 px 连点、倾转、进入第五篇保留条件');
  await page.setViewportSize({width:1440,height:960});
  await local.getByRole('button', {name:/比较四瓣/}).click();
  const contrast = page.locator('.lab5[data-kind="contrast"]');
  await contrast.locator('.l5-transfer').click();
  const sampling = page.locator('.lab5[data-kind="sampling"]');
  await sampling.getByText(/四瓣 · WD 8\.8 mm/).waitFor();
  assert.match(await sampling.innerText(), /样品 90°\s*·\s*遮住 A/);
  checked('第五篇成像到第六篇采样保留 WD、转台和遮片');
  await page.goBack();
  assert.equal(new URL(page.url()).hash, '#ch05-contrast-lab');
  await contrast.locator('.l5-transfer').waitFor();
  await page.waitForFunction(() => {
    const box=document.getElementById('ch05-contrast-lab')?.getBoundingClientRect();
    return box && box.bottom>100 && box.top<innerHeight/2;
  });
  checked('浏览器后退回到发起采样的反差站');
  await page.close();
}

async function readMeters() {
  const meters = await page.locator('.sectors .meter').evaluateAll(elements => elements.map(element => ({
    full: element.getBoundingClientRect().width,
    bar: element.firstElementChild.getBoundingClientRect().width,
    percent: Number(element.parentElement.innerText.match(/([\d.]+)%/)[1])
  })));
  assert.equal(meters.length, 4);
  const scale = Number((await page.locator('.readout').innerText()).match(/各瓣量程 0–(\d+)%/)[1]);
  for (const {full, bar, percent} of meters) {
    assert.ok(full >= 55 && Math.abs(full - meters[0].full) < 1);
    assert.ok(bar <= full && Math.abs(bar - full * percent / scale) < .2);
    if (percent === 0) assert.equal(bar, 0);
  }
  return meters.map(item => item.percent);
}

async function frames() {
  await open();
  await button('放大样品室').waitFor();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1300));
  const shots = [];
  const views = [];
  const press = name => button(name).evaluate(node => node.click());
  const still = async () => {
    const bounds = await panel().boundingBox();
    const image = await page.screenshot({clip: bounds});
    const area = await page.locator('.chamber, .column-stage:visible').last().boundingBox();
    views.push(await page.screenshot({clip: area}));
    shots.push(await sharp(image).resize(328,396,{fit:'contain',background:'#faf9f4'}).png().toBuffer());
  };
  const sequence = async (name, times) => {
    await press(name);
    for (const delta of times) {
      await page.clock.runFor(delta);
      await still();
    }
  };
  await still();
  await sequence('放大样品室', [416,320,304]);
  await press('暂停');
  await slider('回放进度', .59);
  for (const mode of ['镜筒内 In-lens','环状分瓣 BSE','X 射线 EDS','侧装 ET'])
    await sequence(mode, [128,192,192,288]);
  await sequence('← 整机',[128,256,224,288]);

  await sharp({create:{width:1312,height:2376,channels:3,background:'white'}})
    .composite(shots.map((input,index)=>({input,left:index%4*328,top:Math.floor(index/4)*396})))
    .png().toFile(join(output,'frames.png'));
  assert.ok(await shotsDiffer(shots[0], shots[1]), '整机推进帧没有变化');
  for (let row = 1; row <= 4; row++) {
    assert.ok(await shotsDiffer(views[row*4], views[row*4+2]), '通道镜头缺少可见变化');
  }
  assert.ok(await shotsDiffer(shots[20], shots[22]), '回程帧没有变化');
  checked('24 帧对照图已生成，需逐帧审阅');
  await page.close();
}

async function shotsDiffer(first, second) {
  const pixels = buffer => sharp(buffer).resize(320,180,{fit:'fill'}).greyscale().raw().toBuffer();
  const [before,after] = await Promise.all([pixels(first),pixels(second)]);
  let changed = 0;
  for (let index = 0; index < before.length; index++)
    if (Math.abs(before[index] - after[index]) > 22) changed++;
  return changed > before.length * .01;
}

async function fieldAndEmission() {
  await open();
  await click('放大电子枪');
  await settle();
  await panel().locator('.machine canvas').waitFor();
  await click('韦内尔特杯');
  await click('看这里的电场 →');
  const field = panel().locator('.field-view');
  await field.locator('canvas').waitFor();
  async function checkArrows(name) {
    // Read the actual stroke and projected shaft, including parent rotation and reflection.
    const arrows = await field.evaluate(node => {
      const paths = [...node.querySelectorAll('.probe-arrow')];
      return ['.ef', '.force'].map(selector => {
        const label = node.querySelector(selector);
        const color = getComputedStyle(label).color;
        const path = paths.find(p => getComputedStyle(p).stroke === color);
        if (!path) throw Error('缺少与图例同色的箭头 ' + selector);
        const matrix = path.getScreenCTM();
        const start = path.getPointAtLength(0).matrixTransform(matrix);
        const end = path.getPointAtLength(24).matrixTransform(matrix);
        const angle = Math.atan2(end.y-start.y,end.x-start.x);
        const actual = '→↘↓↙←↖↑↗'[(Math.round(angle*4/Math.PI)+8)%8];
        return {actual,expected:label.innerText.trim().slice(-1)};
      });
    });
    for (const arrow of arrows) assert.equal(arrow.actual,arrow.expected,name);
    await capture(name,field);
  }
  const force = field.locator('.force');
  const voltage = field.locator('strong');
  assert.match(await force.innerText(),/↓/);
  assert.equal(await voltage.innerText(),'13 V');
  await checkArrows('probe-open');
  await click('杯极 −500 V');
  assert.match(await force.innerText(),/↑/);
  assert.equal(await voltage.innerText(),'-11 V');
  await checkArrows('probe-cutoff');
  await click('偏轴');
  await field.getByText(/偏轴探针/).waitFor();
  await checkArrows('probe-offset');
  await click('回轴');
  await click('全枪');
  await click('纵剖');
  await click('场方向');
  await page.getByLabel('轴上探针').press('End');
  await click('肖特基');
  await click('阳极');
  await click('阳极 20 kV');
  await checkArrows('probe-accelerate');
  assert.match(await force.innerText(),/↓/);
  await click('阳极 1 kV');
  await checkArrows('probe-retard');
  assert.match(await force.innerText(),/↑/);
  await capture('field-retard',panel());
  await click('▷ 电子行程');
  await click('减速');
  const pos=await page.getByLabel('电子行程进度').inputValue();
  await click('空间电场');
  await click('回到行程');
  assert.equal(await page.getByLabel('电子行程进度').inputValue(),pos);
  await button('播放').waitFor();
  for (const [source,reading] of [['肖特基','降低 0.38 eV'],['冷场','1.50 nm'],['钨灯丝','× 1.00'],['LaB₆','× 1.00']]) {
    await click(source);
    await click('发射');
    assert.equal(await panel().locator('.surface-note b').innerText(),reading);
    if(source==='冷场'){
      await page.getByLabel('表面局部场强').press('End');
      assert.equal(await panel().locator('.surface-note b').innerText(),'0.90 nm');
    }
    if(source==='钨灯丝'){
      await page.getByLabel('加热温度').press('End');
      assert.equal(await panel().locator('.surface-note b').innerText(),'× 3.98');
    }
  }
  await click('冷场');
  await click('发射');
  await click('切换明暗');
  for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    assert.ok(await panel().evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await capture('surface-'+width,panel());
  }
  await click('空间电场');
  assert.ok(await panel().evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await capture('field-mobile',panel());
  await click('← 看装配');
  await panel().locator('.machine canvas').waitFor();
  await page.close();
  checked('枪室等势面、偏轴探针、力的反向、行程复位、四源表面机制和窄屏');
}

async function gunReplay(){
  await open();
  await click('看外观');
  await page.locator('.column-pin').first().waitFor({state:'hidden'});
  await capture('housing', panel());
  await click('看半剖');
  await page.locator('.column-pin').first().waitFor();
  await click('放大电子枪');
  await settle();
  await panel().locator('.machine canvas').waitFor();
  await click('▷ 电子行程');
  const ruler=page.getByLabel('电子行程进度');
  await page.waitForFunction(()=>Number(document.querySelector('[aria-label="电子行程进度"]').value)>4);
  await click('暂停');
  const position=await ruler.inputValue();
  await page.waitForTimeout(140);
  assert.equal(await ruler.inputValue(),position);
  await click('穿过杯孔');
  await capture('gun-cup',panel());
  await click('出枪');
  await panel().getByText('10.00 keV',{exact:true}).waitFor();
  await click('−500 V');
  await click('折返');
  await capture('gun-cutoff',panel());
  await click('回到阴极');
  await panel().getByText('0.20 eV',{exact:true}).waitFor();
  await click('肖特基');
  await click('20 kV');
  await click('引出极');
  await panel().getByText('4.00 keV',{exact:true}).waitFor();
  await capture('gun-extraction',panel());
  await ruler.press('End');
  await panel().getByText('20.00 keV',{exact:true}).waitFor();
  await click('1 kV');
  await click('出枪');
  await panel().getByText('1.00 keV',{exact:true}).waitFor();
  await click('切换明暗');
  for (const width of [390,320]){
    await page.setViewportSize({width,height:844});
    assert.ok(await panel().evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await capture('flight-'+width,panel());
  }
  await click('← 看装配');
  await button('尖端 ×3').waitFor();
  await page.close();
  await open({reducedMotion:'reduce'});
  await click('放大电子枪');
  await panel().locator('.machine canvas').waitFor();
  await click('▷ 电子行程');
  assert.equal(await page.getByLabel('电子行程进度').inputValue(),'0');
  await button('播放').waitFor();
  await page.keyboard.press('Escape');
  await button('放大电子枪').waitFor();
  checked('同角度外观与剖切、热枪通过与折返、双间隙加减速、播放和键盘、暗色窄屏和减动效');
  await page.close();
}

async function gunAndVacuum() {
  await open();
  await button('放大电子枪').waitFor();
  const canvas = page.locator('.column-canvas');
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x+box.width*.25,box.y+box.height*.5);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.25+420,box.y+box.height*.5,{steps:15});
  await page.mouse.up();
  await page.locator('.column-pin').first().waitFor({state:'hidden'});
  await capture('rear',panel());
  await canvas.dblclick();
  await page.locator('.column-pin').first().waitFor();
  await click('沿束观察');
  await page.getByLabel('沿束位置').press('End');
  await panel().getByText(/9.*样品落点/).waitFor();
  await page.keyboard.press('Escape');
  await click('放大电子枪');
  await panel().locator('.machine canvas').waitFor();
  await page.keyboard.press('Escape');
  await settle();
  await click('放大电子枪');
  await settle();
  await click('肖特基');
  await page.reload();
  await panel().locator('.machine canvas').waitFor();
  assert.equal(await button('肖特基').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('.chapter-row.chosen').innerText(), /电子源/);
  await click('引出极');
  await capture('gun',panel());
  await click('尖端 ×3');
  await click('沿孔看');
  await panel().getByText('阳极孔',{exact:true}).waitFor();
  await capture('axial',panel());
  await click('沿孔看');
  await panel().getByText('ZrO/W(100)',{exact:true}).first().waitFor();
  assert.equal(await button('尖端 ×3').getAttribute('aria-pressed'),'true');
  await panel().locator('.continue').click();
  const assembly = page.locator('#ch02-assembly-lab');
  await assembly.locator('.machine canvas').waitFor();
  assert.equal(await button('肖特基',assembly).getAttribute('aria-pressed'),'true');
  for (const name of ['钨灯丝','LaB₆','肖特基','冷场']) {
    await click(name,assembly);
    assert.equal(await button(name,assembly).getAttribute('aria-pressed'),'true');
    assert.equal(await button('引出极',assembly).count(),Number(['肖特基','冷场'].includes(name)));
  }
  await click('复位',assembly);
  await assembly.getByRole('slider',{name:'拆解'}).press('End');
  await click('沿孔看',assembly);
  await click('沿孔看',assembly);
  assert.equal(await assembly.getByRole('slider',{name:'拆解'}).inputValue(),'100');
  for (const width of [320,390,1024,1440]) {
    await page.setViewportSize({width,height:844});
    assert.ok(await assembly.evaluate(a=>a.scrollWidth<=a.clientWidth+1));
    if(width===390) await capture('gun-mobile',assembly);
  }
  await page.goto(home+'chapters/07-vacuum-artifacts-and-automation/#ch07-vacuum-lab');
  const vacuum = page.locator('#ch07-vacuum-lab');
  await vacuum.getByRole('slider',{name:'转动剖面'}).waitFor();
  for (const [preset,pressure] of [['高真空','1.0e-4 Pa'],['局部低真空','8.0e+1 Pa'],
      ['常压起点','1.0e+5 Pa'],['高真空','1.0e-4 Pa'],['局部低真空','8.0e+1 Pa']]) {
    await click(preset,vacuum);
    assert.equal(await button(preset,vacuum).getAttribute('aria-pressed'),'true');
    assert.ok((await vacuum.innerText()).includes(pressure));
  }
  await capture('vacuum',vacuum);
  checked('背面遮挡、沿束定位、枪型与视角恢复、窄屏、真空预设连续切换');
  await page.close();
}

async function alternatives() {
  await open({reducedMotion:'reduce'});
  await click('放大样品室');
  await chamber().waitFor();
  assert.equal(await page.locator('.column-panel.changing').count(), 0);
  assert.equal(await page.getByLabel('回放进度').inputValue(), '1');
  await page.reload();
  await chamber().waitFor();
  assert.match(await page.locator('.chapter-row.chosen').innerText(), /探测/);
  await click('镜筒内 In-lens');
  assert.equal(await page.locator('[data-switching]').count(),0);
  await page.keyboard.press('Escape');
  await button('放大样品室').waitFor();
  await page.close();
  for (const javaScriptEnabled of [false,true]) {
    await open({javaScriptEnabled});
    if (javaScriptEnabled) {
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(kind,...args) {
          return kind === 'webgl2' ? null : original.call(this,kind,...args);
        };
      });
      await page.reload();
      await page.locator('astro-island:not([ssr])').first().waitFor({state:'attached'});
    }
    await page.locator('.column-still').waitFor();
    await page.locator('.column-still').evaluate(image => image.decode());
    assert.equal(await page.locator('.column-pins a').count(),5);
    await page.close();
  }
  checked('减少动态效果、无脚本、无 WebGL 入口');
}

try {
  browser = await chromium.launch({channel:process.env.ATLAS_BROWSER || 'chrome',
    args:['--enable-unsafe-swiftshader']});
  report.browser = browser.version();
  await barrierLab();
  await focusLab();
  await scanLab();
  await columnLabs();
  await fieldAndEmission();
  await gunReplay();
  await gunAndVacuum();
  await reader();
  await frames();
  await alternatives();
} catch (error) {
  report.failure = String(error);
  if (page && !page.isClosed()) await page.screenshot({path:join(output,'failure.png')}).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  await server.stop();
  await writeFile(join(output,'result.json'), JSON.stringify(report,null,2));
}
