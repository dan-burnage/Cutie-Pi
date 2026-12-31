// Run from the repo root with Playwright available. No server or outside requests.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const intro=[1680,1050], portrait=[850,1700], tablet=[1024,1228];
const views = {
  intro, portrait:[...portrait,{pose:'intro'}], tablet:[...tablet,{pose:'intro'}],
  // Leave room at the sides for the wide panel above the instructions.
  finished:[1024,820,{viewport:intro}],
  'finished-portrait':[1200,536,{pose:'finished',viewport:portrait}],
  'finished-tablet':[1800,504,{pose:'finished',viewport:tablet}],
  box:[900,1024], pins:[1050,688], hammer:[610,370], booster:[610,370],
  bare:[1040,510], rear:[1090,790], panel:[1090,790], loose:[880,740], aligned:[880,740],
  join:[1040,708], secure:[980,530], power:[990,560], card:[790,540],
  adapter:[940,580,{pose:'setup'}], loaded:[940,580,{pose:'setup',local:.16}],
  reader:[940,580,{pose:'setup',local:.33}], laptop:[980,800,{pose:'setup',local:.5}],
  connect:[1000,840,{local:1}], pieces:[1040,750,{local:1}], fit:[1060,740,{local:.04}],
  front:[990,826,{pose:'frame',local:.05}], frame:[990,826,{local:.50}],
  cutout:[1040,750], films:[960,740,{local:.14}], shutdown:[960,740], 'screen-film':[960,740,{local:.53}],
  routed:[990,826,{pose:'frame',local:.815}], refit:[990,826,{pose:'frame',local:.86}],
  copies:[960,690], phone:[970,660], sent:[970,660,{pose:'phone',chapter:'upload',local:1}], library:[960,690], stripes:[960,690], supply:[560,460],
  supported:[980,530,{pose:'secure',local:1}], seated:[1050,688,{pose:'pins',inserted:true}],
  stand:[1040,750,{pose:'pieces',local:.13}], gap:[840,440,{pose:'secure',inspectGap:true}],
  detail:[810,580,{pose:'pins',close:true}], direct:[980,530,{pose:'secure',local:.60}]
};

(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,
    args:['--disable-background-networking','--disable-extensions']});
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => { throw error; });
    await page.route('**/*', route => route.abort());
    await page.addStyleTag({path:path.resolve('docs/css/manual.css')});
    for (const name of ['vendor/three.min','artwork','parts','room','viewer']) {
      await page.addScriptTag({path:path.resolve('docs/js/'+name+'.js')});
    }
    await page.evaluate(async ()=>{
      await window.cutieReady;
      window.canvas=document.createElement('canvas');
      window.view=makeCutieView(canvas,document.createElement('div'));
    });
    const output=path.resolve('docs/images/models');
    fs.mkdirSync(output,{recursive:true});
    for (const [name,[w,h,state]] of Object.entries(views)) {
      const data=await page.evaluate(([state,w,h])=>{
        const anchors=view.render(state,{},[w,h]);
        const sheet=document.createElement('canvas');
        sheet.width=w; sheet.height=h;
        const c=sheet.getContext('2d');
        c.drawImage(canvas,0,0);
        for (const [num,x,y] of anchors) {
          c.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--raspberry').trim(); c.strokeStyle='white'; c.lineWidth=4;
          c.beginPath(); c.arc(x,y,24,0,Math.PI*2); c.fill(); c.stroke();
          c.fillStyle='white'; c.textAlign='center'; c.font='bold 28px Arial'; c.fillText(num,x,y+10);
        }
        return sheet.toDataURL('image/webp',.94).split(',')[1];
      },[{pose:name,...state},w,h]);
      fs.writeFileSync(path.join(output,name+'.webp'),Buffer.from(data,'base64'));
    }
    console.log('Rendered '+Object.keys(views).length+' local views.');
  } finally {
    await browser.close();
  }
})().catch(error=>{ console.error(error); process.exitCode=1; });
