/* Cutie-Pi parts. Millimetres, +Y out of the board, +Z towards the USB edge.
   The reference photos inform the shapes. All printing and grain are drawn here. */
window.makeCutieParts = function (T) {
  const pi = Math.PI, tau = 2 * pi;
  const group = () => new T.Group();
  const mat = (color, shininess = 15, specular = 0x242424, extra = {}) =>
    new T.MeshPhongMaterial({ color, shininess, specular, ...extra });
  const ink = mat(0x1b1c22), carbon = mat(0x32333a), solder = mat(0xb5b2a8, 45, 0xcccccc);
  const gold = mat(0xeeb04a, 33, 0xffe8bc), brass = mat(0xad621d, 25, 0xffb35f);
  brass.side = T.DoubleSide;
  const steel = mat(0xaeb4bb, 34, 0xc9d2dc), shadow = mat(0x080912, 8, 0x050505);
  const ivory = mat(0xeee9dd), mask = mat(0x116440, 20), tin = mat(0x797d82, 48, 0xd7d7d7);
  const resin = mat(0x262832, 24), fr4 = mat(0x2b8657), fibre = mat(0xad8456);
  let seed = 81624;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function add(parent, item, x = 0, z = 0, y = 0) {
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function mesh(p, material, geometry, x, z, y) {
    return add(p, new T.Mesh(geometry, material), x, z, y);
  }
  // Boxes and cylinders take the centre in plan and the height of the bottom face.
  function box(p, m, x, z, y, w, d, h, r = 0) {
    const geo = r ? new T.RoundedBoxGeometry(w,h,d,r > 1 ? 3 : 1,r) : new T.BoxGeometry(w,h,d);
    return mesh(p, m, geo, x, z, y + h/2);
  }
  function cyl(p, m, x, z, y, radius, h, n = 32, top = radius) {
    return mesh(p, m, new T.CylinderGeometry(top,radius,h,n), x, z, y+h/2);
  }
  function ring(p, m, x, z, y, inner, outer, down = false) {
    const rim = mesh(p, m, new T.RingGeometry(inner,outer,32), x,z,y);
    rim.rotation.x = down ? pi/2 : -pi/2;
    return rim;
  }
  function contour(points, hole = false) {
    const path = hole ? new T.Path() : new T.Shape();
    points.forEach(([x,z],i) => path[i ? 'lineTo' : 'moveTo'](x,-z));
    path.closePath();
    return path;
  }
  function rect(x,z,w,d,r = 0,hole = false) {
    const path = hole ? new T.Path() : new T.Shape();
    path.moveTo(x+r,-z);
    path.lineTo(x+w-r,-z);
    path.quadraticCurveTo(x+w,-z,x+w,-z-r);
    path.lineTo(x+w,-z-d+r);
    path.quadraticCurveTo(x+w,-z-d,x+w-r,-z-d);
    path.lineTo(x+r,-z-d);
    path.quadraticCurveTo(x,-z-d,x,-z-d+r);
    path.lineTo(x,-z-r);
    path.quadraticCurveTo(x,-z,x+r,-z);
    return path;
  }
  function bore(shape,x,z,r) {
    shape.holes.push(new T.Path().absarc(x,-z,r,0,tau));
  }
  function extrude(shape,d,b) {
    return new T.ExtrudeGeometry(shape, {
      depth:d-2*b, curveSegments:12, bevelEnabled:!!b, bevelSegments:2,
      bevelThickness:b, bevelSize:b
    }).translate(0,0,b);
  }
  function slab(p,m,s,y,h,b = 0) {
    return mesh(p,m,extrude(s,h,b).rotateX(-pi/2),0,0,y);
  }
  function tube(p,m,points,r,segments = 32) {
    const path = new T.CatmullRomCurve3(points.map(([x,z,y])=>new T.Vector3(x,y,z)));
    return mesh(p,m,new T.TubeGeometry(path,segments,r,12,false));
  }

  // Bake rigid islands once. Each different material costs one draw per moving part.
  function bake(root) {
    root.updateMatrixWorld(true);
    const batches = new Map();
    root.traverse(obj => {
      if (!obj.isMesh) return;
      const geom = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
      geom.applyMatrix4(obj.matrixWorld);
      if (!batches.has(obj.material)) batches.set(obj.material,[]);
      batches.get(obj.material).push(geom);
    });
    root.clear();
    for (const [m,list] of batches) {
      const geo = T.mergeGeometries(list);
      geo.computeBoundingBox();
      const part = mesh(root,m,geo);
      part.castShadow = part.receiveShadow = !m.transparent;
    }
    return root;
  }
  function drawing(w,d,scale,draw) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(d*scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width/w,canvas.height/d);
    draw(ctx);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  function print(p,x,z,y,w,d,scale,draw,down = false) {
    const material = mat(0xffffff,8,0x111111,{
      map:drawing(w,d,scale,draw), transparent:true, depthWrite:false
    });
    const layer = mesh(p,material,new T.PlaneGeometry(w,d),x,z,y);
    layer.rotation.x = -pi/2;
    if (down) layer.rotation.y = pi;
    return layer;
  }
  function type(c,str,x,z,size,color='#faf5de',align='left',font='Arial') {
    c.fillStyle = color;
    c.font = 'bold '+size+'px '+font;
    c.textAlign = align;
    c.fillText(str,x,z);
  }
  function raspberry(c,x,z,k,color) {
    c.save();
    c.translate(x,z);
    c.scale(k,k);
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = .62;
    for (const dir of [-1,1]) {
      c.save();
      c.scale(dir,1);
      c.beginPath();
      c.moveTo(0,-2.4);
      c.bezierCurveTo(-.6,-5.6,2.2,-6,4,-5.9);
      c.quadraticCurveTo(3.9,-2.7,1.6,-2.3);
      c.stroke();
      c.restore();
    }
    for (const [u,v,r] of [[0,-1.9,1.37],[0,1,1.8],[0,4.3,1.4],[-2.2,3,1.45],[2.2,3,1.45],[-2.6,-.2,1.45],[2.6,-.2,1.45]]) {
      c.beginPath();
      c.arc(u,v,r,0,tau);
      c.stroke();
    }
    c.restore();
  }

  const pitch = 2.54;
  // One shared grid drives all forty bores, collars, shafts and socket contacts.
  function grid(fn) {
    for (let i=0;i<20;i++) for (let j=0;j<2;j++) fn((i-9.5)*pitch,(j-.5)*pitch,i,j);
  }
  function hammer() {
    const p = group();
    // Corner notches separate the moulded insulators at each pin.
    const cell = contour([[-.93,-1.27],[.93,-1.27],[1.27,-.93],[1.27,.93],
                          [.93,1.27],[-.93,1.27],[-1.27,.93],[-1.27,-.93]]);
    grid((x,z)=>{
      const holder = add(p,group(),x,z);
      slab(holder,resin,cell,.12,2.34,.045);
      box(holder,ink,0,0,0,1.74,1.9,.19,.06);
      box(holder,ink,0,0,2.42,1.8,1.8,.11,.04);
      // Gold square stock with a four-sided ground tip, silver press-fit tail and barbs.
      box(holder,gold,0,0,2.5,.64,.64,5.52,.055);
      cyl(holder,gold,0,0,8,.45,.61,4,.14).rotation.y = pi/4;
      box(holder,solder,0,0,-2.25,.61,.6,2.3,.035);
      // The compressed neck is visible on the short end of the hammer header.
      for (const face of [-1,1]) {
        box(holder,tin,0,face*.3,-1.6,.21,.045,1.1,.022);
      }
      cyl(holder,solder,0,0,-2.76,.12,.52,4,.43).rotation.y = pi/4;
      for (const side of [-1,1]) {
        const fin = contour([[.28*side,.32],[.55*side,.47],[.55*side,.93],[.28*side,1.73]]);
        mesh(holder,solder,extrude(fin,.44,.025),0,-.22,0);
      }
    });
    return bake(p);
  }
  function socket(p,x0,z0,height,extension = false) {
    const body = rect(-25.4,-2.54,50.8,5.08,.14);
    const block = add(p,group(),x0,z0);
    grid((x,z,i,j)=>{
      body.holes.push(contour([[x-.79,z-.79],[x+.79,z-.79],[x+.79,z+.79],[x-.79,z+.79]],true));
      box(block,shadow,x,z,0,1.9,1.9,.26);
      const lip = rect(x-1.13,z-1.13,2.26,2.26,.13);
      lip.holes.push(rect(x-.79,z-.79,1.58,1.58,.04,true));
      slab(block,carbon,lip,height-.055,.106,.045);
      for (const side of [-1,1]) {
        box(block,brass,x+side*.55,z,.2,.15,1.12,height-1.5);
        box(block,gold,x+side*.59,z,height-1.36,.16,.92,.58).rotation.z = -.25*side;
      }
      if (extension) {
        box(block,solder,x,z,-5.3,.62,.62,5.5,.04);
        cyl(block,solder,x,z,-5.8,.13,.5,4,.44).rotation.y = pi/4;
      } else {
        box(block,solder,x,z+(j ? 1.55 : -1.55),0,.88,1.7,.52,.13);
      }
    });
    slab(block,ink,body,.12,height-.12,.095);
    box(block,carbon,0,-2.59,1,50.5,.22,.45);
  }
  function post(p,x,z,y,h,hex) {
    const r = hex ? 2.55 : 2.71;
    const body = hex ? contour(Array.from({length:6},(_,i)=>[x+r*Math.cos(i*pi/3),z+r*Math.sin(i*pi/3)]))
      : new T.Shape().absarc(x,-z,r,0,tau);
    bore(body,x,z,1.27);
    slab(p,hex ? carbon : brass,body,y,h,.09);
    ring(p,hex ? tin : gold,x,z,y+h+.012,1.21,r-.38);
    for (let i=1;i<=5;i++) {
      const thread = mesh(p,hex ? tin : brass,new T.TorusGeometry(1.19,.083,6,28),x,z,y+h-i*.42);
      thread.rotation.x = pi/2;
    }
  }
  function screw() {
    const p = group();
    cyl(p,ink,0,0,-5,1.03,5);
    const thread = [];
    for (let i=0;i<=200;i++) thread.push([1.08*Math.cos(i*pi/10),1.08*Math.sin(i*pi/10),-4.88+i*.0235]);
    tube(p,tin,thread,.13,240);
    cyl(p,carbon,0,0,0,2.37,.66,48);
    const cap = new T.Shape().absarc(0,0,2.16,0,tau);
    const cross = [[-.33,-1.37],[.33,-1.37],[.33,-.33],[1.37,-.33],[1.37,.33],[.33,.33],
                   [.33,1.37],[-.33,1.37],[-.33,.33],[-1.37,.33],[-1.37,-.33],[-.33,-.33]];
    cap.holes.push(contour(cross,true));
    slab(p,carbon,cap,.56,1.16,.16);
    slab(p,shadow,contour(cross),.67,.025);
    return bake(p);
  }


  function port(p,x,hdmi) {
    const z = hdmi ? 23.3 : 25.5, d = 31.5-z, h = hdmi ? 3.55 : 2.8;
    const w = hdmi ? 5.38 : 3.72, k = hdmi ? .88 : .71;
    const profile = (b,hole) => contour([[-w+b,-h+b],[w-b,-h+b],[w-b,-k],
      [w-k-b,-b],[-w+k+b,-b],[-w+b,-k]],hole);
    const shell = profile(0,false);
    shell.holes.push(profile(.27,true));
    mesh(p,steel,extrude(shell,d,.06),x,z,.21);
    box(p,shadow,x,z+1,.22,w*2-.5,1.96,h-.32,.15);
    box(p,ink,x,z+d/2+.1,hdmi ? 1.57 : 1.1,hdmi ? 8.25 : 4.66,d-1.38,.62,.12);
    const n = hdmi ? 10 : 5;
    for (let i=0;i<n;i++) {
      const dx = (i-(n-1)/2)*(hdmi ? .77 : .75);
      box(p,gold,x+dx,z+d/2,hdmi ? 2.19 : 1.72,.3,d-1.94,.05);
      box(p,solder,x+dx,z-.32,.035,.37,1.2,.58,.08);
    }
    for (const sign of [-1,1]) {
      const a = x+sign*(w-1.48);
      box(p,ink,a,z+.98,h+.215,1.5,1.15,.06,.025);
      box(p,ink,a,z+d-1.48,h+.215,1.13,hdmi ? 3.18 : 1.83,.045);
      box(p,tin,a,z+d-1.46,h+.27,.65,hdmi ? 2.39 : 1.23,.09,.04);
      box(p,solder,x+sign*w,z+.36,0,1.61,1.5,.6,.22);
      box(p,solder,x+sign*w,z+d-1.64,0,1.26,.83,.5,.16);
    }
  }
  function passive(p,x,z,w,d,h,material) {
    const end = Math.min(w,d)*.34;
    box(p,material,x,z,.08,w,d,h,.06);
    for (const s of [-1,1]) {
      const along = w>d;
      box(p,solder,x+(along ? s*(w-end)/2 : 0),z+(along ? 0 : s*(d-end)/2),
        .035,along ? end : w+.03,along ? d+.03 : end,h+.09,.045);
    }
  }
  function piBoard() {
    const p = group();
    const board = rect(.04,.04,64.92,29.92,3.34);
    for (const x of [3.5,61.5]) for (const z of [3.5,26.5]) {
      bore(board,x,z,1.49);
      ring(p,gold,x,z,.012,1.41,3.06);
      ring(p,gold,x,z,-1.61,1.41,3.06,true);
    }
    grid((u,v)=>{
      const x = u+32.5, z = v+3.5;
      bore(board,x,z,.57);
      ring(p,gold,x,z,.015,.5,.88);
      ring(p,gold,x,z,-1.615,.5,.88,true);
      mesh(p,brass,new T.CylinderGeometry(.504,.504,1.6,16,1,true),x,z,-.8);

    });
    slab(p,mask,board,-1.6,1.6,.055);
    // Solder mask traces and silk screen on each side leave every drill open.
    for (const reverse of [true,false]) {
      print(p,32.5,15,reverse ? -1.629 : .026,65,30,26,c=>{
        c.lineWidth=.105;
        for (let i=0;i<210;i++) {
          const x=7+random()*45,z=6.5+random()*17;
          c.strokeStyle=i%2 ? '#09442ab5' : '#398e6eb3';
          c.beginPath();
          c.moveTo(x,z);
          c.lineTo(x+3,z);
          c.lineTo(x+4.5,z+1.5);
          c.lineTo(x+5+random()*3,z+1.5);
          c.stroke();
        }
        c.strokeStyle='#e2edde';
        c.lineWidth=.13;
        c.strokeRect(7.15,.76,50.7,5.49);
        if (reverse) {
          raspberry(c,36.4,15.55,1.04,'#f3f4df');
          type(c,'FCC   CE',6,18,4.36);
          type(c,'HDMI',46,22.2,2.4);
          type(c,'Raspberry Pi Zero 2 W',24,26.37,1.16);
          type(c,'© Raspberry Pi Ltd',28.5,28.16,.93);
          type(c,'FCC ID  2ABCB-RP3',32,7.9,.94);
          ['94V–0','QC–138','2926','4.9'].forEach((s,i)=>type(c,s,43,11+i*2,1.27));
          c.strokeRect(52,10,3.6,5);
          c.beginPath();
          c.moveTo(51,9); c.lineTo(56.5,16); c.moveTo(51,16); c.lineTo(56.5,9); c.stroke();
        } else {
          type(c,'GPIO',36,7.59,1.25);
          type(c,'USB',35.4,24.15,1.33);
          type(c,'PWR',51.55,24.13,1.33);
          type(c,'ACT',6,21.8,.89);
          type(c,'HDMI',17.9,27,.98);
        }
      },reverse);
    }
    // Individually plated test points, including the antenna and card area.
    const pads = [[8,7],[6,11],[9,19],[5,21],[11,24],[15,10],[17,27.5],[23,28],[25,28],[27,28],
      [40,22],[42,21],[46,26],[49,7],[50,27],[52,25],[54,28],[56,7],[57,28],[59,20],[61,7],
      [58,9],[61,11],[58,13],[61,14],[58,16],[61,17],[63,18]];
    pads.forEach(([x,z],i)=>cyl(p,gold,65-x,z,-1.66,i%4===0 ? .72 : .93,.06,20));
    for (const z of [13.65,21]) box(p,gold,62.5,z,-1.69,2.79,2.79,.1);
    for (let i=0;i<7;i++) box(p,gold,60.8,15.9+i*.53,-1.69,1.7,.28,.1);
    // Processor package, wireless shield, microSD cage with stamped cut-outs.
    box(p,shadow,27.5,15.87,0,15.9,15.9,1.32,.26);
    box(p,carbon,27.5,15.87,1.28,15.52,15.52,.32,.11);
    print(p,27.5,15.87,1.62,15,15,27,c=>{
      raspberry(c,7.5,5.08,.41,'#888983');
      type(c,'RP3A0-AU',7.5,10.3,1.5,'#aaa99f','center');
      type(c,'Raspberry Pi',7.5,12.2,.92,'#a7a79f','center');
    });
    box(p,tin,43.6,16.05,0,12.48,12.6,1.4,.4);
    box(p,solder,43.6,16.05,1.27,12.44,12.58,.61,.28);
    box(p,shadow,11.45,12.88,0,2.17,11.7,1.66);
    const cage=rect(.48,6.86,11.82,12.4,.39);
    for (let i=0;i<8;i++) {
      bore(cage,8.92,8.51+i*1.06,.33);
      box(p,gold,8.75,8.51+i*1.06,.15,3.5,.51,.21);
    }
    bore(cage,10.8,17.6,.89);
    slab(p,steel,cage,1.63,.33,.045);
    for (const z of [6.97,19.18]) box(p,steel,6.5,z,0,11.6,.32,1.8,.08);
    for (let i=0;i<10;i++) box(p,tin,.88,8.3+i*.96,1.94,.88,.55,.16,.045);
    for (let i=0;i<8;i++) box(p,solder,12.7,8.51+i*1.06,0,.87,.46,.64);
    box(p,ink,64.4,15.2,0,1.45,16.81,1.43,.16);
    box(p,ivory,62.78,15.2,0,2.32,16.8,1.57,.13);
    for (let i=0;i<22;i++) box(p,solder,61.26,9.95+i*.5,0,.88,.23,.6);
    box(p,ivory,14.85,13.49,.06,2.17,3.05,.82,.23);
    box(p,fr4,6.72,20.65,.08,1.3,1.01,.73,.22);
    for (const [x,z,w,d] of [[52.65,22.28,4,4],[55.3,16.78,2.9,3],[57.5,12.73,2.53,2.32],
      [51.83,11.6,1.62,2.34],[21.63,26.7,1.81,3.05],[3.34,20.86,2.85,1.74]]) {
      box(p,ink,x,z,.02,w,d,1.24,.13);
      for (const s of [-1,1]) for (let i=0;i<4;i++) box(p,solder,x+w*(i-1.5)/4,z+s*d/2,0,.31,.69,.37);
    }
    for (const [x,z,n,dx,dz,w,d] of [[16.56,7.4,11,0,1.17,1.57,.66],[13,20.75,6,1,0,.61,1.43],
      [38,8.61,6,2,0,1.52,.74],[51.6,8.54,5,1.85,0,1.4,.85],[58.88,15.3,7,0,1.42,1.86,.96],
      [51.72,16.44,3,0,1.04,1.52,.73],[24.7,24.7,6,1.89,0,1.2,.65],[36.6,26,3,0,1.2,1.81,.68],
      [47.34,25.6,3,0,1.32,1.62,.77]]) {
      for (let i=0;i<n;i++) passive(p,x+i*dx,z+i*dz,w,d,.55,[fibre,ink,carbon][i%3]);
    }
    port(p,12.4,true);
    port(p,41.4,false);
    port(p,54,false);
    return bake(p);
  }


  // White screen print on the back, including a line drawing of the swimming seal.
  function inkyPrint(c) {
    const white = '#eeeae2', black = '#181b20';
    c.strokeStyle = c.fillStyle = white;
    c.lineWidth = .26;
    c.strokeRect(.6,30.6,173,54.1);
    c.fillRect(.6,30.6,173,54.1);
    c.save();
    c.beginPath();
    c.rect(.6,30.7,173,53.9);
    c.clip();
    c.strokeStyle = black;
    for (let i=0;i<1800;i++) {
      const x=random()*174, z=30.6+random()*54;
      c.beginPath();
      c.moveTo(x,z);
      c.quadraticCurveTo(x+7,z+Math.sin(x*.12)*1.6,x+random()*23,z+random()-.7);
      c.lineWidth=.12+random()*.21;
      c.stroke();
    }
    c.fillStyle = black;
    c.fill(new Path2D('M 8 85 Q 6 58 31 54 Q 51 50 69 74 Q 30 52 25 85 Z'));
    c.fillStyle=white;
    for(let i=0;i<180;i++){
      const x=random()*54,z=52+random()*32;
      c.fillRect(x,z,random()*5,.26);
    }
    const seal = new Path2D('M19 41 Q28 36 39 40 C75 34 95 34 112 46 C120 52 126 40 136 47 Q149 53 140 59 C124 73 105 81 84 72 Q74 81 68 79 L78 69 Q59 52 38 49 Q27 50 22 46 L30 44 Z');
    c.fillStyle=black;
    c.strokeStyle=white;
    c.lineWidth=2;
    c.stroke(seal); c.fill(seal);
    c.save(); c.clip(seal);
    for (let i=0;i<3100;i++) {
      const x=18+random()*123,z=35+random()*44;
      const belly=z>39+(x-20)*.29;
      c.fillStyle = belly ? '#eeeeeec9' : '#eeeeee60';
      c.beginPath();
      c.ellipse(x,z,(belly ? 1 : .36)*random(),random()*.29,.45,0,tau);
      c.fill();
    }
    c.restore();
    c.fillStyle=white;
    c.beginPath(); c.ellipse(135,54.3,7.5,4.45,.18,0,tau); c.fill();
    c.fillStyle=black;
    for(const [x,z,r] of [[134,52,1.65],[142.1,54.4,1.15],[137.3,55.3,.46]]) {
      c.beginPath(); c.arc(x,z,r,0,tau); c.fill();
    }
    c.strokeStyle=black;
    c.lineWidth=.28;
    for(let i=0;i<18;i++){
      const a=i*.17-1.29;
      c.beginPath(); c.moveTo(139,56);
      c.lineTo(139+Math.cos(a)*11,56+Math.sin(a)*9); c.stroke();
    }
    c.restore();

    c.save(); c.transform(1,0,-.23,1,2,0);
    type(c,'Inky',44,13.8,8.4,'#d0ac73','left','Georgia');
    type(c,'IMPRESSION',61,17.4,11.2,'#d0ac73','left','Impact, Arial');
    c.restore();
    c.fillStyle = white;
    c.fillRect(119,7,17,10.6);
    type(c,'7.3″',127.5,13,7,black,'center');
    type(c,'SPECTRA',127.5,17,3.4,black,'center');
    for(let i=0;i<4;i++) {
      c.fillStyle = white; c.fillRect(165.5,19.6+i*24,5.3,5.4);
      type(c,'ABCD'[i],168.15,23.84+i*24,4.2,black,'center');
    }
    ['800 × 480 pixels','7.3″ E Ink® display','174 × 123 mm overall','160 × 96 mm active'].forEach((s,i)=>type(c,s,36,91.8+i*3.1,2.74));
    ['3V3','SDA','SCL','#4','GND','MOSI','MISO','SCK','CE1','5V'].forEach((s,i)=>type(c,s,13,86+i*2.6,1.82));
    c.strokeRect(109,93,55,22);
    c.strokeRect(109,101.5,55,5.4);
    type(c,'Inky Impression Spectra 7.3″',110,96.3,2.93,'#d0ac73');
    type(c,'E Ink® Display for Raspberry Pi',110,100,2.83);
    type(c,'https://pimoroni.com/impression73',110,105.27,2.89);
    type(c,'Made @ Pirate Towers',110,112.4,2.84);
    type(c,'pimoroni',144,112.4,4.3);
    type(c,'QW/ST',136.2,22,2.42);
    type(c,'1',130.9,21.6,3.83);
    type(c,'2',150.1,21.6,3.83);
    type(c,'RPi SBC',5,27.8,2.28);
  }
  function inkyBoard() {
    const p = group();
    const board = rect(.08,.08,174.04,123.04,2.38);
    for(const x of [2.9,171.3]) for (const z of [2.83,120.37]) {
      bore(board,x,z,1.24);
      ring(p,tin,x,z,.02,1.15,1.96);
      ring(p,tin,x,z,-1.63,1.15,1.96,true);
    }
    slab(p,ink,board,-1.6,1.6,.08);
    print(p,87.1,61.6,.035,174.2,123.2,10,inkyPrint);
    socket(p,55.1,26.4,6.4);
    for (const x of [26.1,84.1]) for (const z of [26.4,75.4]) {
      post(p,x,z,0,5.4,false);
      ring(p,solder,x,z,.05,2.65,3.38);
    }
    for (let i=0;i<4;i++) {
      const z=22.3+i*24;
      box(p,carbon,172.15,z,0,4.14,5.4,1.65,.29);
      box(p,steel,172.15,z,1.6,4.02,5.29,.36,.15);
      for (const x of [170.56,173.74]) for (const dz of [-2.15,2.15]) cyl(p,ink,x,z+dz,1.94,.32,.17,16);
      cyl(p,brass,172.15,z,1.94,1.65,.28);
      cyl(p,ivory,172.15,z,2.2,1.35,.84,32,1.2);
    }
    for(const x of [131.8,151.2]) {
      box(p,ivory,x,25.2,0,7.29,4.54,3.75,.26);
      box(p,shadow,x,25.19,3.7,5.47,2.76,.09);
      for(let i=0;i<4;i++) {
        box(p,gold,x-1.5+i,25.2,3.77,.35,.39,.13);
        box(p,solder,x-1.5+i,27.73,0,.51,1,.52);
      }
    }
    box(p,resin,6.1,96.86,0,9.61,25.41,4.76,.22);
    for(let i=0;i<10;i++) {
      const z=85.53+i*2.54;
      box(p,solder,10.9,z,.1,2.63,.85,.68);
      box(p,shadow,1.24,z,1.14,.17,1.64,1.62);
    }
    for (const [x,z,n] of [[90,89,11],[72,89,10],[91,82.8,6],[97,25,8],[90,69,5]]) {
      for(let j=0;j<n;j++) passive(p,x+j*1.99,z,1.28,2.65,1.09,j%3 ? fibre : carbon);
    }
    for(const [x,z] of [[103,74.8],[104,84.1],[104,25.9]]) {
      box(p,resin,x,z,0,5.35,5.22,2.85,.34);
      for (let i=0;i<4;i++) for(const s of [-1,1]) box(p,solder,x+s*2.72,z+i*1.2-1.8,.05,1.52,.73,.44,.14);
      print(p,x,z,2.88,5.22,5.1,24,c=>type(c,'150',2.61,3,1.75,'#bdc5c2','center'));
    }
    // Polyimide flex circuit with a rolled edge, latch and copper contacts.
    const flex = mat(0xd46b13,21,0x995633);
    slab(p,flex,contour([[74.7,98],[99.5,98],[99.5,108],[101.1,113],[101.1,121],
      [73.1,121],[73.1,113],[74.7,108]]),.22,.34);
    const fold = cyl(p,flex,87.1,120.7,-1.57,2.1,28,36);
    fold.rotation.z=pi/2;
    fold.position.y=-1.57;
    box(p,ivory,87.1,97.1,.03,30,4.8,2.18,.32);
    box(p,carbon,87.1,98.9,1.69,30.48,1.46,.82,.15);
    for(let i=0;i<50;i++) {
      box(p,gold,74.87+i*.5,94.62,0,.26,2,.74);
      box(p,brass,74.87+i*.5,108,.56,.13,16,.06);
    }
    print(p,87.1,109,.64,25,8,14,c=>type(c,'FPC   7.30   REV 2',12.5,5,1.51,'#ffe188','center'));
    // Front bezel and the thin E Ink panel sit on the opposite face.
    box(p,tin,87.1,61.1,-2.38,171,110,.76,.36);
    box(p,steel,87.1,59.8,-3.49,168,105,1.18,.47);
    box(p,ivory,87.1,58.5,-3.62,163.7,99.62,.16,.07);
    print(p,87.1,120.22,-1.65,153,4.3,8,c=>{
      type(c,'Pimoroni Inky Impression Spectra 7.3″',0,3.2,2.75,'#e2b879');
      type(c,'https://pimoroni.com/impression73',153,3.2,2.44,'#e1e2de','right');
    },true);
    return bake(p);
  }


  function pictures() {
    const ship = drawing(800,480,1,c=>{
      const sky = c.createLinearGradient(0,0,0,480);
      ['#87bdda','#ffedc8','#4c91af','#143555'].forEach((color,i)=>{
        sky.addColorStop([0,.18,.19,1][i],color);
      });
      c.fillStyle=sky; c.fillRect(0,0,800,480);
      for (let i=0;i<3900;i++) {
        const x=random()*800,y=95+random()*385;
        c.fillStyle = i%3 ? '#0c3d641c' : '#e6fcff38';
        c.fillRect(x,y,random()*36,y/340);
      }
      const colors=['#c74731','#eaae36','#fbe5b4','#23558b','#aa302a','#e97426'];
      function polygon(points,color) {
        c.beginPath();
        points.forEach(([x,y])=>c.lineTo(x,y)); c.closePath();
        c.fillStyle=color; c.fill();
      }
      for (let row=0;row<6;row++) {
        const y=123+row*20+row*row*9.3,w=10+row*5+row*row*1.95;
        for(let i=-6;i<6;i++) {
          const x=400+i*w, behind=(x-400)*.77+400;
          const start=row ? 124+(row-1)*20+(row-1)*(row-1)*9.3 : 114;
          const color=colors[Math.floor(random()*colors.length)];
          polygon([[behind,start],[behind+w*.77,start],[x+w,y],[x,y]],color);
          c.fillStyle=color; c.fillRect(x,y,w-1,w*.84);
          c.fillStyle='#16173166'; c.fillRect(x,y,w-1,w*.84);
          c.fillStyle='#190c163d';
          polygon([[x,y],[x+1.4,y],[behind+1.4,start],[behind,start]],c.fillStyle);
          for(let j=1;j<9;j++) c.fillRect(x+j*w/9,y+1,w/31,w*.78);
        }
      }
    });
    const lake = drawing(800,480,1,c=>{
      const gradient=c.createLinearGradient(0,0,0,480);
      ['#5ba9d2','#fcdea5','#fba869','#75c5bb','#1e7293'].forEach((col,i)=>{
        gradient.addColorStop([0,.39,.59,.6,1][i],col);
      });
      c.fillStyle=gradient; c.fillRect(0,0,800,480);
      c.fillStyle='#fff3c8'; c.beginPath(); c.arc(527,134,62,0,tau); c.fill();
      for(const [points,col] of [
        [[167,106,190,118,221,184,137,191,144,94,134],'#db8262'],
        [[139,221,147,209,182,256,215,237,167,123,204],'#ae5056'],
        [[122,163,217,244,227,274,257,203,240,194,148],'#435579'],
        [[218,267,250,283,286,301,274,266,279,231,207],'#164962']
      ]) {
        c.fillStyle=col; c.beginPath(); c.moveTo(0,292);
        points.forEach((h,j)=>c.lineTo(j*80,h));
        c.lineTo(800,292); c.fill();
      }
      for(let i=0;i<1800;i++) {
        const x=random()*800,y=random()*187+293;
        c.fillStyle = Math.abs(x-527)<random()*(y-230)*.42 ? '#ffdf91b0' : '#fffbdc31';
        c.fillRect(x,y,random()*36,.6+random()*1.7);
      }
      function pine(x,y,h) {
        c.fillRect(x-h*.022,y-h,h*.044,h);
        for(let i=0;i<5;i++) {
          c.beginPath(); c.moveTo(x,y-h+i*h*.135);
          c.lineTo(x-h*(.085+i*.028),y-h*.67+i*h*.155);
          c.lineTo(x+h*(.085+i*.028),y-h*.67+i*h*.155); c.fill();
        }
      }
      for(let j=0;j<2;j++) {
        c.fillStyle=j ? '#092e42' : '#126069';
        for(let i=0;i<200;i++) {
          const x=random()*800,dist=Math.abs(x-450);
          if (dist>175+j*70) pine(x,425-50*j+(410-dist)*.52,random()*dist*.46+35);
        }
      }
      for (let i=0;i<3;i++) {
        const x=240+i*30,y=91-Math.sin(i)*22;
        c.strokeStyle='#152b43'; c.lineWidth=3; c.beginPath(); c.moveTo(x,y);
        c.quadraticCurveTo(x+6,y-3,x+12,y+3); c.quadraticCurveTo(x+15,y-4,x+24,y-5); c.stroke();
      }
    });
    const stripes = drawing(800,480,1,c=>{
      ['#202229','#f7f2dd','#e7be29','#bb3932','#2b5585','#378363'].forEach((col,i)=>{
        c.fillStyle=col; c.fillRect(0,i*80,800,80);
      });
    });
    return {lake,ship,stripes};
  }

  function frame() {
    const p=group();
    const grain=drawing(200,150,5,c=>{
      c.fillStyle='#e4bc82'; c.fillRect(0,0,200,150);
      for(let i=0;i<3200;i++){
        const z=random()*150,x=random()*230-80;
        c.strokeStyle=i%4 ? '#78472618' : '#ffffdd3b';
        c.lineWidth=.04+random()*.31; c.beginPath(); c.moveTo(x,z);
        c.bezierCurveTo(x+45,z-2,x+73,z+1.5,x+random()*169,z+.66); c.stroke();
      }
    });
    const wood=mat(0xffffff,10,0x18130c,{map:grain});
    // Mitred rails, with a 5 mm rebate behind the front lip.
    for(let i=0;i<4;i++) {
      const rail=add(p,group(),[0,200,200,0][i],[0,0,150,150][i]);
      rail.rotation.y=-pi*i/2;
      const w=i%2 ? 150 : 200;
      for(const [depth,y,h] of [[15,0,4],[10,4,26]]) {
        const edge=contour([[.35,.19],[w-.35,.19],[w-depth-.22,depth-.2],[depth+.22,depth-.2]]);
        const geo=slab(rail,wood,edge,y,h,.155).geometry;
        const {position,uv,normal}=geo.attributes;
        for(let j=0;j<uv.count;j++) {
          const side=Math.abs(normal.getZ(j))>.8;
          uv.setXY(j,position.getX(j)/200,(i*31+(side ? position.getY(j) : position.getZ(j)))/150);
        }
      }
    }
    for(const [x,z] of [[10,47],[190,103],[80,10],[120,140]]) {
      const side=x===10 || x===190;
      box(p,carbon,x,z,26.65,side ? 11 : 8,side ? 8 : 11,.54,.21);
    }
    return bake(p);
  }

  function backBoard() {
    const p=group(), black=mat(0x24232a,13,0x15161b);
    box(p,fibre,90,65,0,179.7,129.7,2.8,.18);
    for(const y of [0,2.79]) box(p,black,90,65,y,179.7,129.7,.15,.065);
    for (const [x,z,angle] of [[90,20,0],[158,64,-pi/2]]) {
      const hook=add(p,group(),x,z,3);
      hook.rotation.y=angle;
      for (const s of [-1,1]) {
        slab(hook,ink,rect(s*15.9-4.7,-4.4,9.4,8.8,1.2),0,.67,.1);
        box(hook,carbon,s*11.22,0,.2,.84,8.46,4.25,.16);
        cyl(hook,carbon,s*16.55,0,.67,2.54,.93,28,2.1);
        cyl(hook,tin,s*16.55,0,1.6,1.48,.18);
        cyl(hook,ink,s*16.55,0,1.77,1.12,.08);
      }
      const teeth=[[-11.51,-4.1],[11.51,-4.1],[11.51,-.4]];
      for(let i=0;i<12;i++) teeth.push([10.8-i*1.93,.82],[9.9-i*1.93,-.54]);
      slab(hook,carbon,contour(teeth),3.95,.7,.08);
    }
    const pivot=add(p,group(),112,39,3.1);
    pivot.rotation.y=-pi/4;
    for(let i=0;i<5;i++){
      const barrel=cyl(pivot,i%2 ? carbon : ink,(i-2)*6.4,0,-1.45,1.21,6.24);
      barrel.rotation.z=pi/2;
      barrel.position.y=1.49;
    }
    box(pivot,carbon,0,-1.4,0,32,4.9,.52,.14);
    return bake(p);
  }
  function leg() {
    const p=group();
    // Local X lies along the hinge pin. The toe rests at the left edge when folded.
    const profile=contour([[-16,1],[16,1],[17.2,2.7],[-25.8,131.4],[-27,132.6],
      [-61.6,96.2],[-61.3,94.5],[-18,2.6]]);
    slab(p,fibre,profile,.11,2.36,.12);
    for(const y of [.03,2.44]) slab(p,carbon,profile,y,.15,.062);
    for(const x of [-11,11]) cyl(p,carbon,x,5,2.57,.84,.26);
    return bake(p);
  }
  function foam() {
    const p=group();
    const piece=rect(0,0,179.2,129.2,.97);
    piece.holes.push(contour([[21,22],[100,22],[100,62],[44,62],[44,84],[28,84],[28,62],[21,62]],true));
    piece.holes.push(rect(68,89,40,38,2,true));
    piece.holes.push(rect(165,16,12,89,1,true));
    slab(p,mat(0x454850,5,0x141818),piece,0,2,.12);
    return bake(p);
  }


  function card(big) {
    const p=group();
    const outline=big ?
      [[-12,-16],[7.5,-16],[12,-11.5],[12,16],[-12,16],[-12,-3],[-11.1,-3],[-11.1,-8],[-12,-8]] :
      [[-5.5,-7.5],[4,-7.5],[4,-3.5],[5.5,-1.8],[5.5,.1],[4.86,.1],[4.86,1.5],[5.5,1.5],[5.5,7.5],[-5.5,7.5]];
    const h=big ? 2.1 : .92;
    slab(p,ink,contour(outline),-h/2,h,.09);
    for(let i=0;i<(big ? 9 : 8);i++) {
      const x=big ? i*2.21-9.1 : i*1.08-4.46;
      box(p,gold,x,big ? -11.6 : -4.86,-h/2-.05,big ? 1.84 : .83,(big ? 6 : 3.64)+(i%3)*.32,.065,.02);
      if (big) box(p,resin,x-1.06,-11.6,-1.28,.21,7.92,.31);
    }
    if (big) {
      box(p,ivory,-11.68,-6.39,-.84,1.04,2.72,1.77,.14);
      box(p,shadow,0,16,-.45,12.1,.19,1.19);
    }
    print(p,0,0,h/2+.03,10*(big ? 2 : 1),14*(big ? 2 : 1),32,c=>{
      if (big) c.scale(2,2);
      type(c,'Team',5,3.62,1.7,'#f6efdf','center','Georgia');
      type(c,'micro',5,6.33,1.96,'#e3e7ee','center');
      type(c,'SD HC',5,8.21,1.79,'#e3e7ee','center');
      type(c,big ? 'Adapter' : '8 GB',5,11.59,1.72,'#faf4eb','center');
    });
    return bake(p);
  }
  function power() {
    const p=group();
    const white=mat(0xf6f5ef,31);
    box(p,steel,0,-2.74,-.91,6.23,5.8,1.82,.29);
    box(p,shadow,0,-5.63,-.61,5.58,.12,1.17);
    for(const x of [-1.82,1.82]) box(p,tin,x,-3.68,.81,.68,1.21,.41,.13);
    box(p,white,0,7.79,-2.79,10.3,15.8,5.58,1.38);
    box(p,ivory,0,.61,-2.83,10.52,1.18,5.66,.48);
    for(let i=0;i<7;i++) {
      const collar=cyl(p,white,0,15.5+i*1.2,-.64,2.57-i*.126,1.07,32);
      collar.rotation.x=pi/2; collar.position.y=0;
    }
    tube(p,white,[[0,15,0],[0,24,0],[0,34,1],[6,46,3],[21,54,5],[43,54,5]],1.57);
    return bake(p);
  }
  function supply() {
    const p=group();
    box(p,ivory,0,0,0,47,47,30,5);
    slab(p,tin,rect(-22.85,-22.85,45.7,45.7,4.65),28.82,1.46,.32);
    slab(p,ivory,rect(-23,-23,46,46,4.6),30.19,1.64,.4);
    box(p,ivory,0,-10,31.6,3.92,7.82,22.68,.61);
    for(const x of [-11.1,11.1]) {
      box(p,ivory,x,10,31.6,6.3,4,10,.37);
      box(p,solder,x,10,41.6,6.28,3.98,8.96,.51);
    }
    tube(p,ivory,[[-20,0,12],[-26,0,12],[-33,0,12]],2.54);
    tube(p,ivory,[[-32,0,12],[-49,3,9],[-58,22,2],[-44,37,1],[-13,40,1],[24,40,1],[40,52,1]],1.58);
    return bake(p);
  }
  const art=pictures();
  function phone() {
    const p=group();
    slab(p,tin,rect(-34,-70,68,140,9),0,7,.9);
    slab(p,ink,rect(-33.7,-69.7,67.4,139.4,8.83),6.7,1,.35);
    slab(p,ivory,rect(-31.26,-67,62.52,134,6.63),7.73,.15);
    slab(p,ink,rect(-8,-65.6,16,4.39,2.1),7.9,.11);
    box(p,steel,-34.9,-32,2.2,1.3,17.5,3,.51);
    print(p,0,0,8,61,115,9,c=>{
      type(c,'InkyPi',3,10,6,'#174068');
      type(c,'Photo',3,24,4,'#252937');
      c.drawImage(art.lake.image,1,29,59,35.4);
      c.fillStyle='#0058a3'; c.fillRect(1,75,59,10);
      type(c,'Display',30.5,81.6,4,'white','center');
      c.fillStyle='#17191d'; c.fillRect(20,113,21,.82);
    });
    return bake(p);
  }
  const display=group();
  const picture=mesh(display,new T.MeshBasicMaterial({map:art.lake}),new T.PlaneGeometry(160,96),87.1,58.5,-3.69);
  picture.rotation.set(-pi/2,pi,0);
  const booster=group(), posts=group(), sheet=group(), tab=group();
  socket(booster,0,0,8.55,true);
  for(const x of [-29,29]) post(posts,x,0,0,12.08,true);
  box(sheet,mat(0xbcdef2,64,0xffffff,{transparent:true,opacity:.085,depthWrite:false}),0,0,0,179,129,1.1,.32);
  box(tab,mat(0xd41f35),.55,110,-3.83,3.4,11.67,.27,.12);
  return {
    pi:piBoard(), header:hammer(), inky:inkyBoard(), booster:bake(booster),
    posts:bake(posts), screw:screw(), tab:bake(tab), display, art, picture,
    frame:frame(), sheet:bake(sheet), foam:foam(), back:backBoard(), leg:leg(),
    card:card(false), adapter:card(true), plug:power(), supply:supply(), phone:phone()
  };
};
