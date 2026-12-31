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
    // Keep the real parts so we can check the transparent front even edge-on.
    let makeParts;
    Object.defineProperty(window,'makeCutieParts',{
      set(build) { makeParts = (...args) => window.kit = build(...args); },
      get() { return makeParts; }
    });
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
  const { landing, marks, end } = await page.evaluate(async () => {
    await document.fonts.ready;
    await window.cutieReady;
    // Observe the rendered viewpoint independently of the panel's crop.
    const camera = THREE.PerspectiveCamera.prototype;
    const update = camera.updateMatrixWorld;
    camera.updateMatrixWorld = function (...args) {
      const result = update.apply(this,args);
      window.roomPose = this.matrixWorld.toArray();
      return result;
    };
    window.advance(16);
    const el = document.getElementById('scene');
    if (el.hidden) throw new Error('WebGL 2 is required for this check');
    const {x,y,width,height} = el.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const focus = top + Math.min(80,(innerHeight-top)*.15);
    const marks = ['start','join','library','secure','card','phone','upload','shutdown','pieces','stand-check','films','frame'].map(id =>
      Math.round(document.getElementById(id).getBoundingClientRect().top-focus));
    const end = Math.round(document.getElementById('finished').getBoundingClientRect().top-focus);
    return { landing:{x,y,width,height}, marks, end };
  });
  const move = (y, settle=true) => page.evaluate(([y,settle]) => {
    scrollTo(0,y);
    document.dispatchEvent(new Event('scroll'));
    const next = window.advance(16);
    return settle ? window.advance(900) : next;
  },[y,settle]);

  assert.deepEqual(landing,{x:0,y:0,width,height},'room should fill the viewport');
  const chapters = await page.evaluate(() => {
    const menu = [...document.querySelectorAll('.rail a')];
    return [...document.querySelectorAll('main .step')].map((step,i) => [
      step.dataset.sheet, step.querySelector('.letter')?.textContent ?? (i===0 ? '01' : null),
      menu[i].querySelector('span').textContent, menu[i].hash === '#'+step.id
    ]);
  });
  chapters.forEach((chapter,i) => {
    const n = String(i+1).padStart(2,'0');
    assert.deepEqual(chapter,[n,n,n,true],'step number or menu link mismatch at '+n);
  });
  const frontInFrame = () => page.evaluate(() => {
    const {frame,sheet} = window.kit;
    if (!frame.visible || !sheet.visible) return null;
    return frame.matrixWorld.clone().invert().multiply(sheet.matrixWorld)
      .toArray().map(n => +n.toFixed(6));
  });
  const seatedFront = await frontInFrame();
  assert(seatedFront,'clear front missing from the opening scene');
  const currentSheet = () => page.locator('.rail a[aria-current="step"] span').textContent();
  const button = page.locator('.start-link');
  assert.equal(await button.getAttribute('href'),'#start');
  assert(await button.isVisible());
  const centre = await page.screenshot();
  const roomPose = () => page.evaluate(() => window.roomPose);
  const opening = await roomPose();
  await page.mouse.move(width*.66,height*.56);
  await page.mouse.down();
  await page.mouse.move(width*.46,height*.56);
  await page.mouse.up();
  await move(0);
  assert(!centre.equals(await page.screenshot()),'drag did not turn the room');
  assert.notDeepEqual(await roomPose(),opening,'drag should change the room viewpoint');
  await page.keyboard.press('Home');
  await move(0);
  await button.evaluate(el=>el.click());
  const travel=await page.evaluate(()=>{
    const positions=[];
    for (let i=0;i<=20;i++) {
      window.advance(100);
      document.dispatchEvent(new Event('scroll'));
      positions.push(scrollY);
    }
    window.advance(900);
    return positions;
  });
  assert(travel[5]>0 && travel[5]<travel[13] && travel[13]<travel.at(-1),'missing entrance animation');
  assert.equal(await currentSheet(),'02');
  assert.deepEqual(await frontInFrame(),seatedFront,'clear front moved out of its seat in step 02');
  const clip=await page.locator('#scene').boundingBox();
  assert(clip.width*clip.height < width*height*.75,'guide must leave room for instructions');
  const capture = () => page.screenshot({clip});

  for (const mark of marks) {
    const offset = Math.min(100,Math.round(height*.4));
    await move(mark-offset*3);
    const before = await capture();
    assert.equal(await move(mark-offset),0,'motion must settle');
    const middle = await capture();
    if (mark===marks[0]) assert.deepEqual(await frontInFrame(),seatedFront,'clear front swung through the frame during teardown');
    await move(mark+10);
    const after = await capture();
    assert(!before.equals(middle) && !middle.equals(after),'missing intermediate pose');
    await move(mark-offset);
    assert(middle.equals(await capture()),'backward scroll followed a different path');
    if (mark===marks[0]) assert.deepEqual(await frontInFrame(),seatedFront,'clear front moved on reverse scroll');
  }
  // Read the normal scroll path through 07–09. The empty reader and
  // separated cards must match before loading and after removal.
  const card = await page.evaluate(()=>{
    const top=parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const h=innerHeight-top, focus=top+Math.min(80,h*.15), line=top+Math.min(260,h*.38);
    const y=(id,offset=focus)=>scrollY+document.getElementById(id).getBoundingClientRect().top-offset;
    return {start:y('setup')+95,storage:y('storage-choice')+95,login:y('names'),
      eject:y('eject-card',line),unloaded:y('connect')-Math.min(190,h*.32)-10,
      pi:y('connect'),signIn:y('signin')};
  });
  const loadAt=t=>card.start+t*(card.storage-card.start);
  const powerAt=t=>card.pi+t*(card.signIn-card.pi);
  const at=async y=>{await move(Math.round(y));return capture();};
  const separate=await at(card.start-10);
  const loaded=await at(loadAt(.325));
  const docked=await at(loadAt(.66));
  const laptop=await at(card.login);
  const views=[separate,loaded,docked,laptop];
  views.forEach((sample,i)=>assert(!views.slice(0,i).some(prev=>prev.equals(sample)),'missing SD loading pose '+i));
  assert(laptop.equals(await at(card.login+65)),'laptop moved while entering settings');
  const removing=await at((card.eject+card.unloaded)/2);
  assert(!removing.equals(docked) && !removing.equals(separate),'missing reader ejection');
  assert(separate.equals(await at(card.unloaded)),'card did not come back out of the adapter');
  const alignedCard=await at(powerAt(.03));
  const slidingCard=await at(powerAt(.2));
  const inPi=await at(powerAt(.32));
  assert(!alignedCard.equals(slidingCard) && !slidingCard.equals(inPi),'card did not slide into the Pi');
  const plug=await at(powerAt(.51));
  assert(!plug.equals(await at(powerAt(.74))),'power lead did not connect');
  for (const y of [powerAt(.74),card.signIn+90]) {
    await move(y);
    const gap=await page.evaluate(()=>document.getElementById('stage').getBoundingClientRect().bottom-
      document.getElementById('scene').getBoundingClientRect().bottom);
    assert(Math.abs(gap)<=1,'wire canvas should reach the bottom of the view');
  }
  assert(slidingCard.equals(await at(powerAt(.2))),'card did not slide back out of the Pi');
  assert(loaded.equals(await at(loadAt(.325))),'adapter did not retrace its path');

  // Both rows must be fully seated while the Pi is still face up.
  const [lineUp,seated] = await page.evaluate(()=>{
    const top=parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const focus=top+Math.min(80,(innerHeight-top)*.15);
    return ['pins-line-up','pins-seated'].map(id=>
      Math.ceil(scrollY+document.getElementById(id).getBoundingClientRect().top-focus));
  });
  const halfway=Math.round((lineUp+seated)/2);
  await move(lineUp-4);
  const raised=await capture();
  await move(halfway);
  const dropping=await capture();
  await move(seated);
  const fitted=await capture();
  assert(!raised.equals(dropping) && !dropping.equals(fitted),'missing header drop');
  await move(seated+20);
  assert(fitted.equals(await capture()),'Pi turned before the strip was seated');
  await move(halfway);
  assert(dropping.equals(await capture()),'header did not retrace its path');
  assert(fitted.equals(await at(seated)),'scroll did not fully seat the header');
  assert(raised.equals(await at(lineUp-4)),'line-up view did not reset');
  const [tips,joinStart,joinEnd] = await page.evaluate(()=>{
    const top=parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    return ['pin-fit','join-board','board-seated'].map((id,i)=>
      scrollY+document.getElementById(id).getBoundingClientRect().top-top-
      (i ? Math.min(220,(innerHeight-top)*.35) : Math.min(80,(innerHeight-top)*.15)));
  });
  assert(!raised.equals(await at(tips)),'missing automatic pin detail');
  const loose=await at(joinStart);
  const joining=await at((joinStart+joinEnd)/2);
  const aligned=await at(joinEnd);
  assert(!loose.equals(joining) && !joining.equals(aligned),'Pi did not move into its socket');
  assert(loose.equals(await at(joinStart)),'socket alignment did not reverse');

  // The screw sequence needs to be in the reading path between joining and the card.
  const screwStops = await page.evaluate(() => {
    const step = document.getElementById('secure');
    const top = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const line = top + Math.min(270, (innerHeight-top)*.35);
    return [...step.querySelectorAll('.beat')].map(el => {
      const rect = el.getBoundingClientRect();
      return Math.round(scrollY+rect.top+rect.height*.6-line);
    });
  });
  assert.equal(screwStops.length,4);
  assert.equal(await page.locator('#secure + #card').count(),1);
  const poses = [];
  assert.equal(await page.locator('#secure :is([data-demo],button,input[type="range"])').count(),0);
  const operations = page.locator('#secure .beat');
  for (const [index,y] of screwStops.entries()) {
    await move(y);
    assert.equal(await currentSheet(),'05');
    assert(await operations.nth(index).evaluate(el=>el.classList.contains('now')),
      'scroll did not reach screw operation '+index);
    const frame = await capture();
    assert(!poses.some(other=>other.equals(frame)),'scroll skipped a screw operation');
    poses.push(frame);
    if (index === 1 || index === 2) {
      // The screw itself must move while the same instruction stays active.
      await move(y+25);
      assert(await operations.nth(index).evaluate(el=>el.classList.contains('now')));
      assert(!frame.equals(await capture()),'screw stayed still during operation '+index);
    }
  }
  for (let i=screwStops.length-2;i>=0;i--) {
    await move(screwStops[i]);
    assert(poses[i].equals(await capture()),'screws did not retrace their path');
  }
  // Use the guide's own picking to check which objects actually occupy the canvas.
  // The caption below the model can wrap onto a second line between chapters.
  const modelAt = async y => {
    await move(Math.round(y));
    return page.screenshot({clip:{...clip,height:clip.height-32}});
  };
  const partAt = x => page.evaluate(x=>{
    const scene=document.getElementById('scene');
    const rect=scene.getBoundingClientRect();
    scene.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',isPrimary:true,
      clientX:rect.left+x*rect.width,clientY:rect.top+rect.height/2}));
    window.advance(16);
    return document.getElementById('stage-caption').textContent;
  },x);
  const [run,copies] = await page.evaluate(()=>{
    const top=parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const focus=top+Math.min(80,(innerHeight-top)*.15);
    return ['run-photo','copies'].map(id=>scrollY+document.getElementById(id).getBoundingClientRect().top-focus);
  });
  const script=await modelAt(run-260);
  const entering=await modelAt(run-65);
  const alongside=await modelAt(run+20);
  assert(!script.equals(entering) && !entering.equals(alongside),'missing laptop entrance in step 12');
  assert.equal(await partAt(.87),'Laptop photos');
  assert(alongside.equals(await modelAt(copies+40)),'laptop shifted between steps 12 and 13');
  assert.equal(await partAt(.26),'E Ink panel');
  assert.equal(await partAt(.87),'Laptop photos');
  await move(marks[5]+20);
  assert.equal(await partAt(.74),'Send a photo');
  assert(entering.equals(await modelAt(run-65)),'laptop did not slide back out');

  // The display refreshes within 15 while both devices stay in the same pose.
  const update = await page.evaluate(() => {
    const top = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    const line = top + Math.min(300,(innerHeight-top)*.43);
    return scrollY + document.getElementById('update-photo').getBoundingClientRect().top - line;
  });
  assert.equal(await page.locator('#upload + #shutdown + #pieces + #films #frame').count(),1);
  assert.equal(await page.locator('main :is(input[type="radio"],input[type="range"])').count(),1);
  assert.equal(await page.locator('#frame input[type="range"]').count(),1);
  assert.equal(await page.locator('[data-demo] button').count(),0);
  assert.equal(await page.locator('#pieces #cutout[open]').count(),0);
  assert.equal(await page.locator('#shutdown #shutdown-terminal').count(),1);
  const sample = await at(update-12);
  const refresh = await at(update+75);
  const sent = await at(update+165);
  assert(!sample.equals(sent) && !sample.equals(refresh) && !refresh.equals(sent),'missing photo refresh');
  assert(sample.equals(await at(update-12)),'photo was not restored on reverse scroll');
  const assemblyParts = () => page.evaluate(() =>
    ['frame','sheet','mount','inky','pi','screw','card','foam','back','lead','leg'].filter(name=>window.kit[name].visible));
  for (const [id,next] of [['pieces','stand-check'],['stand-check','films'],['films','frame']]) {
    const [start,len] = await page.evaluate(([id,next]) => {
      const top = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
      const focus = top + Math.min(80,(innerHeight-top)*.15);
      const area = document.getElementById(id).getBoundingClientRect();
      return [scrollY+area.top-focus,document.getElementById(next).getBoundingClientRect().top-area.top];
    },[id,next]);
    const initial = await at(start+.12*len);
    const mid = await at(start+.39*len);
    const final = await at(start+.69*len);
    assert(!initial.equals(mid) && !mid.equals(final),id+' did not animate on scroll');
    assert(mid.equals(await at(start+.39*len)),id+' did not reverse on scroll');
    if (id==='pieces') {
      const apart=await modelAt(start+.81*len);
      assert.equal(await partAt(.26),'E Ink panel');
      assert.equal(await partAt(.74),'Back board and stand');
      await move(start+len+20);
      assert.equal(await partAt(.50),'Back board and stand');
      assert(apart.equals(await modelAt(start+.81*len)),'screen and stand did not separate in reverse');
    }
    if (id==='films') {
      // The flash was visible only during the fade, not at either endpoint.
      const entering = Math.round(start+.85*len);
      await move(entering);
      assert.deepEqual(await assemblyParts(),['frame','sheet'],'parts appeared with the empty frame');
      await move(start+len+10);
      await move(entering);
      assert.deepEqual(await assemblyParts(),['frame','sheet'],'parts flashed on reverse scroll');
    }
  }
  // Jump between guide chapters of the same canvas size. Full-screen
  // changes reframe immediately, just as a window resize does.
  assert(await move(marks[2]+10,false)>0,'a chapter jump must ease into place');
  // The sole slider starts with the clear front and hands back to scroll.
  {
    const id = 'frame';
    const jump = await page.evaluate(id => {
      const owner = document.getElementById(id);
      const top = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
      const focus=top+Math.min(80,(innerHeight-top)*.15);
      return Math.ceil(scrollY+owner.getBoundingClientRect().top-focus);
    }, id);
    await move(jump);
    const demo = page.locator('#'+id+' [data-demo]');
    const seek = value => demo.evaluate((el,value) => {
      const range = el.querySelector('input');
      range.value = value;
      range.dispatchEvent(new Event('input',{bubbles:true}));
      window.advance(16);
      window.advance(900);
    },value);
    await seek(0);
    const first = await capture();
    assert.equal(await currentSheet(),'18');
    await seek(7);
    const lowering = await capture();
    assert.deepEqual(await assemblyParts(),['frame','sheet']);
    await seek(14);
    assert.deepEqual(await assemblyParts(),['frame','sheet','mount']);
    assert(!first.equals(lowering) && !lowering.equals(await capture()),'front did not lower into the frame');
    assert.equal(await page.locator('#assembly-cue').textContent(),await page.locator('#layers h3').textContent());
    await seek(28);
    assert.deepEqual(await assemblyParts(),['frame','sheet','mount','inky','pi','screw','card']);
    await seek(52);
    const middle = await capture();
    await seek(100);
    const last = await capture();
    assert(!first.equals(middle) && !middle.equals(last),id+' must move through distinct poses');
    await seek(52);
    assert(middle.equals(await capture()),id+' must scrub reversibly');
    await page.evaluate(()=>window.advance(11000));
    assert(middle.equals(await capture()),'slider started playing without scrolling');
    await move(jump+3);
    assert(first.equals(await capture()),'scroll did not return to the first assembly pose');
    const [from,to] = await page.evaluate(()=>{
      const top=parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
      const line=top+Math.min(80,(innerHeight-top)*.15)+60;
      return ['front','layers'].map(id=>scrollY+document.getElementById(id).getBoundingClientRect().top-line);
    });
    await move(Math.round((from+to)/2));
    assert.equal(await page.locator('#assembly-slider').inputValue(),'7','slider fell out of sync with scroll');
  }
  await move(end-180);
  const approach=await capture();
  await move(end+20);
  assert.equal(await currentSheet(),'19');
  assert(await page.locator('.look-around').isVisible(),'finished frame should return to the room');
  assert.deepEqual(await roomPose(),opening,'return to the table changed the opening perspective');
  assert(!approach.equals(await capture()));
  await move(end-180);
  assert(approach.equals(await capture()),'return to table should be reversible');
  await page.emulateMedia({reducedMotion:'reduce'});
  await move(0);
  await button.evaluate(el=>el.click());
  await page.evaluate(()=>{ document.dispatchEvent(new Event('scroll')); window.advance(16); });
  assert.equal(await currentSheet(),'02');
  assert.equal(await page.locator('.look-around').isVisible(),false);
  assert.equal(await move(marks[1]+10,false),0,'reduced motion must skip easing');
  assert.equal(await page.locator('#scene').isVisible(),true);
  assert(sample.equals(await at(update+40)),'reduced motion should hold the sample');
  assert(sent.equals(await at(update+110)),'reduced motion should skip the refresh');
  // A fresh fragment navigation must survive the change from the poster
  // to WebGL, even when preceding steps have tall fallback illustrations.
  await page.goto(pathToFileURL(path.resolve('docs/index.html')).href+'?direct#finished');
  const direct=await page.evaluate(async()=>{
    await document.fonts.ready;
    await window.cutieReady;
    document.dispatchEvent(new Event('scroll'));
    window.advance(16);
    return document.querySelector('.rail a[aria-current="step"] span').textContent;
  });
  assert.equal(direct,'19','direct link to the finished frame moved during loading');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+' × '+height+' passed room, pin fitting, SD transfer, power, photo refresh, film removal, assembly, scroll, slider, jump and reduced motion checks.');
}

(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,
    args:['--disable-background-networking','--disable-extensions']});
  try {
    await check(browser,1280,800);
    await check(browser,390,844);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
