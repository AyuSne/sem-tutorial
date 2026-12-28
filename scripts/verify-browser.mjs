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

async function alternatives() {
  await open({reducedMotion:'reduce'});
  await click('放大样品室');
  await chamber().waitFor();
  assert.equal(await page.locator('.column-panel.changing').count(), 0);
  assert.equal(await page.getByLabel('回放进度').inputValue(), '1');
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
