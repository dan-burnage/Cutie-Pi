// Exercise the real guide offline, advancing its frame clock deterministically.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function check(browser, width, height) {
  const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.request().url().startsWith('file://')
    ? route.continue() : route.abort());
  await page.addInitScript(() => {
    let time = 0, pending = [];
    window.requestAnimationFrame = callback => pending.push(callback);
    window.advance = ms => {
      const callbacks = pending;
      pending = [];
      time += ms;
      callbacks.forEach(fn => fn(time));
      return pending.length;
    };
  });
  await page.goto(pathToFileURL(path.resolve('docs/index.html')).href);
  const { clip, marks } = await page.evaluate(async () => {
    await document.fonts.ready;
    window.advance(16);
    const el = document.getElementById('scene');
    if (el.hidden) throw new Error('WebGL 2 is required for this check');
    const {x,y,width,height} = el.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const focus = top + Math.min(80,(innerHeight-top)*.15);
    const marks = ['start','join','library'].map(id =>
      Math.round(document.getElementById(id).getBoundingClientRect().top-focus));
    return { clip:{x,y,width,height}, marks };
  });
  const capture = () => page.screenshot({clip});
  const move = (y, settle=true) => page.evaluate(([y,settle]) => {
    scrollTo(0,y);
    document.dispatchEvent(new Event('scroll'));
    const next = window.advance(16);
    return settle ? window.advance(900) : next;
  },[y,settle]);

  for (const mark of marks) {
    const offset = Math.min(100,Math.round(height*.4));
    await move(mark-offset*3);
    const before = await capture();
    assert.equal(await move(mark-offset),0,'motion must settle');
    const middle = await capture();
    await move(mark+10);
    const after = await capture();
    assert(!before.equals(middle) && !middle.equals(after),'missing intermediate pose');
    await move(mark-offset);
    assert(middle.equals(await capture()),'backward scroll followed a different path');
  }
  assert(await move(0,false)>0,'a chapter jump must ease into place');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await move(marks[1]+10,false),0,'reduced motion must skip easing');
  assert.equal(await page.locator('#scene').isVisible(),true);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+' × '+height+' passed forward, reverse, jump and reduced motion checks.');
}

(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,
    args:['--disable-background-networking','--disable-extensions']});
  try {
    await check(browser,1280,800);
    await check(browser,390,844);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
