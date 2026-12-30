// Run from the repo root with Playwright available. No server or outside requests.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const views = {
  intro:[1024,820], box:[900,1024], pins:[1050,688], hammer:[610,370], booster:[610,370],
  bare:[1040,510], rear:[1090,790], panel:[1090,790], loose:[880,740], aligned:[880,740],
  join:[1040,708], secure:[980,530], raised:[980,530], power:[990,560], card:[790,540],
  connect:[1000,840], pieces:[1040,750], fit:[1060,740], frame:[990,826,{local:.5}],
  phone:[970,660], library:[960,690], stripes:[960,690], supply:[560,460],
  rotated:[1040,750,{pose:'pieces',rotated:true}], seated:[1050,688,{pose:'pins',inserted:true}],
  stand:[900,640,{pose:'pieces',openStand:true}], gap:[840,440,{pose:'secure',inspectGap:true}],
  detail:[810,580,{pose:'pins',close:true}], direct:[980,530,{pose:'secure',direct:true}]
};

(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,
    args:['--disable-background-networking','--disable-extensions']});
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => { throw error; });
    await page.route('**/*', route => route.abort());
    for (const name of ['vendor/three.min','parts','viewer']) {
      await page.addScriptTag({path:path.resolve('docs/js/'+name+'.js')});
    }
    await page.evaluate(()=>{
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
          c.fillStyle='#0058a3'; c.strokeStyle='white'; c.lineWidth=4;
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
