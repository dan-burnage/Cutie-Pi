/* The room is modelled in millimetres, Y up, with the tabletop at zero.
   Transform the room around the actual guide assembly so it can travel
   between this perspective view and the orthographic diagrams. */
window.makeCutieRoom = function (T) {
  const { PI, sin, cos } = Math, tau=2*PI;
  const root = new T.Group(), camera = new T.PerspectiveCamera();
  const v = (x,y,z)=>new T.Vector3(x,y,z);
  let seed=387;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

  function texture(w,h,paint) {
    const sheet=document.createElement('canvas');
    sheet.width=w; sheet.height=h;
    paint(sheet.getContext('2d'),w,h);
    const map=new T.CanvasTexture(sheet);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  function grain(c,w,h,amount) {
    const img=c.getImageData(0,0,w,h), d=img.data;
    for(let i=0;i<d.length;i+=4) {
      const n=(random()+random()-1)*amount;
      d[i]+=n; d[i+1]+=n; d[i+2]+=n;
    }
    c.putImageData(img,0,0);
  }
  function linear(c,x,y,x2,y2,stops) {
    const g=c.createLinearGradient(x,y,x2,y2);
    for (const [at,col] of stops) g.addColorStop(at,col);
    c.fillStyle=g;
  }
  function finish(color,extra={}) {
    return new T.MeshPhongMaterial({color,shininess:12,specular:0x181510,...extra});
  }
  const basic=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
  function place(parent,o,x=0,y=0,z=0) {
    parent.add(o);
    o.position.set(x,y,z);
    return o;
  }
  function mesh(parent,geometry,material,x,y,z) {
    const o=place(parent,new T.Mesh(geometry,material),x,y,z);
    o.castShadow=o.receiveShadow=!material.transparent && !material.isMeshBasicMaterial;
    return o;
  }
  function block(parent,material,x,y,z,w,h,d,r=0) {
    const geometry=r ? new T.RoundedBoxGeometry(w,h,d,3,r) : new T.BoxGeometry(w,h,d);
    return mesh(parent,geometry,material,x,y,z);
  }
  function horizontal(parent,material,x,y,z,w,d) {
    const o=mesh(parent,new T.PlaneGeometry(w,d),material,x,y,z);
    o.rotation.x=-PI/2;
    return o;
  }
  // A parametric sheet for folded paper and curved leaves, with optional
  // UV coordinates to place the cover artwork along the folds.
  function surface(cols,rows,point) {
    const g=new T.PlaneGeometry(1,1,cols,rows);
    const {position,uv}=g.attributes;
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i), t=uv.getY(i);
      const [x,y,z,s=u,r=t]=point(u,t,i%(cols+1));
      position.setXYZ(i,x,y,z);
      uv.setXY(i,s,r);
    }
    g.computeVertexNormals();
    return g;
  }
  function lathe(parent,material,profile,steps=96) {
    return mesh(parent,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),steps),material);
  }
  function pipe(parent,material,pts,r) {
    return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),30,r,12,false),material);
  }
  // Soft contact shadows complement the directional shadow from the window.
  const shade=texture(256,256,c=>{
    const g=c.createRadialGradient(128,128,2,128,128,126);
    for(const [at,a] of [[0,1],[.32,.78],[.62,.3],[.85,.05],[1,0]]) g.addColorStop(at,'rgba(59,30,13,'+a+')');
    c.fillStyle=g; c.fillRect(0,0,256,256);
  });
  function shadow(parent,x,y,z,w,d,opacity,turn=0) {
    const o=horizontal(parent,basic(0xffffff,{map:shade,opacity,transparent:true,depthWrite:false}),x,y,z,w,d);
    o.rotation.z=turn;
  }

  // Warm limewash, broad diagonal patches of light and soft leaf shadows.
  const plaster=texture(2048,1280,(c,w,h)=>{
    linear(c,0,0,w,0,[[0,'#e9dec9'],[.47,'#efe1ce'],[.86,'#e1cfb6'],[1,'#bba68e']]);
    c.fillRect(0,0,w,h);
    c.save(); c.filter='blur(21px)';
    c.transform(1,-.43,.11,1,-20,478);
    for(const x of [625,970,1315,1660]) {
      c.fillStyle='#fff5d3a1'; c.fillRect(x,125,307,510); c.fillRect(x,684,307,480);
    }
    c.restore();
    c.save(); c.filter='blur(15px)'; c.fillStyle='#53463524';
    for(let i=0;i<70;i++) {
      const x=1520+random()*570, y=50+(x-1360)*.85+random()*390;
      c.beginPath();c.ellipse(x,y,20+random()*48,12+random()*19,random()*PI,0,tau);c.fill();
    }
    c.restore();
    linear(c,0,h*.5,0,h,[[0,'#78573800'],[1,'#704a3036']]);
    c.fillRect(0,0,w,h);grain(c,w,h,10);
  });
  // The wide tablet view sees the left end of the skirting and floor.
  const wallX=-815, wallWidth=2400;
  mesh(root,new T.PlaneGeometry(wallWidth,2100),basic(0xffffff,{map:plaster}),wallX,650,-480);
  const side=mesh(root,new T.PlaneGeometry(1700,2100),basic(0xcbbaa6),385,650,370);
  side.rotation.y=-PI/2;
  const trim=finish(0xf8ecd7);
  block(root,trim,wallX,-347,-470,wallWidth,91,20,3);
  block(root,trim,375,-347,370,20,91,1700,3);
  block(root,trim,wallX,-300,-470,wallWidth,9,25,3);
  block(root,trim,375,-300,370,25,9,1700,3);

  // Fabric folds have actual depth so the silhouette changes on orbit.
  const linen=texture(512,512,(c,w,h)=>{
    c.fillStyle='#fff6de';c.fillRect(0,0,w,h);
    for (let i=0;i<w;i++) {
      c.fillStyle='rgba(128,98,69,'+random()*.11+')';c.fillRect(i,0,1,h);
      c.fillStyle='rgba(128,98,69,'+random()*.07+')';c.fillRect(0,i,w,1);
    }
    grain(c,w,h,16);
  });
  const cloth=new T.PlaneGeometry(800,1300,256,24);
  const clothPos=cloth.attributes.position;
  for(let i=0;i<clothPos.count;i++) {
    const s=clothPos.getX(i), y=clothPos.getY(i), u=(s+.026*y)*.087;
    clothPos.setXYZ(i,327+26*sin(u)+8*sin(2.1*u)+.02*y, y+260, s+8*sin(u*.24));
  }
  cloth.computeVertexNormals();
  const curtain=mesh(root,cloth,finish(0xfff8f0,{map:linen,side:T.DoubleSide,emissive:0x88796b}));
  curtain.castShadow=false;

  const oak=texture(1536,1536,(c,w,h)=>{
    c.fillStyle='#c89868'; c.fillRect(0,0,w,h);
    for(let j=0;j<8;j++) {
      const y=j*192;
      c.fillStyle=['#f7d18d1a','#8649280d','#fff5c416','#984a120c'][j%4]; c.fillRect(0,y,w,192);
      c.fillStyle='#7b3c171f';c.fillRect(0,y,w,1.3);
      for(let i=0;i<380;i++) {
        const a=y+random()*192, b=20+random()*400, x=random()*(w+b)-b;
        c.lineWidth=.4+random()*1.95;
        c.strokeStyle=i%3?'#7b3b171b':'#ffedbe30';
        c.beginPath(); c.moveTo(x,a);
        c.bezierCurveTo(x+b*.38,a+sin(a*.08)*8,x+b*.69,a+cos(a*.047)*7,x+b,a+sin(a*.07)*3);
        c.stroke();
      }
    }
    for(let i=0;i<6000;i++) {
      c.fillStyle='#6730111c';c.fillRect(random()*w,random()*h,1+random()*13,random()*2);
    }
    grain(c,w,h,17);
  });
  horizontal(root,finish(0xbc967e,{map:oak}),wallX,-390,265,wallWidth,1500);
  const table=place(root,new T.Group());
  const edge=finish(0xa87148,{shininess:19});
  lathe(table,edge,[[0,-26],[236,-26],[241,-25],[244,-22],[246,-17],[246,-6],[245,-3],[242,-.5],[240,0]],160);
  const top=mesh(table,new T.CylinderGeometry(240,240,.12,160),finish(0xfff6ed,{map:oak,shininess:19}),0,-.06,0);
  top.rotation.y=.13;
  lathe(table,finish(0x845334),[[192,-60],[196,-59],[196,-26],[192,-26]],120);
  for (let i=0;i<4;i++){
    const a=.79+i*PI/2;
    const leg=place(table,new T.Group(),sin(a)*166,-23,cos(a)*166);
    leg.rotation.set(.11,a,0,'YXZ');
    lathe(leg,edge,[[11,-369],[14,-367],[22,-10],[21,0]],32);
  }

  // A single printed sheet wraps the square glued spine. Both covers and
  // the paper are trimmed together along the three open edges.
  const book=place(table,new T.Group(),-98,.02,79);
  book.rotation.y=.31;
  const width=143,depth=188,thickness=10.8,stock=.34,fold=.76;
  const jacket=texture(990,1184,(c,w,h)=>{
    c.fillStyle='#14546a'; c.fillRect(0,0,w,h);
    c.drawImage(window.cutieArt.book,90,0,900,h);
    c.save(); c.translate(45,0); c.rotate(PI/2);
    c.fillStyle='#ce3622'; c.fillRect(0,-45,115,90);
    c.fillStyle='#ffca45'; c.fillRect(115,-45,14,90);
    c.fillStyle='#fff5d6'; c.font='bold 42px Arial';
    c.fillText('001',22,15);
    c.fillText('BABY Mk I',164,15);
    c.font='bold 36px Arial';
    c.fillText('Owners’ Workshop Manual',419,13);
    c.fillStyle='#ffca45'; c.font='bold 26px Arial';
    c.fillText('0–12 MONTHS',980,10); c.restore();
    // Score next to the spine where the front cover flexes.
    linear(c,118,0,132,0,[[0,'#34132100'],[.43,'#48272b33'],[.58,'#fffbf8a3'],[1,'#fffefa00']]);
    c.fillRect(118,0,14,h);
  });
  // The same shallow bow runs through the pages and the front cover.
  function flex(x,z) {
    const fore=x/width, near=z/depth;
    return .3*sin(PI*fore)+fore**5*(.15+1.8*near**5) - .16*Math.exp(-((x-5.6)**2)/1.2);
  }
  const paper=texture(512,256,(c,w,h)=>{
    c.fillStyle='#f7eedf'; c.fillRect(0,0,w,h);
    for(let i=0;i<100;i++){
      c.fillStyle='rgba(112,80,42,'+(.06+.26*((i*37)%19)/19)+')';
      c.fillRect(0,2.56*i,w,.85+i%3*.22);
    }
    linear(c,0,0,0,h,[[0,'#462e2670'],[.07,'#d4a67200'],[.8,'#721e0000'],[1,'#5e351e3d']]);
    c.fillRect(0,0,w,h);
  });
  const edgePaper=finish(0xffffff,{map:paper,side:T.DoubleSide,shininess:3});
  for (const side of [-1,1]) {
    mesh(book,surface(96,20,(u,t)=>{
      const x=stock+(width-stock)*u, z=side>0 ? depth : 0;
      return [x-width/2,stock+t*(thickness+flex(x,z)),z-depth/2+side*.034*sin(t*87)];
    }),edgePaper);
  }
  mesh(book,surface(36,20,(u,t)=>{
    const z=u*depth;
    return [width/2-.045+.04*sin(t*61),stock+t*(thickness+flex(width,z)),z-depth/2];
  }),edgePaper);
  // Follow the cross-section from the back cover around both folds. Give
  // the print actual thickness where it catches the light at the edges.
  const profile=[[width,stock,0],[width,0,0]];
  for (let i=0;i<=9;i++){
    const a=PI*.5*i/9;
    profile.push([fold*(1-sin(a)),fold*(1-cos(a)),i/9*7]);
  }
  const stack=thickness+2*stock;
  for (let i=0;i<=9;i++){
    const a=PI*.5*i/9;
    profile.push([fold*(1-cos(a)),stack-fold*(1-sin(a)),83+i/9*7]);
  }
  for(const x of [1.1,2,3,4,4.7,5.2,5.6,6,6.5,7.4,9,12,16,20,25])
    profile.push([x,stack,90+900*x/width]);
  for(let i=1;i<=48;i++){
    const x=25+(width-25)*i/48;
    profile.push([x,stack,90+900*x/width]);
  }
  profile.push([width,stack-stock,990]);
  const wrap=surface(profile.length-1,24,(u,t,i)=>{
    const [x,y,s]=profile[i], z=(1-t)*depth;
    return [x-width/2,y+(y>stack/2 ? flex(x,z) : 0),z-depth/2,s/990,t];
  });
  mesh(book,wrap,finish(0xffffff,{map:jacket,side:T.DoubleSide,shininess:22,specular:0x131311}));
  shadow(table,-105,.15,79,210,256,.42,.31);
  shadow(book,0,.1,91,212,20,.48);
  shadow(book,-70,.1,0,236,16,.48,PI/2);

  // Wheel-thrown ceramic with a rounded lip, recessed foot and coffee meniscus.
  const cup=place(table,new T.Group(),143,.18,32);
  cup.rotation.y=-.16;
  const glaze=texture(768,384,(c,w,h)=>{
    linear(c,0,0,0,h,[[0,'#628783'],[.05,'#92b9ad'],[.6,'#8aac9f'],[1,'#577d76']]);
    c.fillRect(0,0,w,h);grain(c,w,h,6);
    for(let i=0;i<2100;i++){
      c.fillStyle=i%2?'#39241472':'#fcfce893';
      c.beginPath();c.arc(random()*w,random()*h,random()**4*1.55+.15,0,tau);c.fill();
    }
  });
  const jade=finish(0xffffff,{map:glaze,shininess:46,specular:0x78746f});
  lathe(cup,finish(0xaa8462),[[0,0],[29,0],[31,1],[32,5],[0,6]]);
  lathe(cup,jade,[[30,3],[33,4],[36,6],[38,11],[39,20],[41,66],[41,80],
    [40.6,82],[39.4,83],[38,82.8],[37.3,82],[37,80],[36,70],[33,15],[0,10]]);
  pipe(cup,finish(0x81a89f,{shininess:39,specular:0x686963}),
    [v(36,65,0),v(54,68,0),v(66,58,0),v(65,43,0),v(54,28,0),v(36,23,0)],5.5);
  const coffee=texture(384,384,(c,w,h)=>{
    const g=c.createRadialGradient(195,194,12,192,192,192);
    for(const [k,col] of [[0,'#422315'],[.86,'#562c12'],[.945,'#a45420'],[.985,'#f3b775'],[1,'#4a2214']]) g.addColorStop(k,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<600;i++){
      const a=random()*5.8, r=179+random()*12;
      c.fillStyle='#f7ce8f'; c.beginPath();
      c.arc(192+r*cos(a),192+r*sin(a),random()*2+.45,0,tau);c.fill();
    }
  });
  mesh(cup,new T.CylinderGeometry(36.45,36.45,2,96),finish(0xffffff,{map:coffee,shininess:65,specular:0x392916}),0,71,0);
  shadow(cup,-7,.08,0,130,108,.63);
  shadow(cup,0,.12,0,96,94,.8);
  shadow(table,-9,.12,-75,300,110,.55,-.14);
  shadow(table,0,.17,-78,260,43,.72,-.14);

  // Rubber plant. Each stem has its own growth habit. Leaves emerge on
  // short petioles, arch towards the light and curl down at the tip.
  const plant=place(root,new T.Group());
  const pot=place(plant,new T.Group(),205,-390,-281);
  lathe(pot,finish(0xbe7253),[[0,0],[72,0],[96,161],[99,162],[99,178],[89,178],[85,160],[0,140]]);
  lathe(pot,finish(0x44332b),[[0,159],[41,161],[87,156]]);
  const stemParts=[], blades=[], canopy=[];
  function stem(points,r1,r2) {
    const curve=new T.CatmullRomCurve3(points);
    const steps=points.length>3 ? 38 : 8;
    const g=new T.TubeGeometry(curve,steps,r1,8,false);
    const pos=g.attributes.position, point=v();
    for(let i=0;i<=steps;i++){
      const t=i/steps, centre=curve.getPointAt(t);
      for(let j=0;j<9;j++){
        const k=i*9+j;
        point.fromBufferAttribute(pos,k).lerp(centre,t*(1-r2/r1));
        pos.setXYZ(k,point.x,point.y,point.z);
      }
    }
    stemParts.push(g);
    return curve;
  }

  const veins=texture(320,640,(c,w,h)=>{
    linear(c,0,0,w,0,[[0,'#a1bc70'],[.035,'#719457'],[.27,'#41714b'],[.48,'#214936'],
      [.5,'#588757'],[.54,'#517d4e'],[.78,'#326444'],[.96,'#668745'],[1,'#aec373']]);
    c.fillRect(0,0,w,h);
    linear(c,0,0,0,h,[[0,'#dfd96086'],[.28,'#9ac86919'],[.68,'#07383533'],[1,'#321d21a6']]);
    c.fillRect(0,0,w,h);
    // Lateral veins fan out from the midrib. Both the light vein and its
    // shallow groove follow the curvature of the blade when it twists.
    for (let i=0;i<17;i++) for(const dir of [-1,1]){
      const y=h-i*37+random()*12, x=w/2, a=78+random()*40;
      c.beginPath(); c.moveTo(x,y);
      c.bezierCurveTo(x+dir*50,y-43,x+dir*124,y-a*.53,x+dir*154,y-a);
      c.strokeStyle='#09281726';c.lineWidth=9;c.stroke();
      c.strokeStyle=i%2 ? '#f9edac51' : '#c6db8949';c.lineWidth=3.2;c.stroke();
    }
    linear(c,0,0,0,h,[[0,'#afc374'],[.68,'#ccd088'],[1,'#c28058']]);
    c.beginPath(); c.moveTo(155,h); c.lineTo(160,4); c.lineTo(165,h); c.fill();
    grain(c,w,h,20);
  });

  function leaf(node,dx,dy,dz,width,arch,bank,tone) {
    const tip=node.clone().add(v(dx,dy,dz));
    const base=node.clone().add(v(dx*.135,10+dy*.1,dz*.135));
    stem([node,node.clone().lerp(base,.48).add(v(0,2,0)),base],1.58,1.14);
    const side=v(-dz,0,dx).normalize();
    const sway=(random()-.5)*width*.5, twist=random()*.78-.39;
    const length=tip.clone().sub(base);
    const g=surface(18,32,(u,t)=>{
      const s=2*u-1, wave=sin(PI*t);
      const mid=base.clone().lerp(tip,t).addScaledVector(side,sway*wave);
      mid.y+=2.15*t*(1-t)*arch-10*t**6;
      const tangent=length.clone().addScaledVector(side,sway*PI*cos(PI*t));
      tangent.y+=1.35*(1-2*t)*arch-18*t**5;
      tangent.normalize();
      const across=side.clone().applyAxisAngle(tangent,bank*PI/180+twist*(2*t-1));
      const normal=across.clone().cross(tangent).normalize();
      const radius=width*.48*wave**.68*(1.17-.34*t)*(1-.49*t**7);
      const fold=radius*(.18*Math.abs(s)-.33*s*s+.037*sin(t*17+s)*s*s);
      mid.addScaledVector(across,radius*s).addScaledVector(normal,fold);
      return [mid.x,mid.y,mid.z];
    });
    const colour=[];
    for(let i=0;i<g.attributes.uv.count;i++){
      const t=g.attributes.uv.getY(i);
      const light=(.62+.38*Math.sqrt(t))*tone;
      colour.push(light*(.63+.37*tone),light,light*(1.5-.51*tone));
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colour,3));
    blades.push(g);
    canopy.push({centre:base.clone().lerp(tip,.47).add(v(0,arch*.54,0)),width});
  }

  // Each row describes the node, reach, width, arch, bank and leaf tone.
  function branch(points,leaves) {
    const axis=stem(points.map(p=>v(...p)),5.4,1.85);
    for(const [t,...shape] of leaves) leaf(axis.getPointAt(t),...shape);
  }
  branch([[207,-239,-293],[209,-72,-310],[207,49,-327],[183,139,-316],[194,203,-314]],[
    [.38,-108,14,-72,64,24,-27,.67],
    [.5,76,20,6,68,31,32,.76],
    [.59,-129,16,-48,75,31,-39,.81],
    [.68,36,19,101,67,26,18,.74],
    [.75,97,38,-10,69,25,41,.91],
    [.82,-133,23,-34,68,18,-15,.85],
    [.89,-42,-23,82,62,24,-33,1.05],
    [.918,-101,35,-25,49,13,-12,1.09],
    [.95,86,50,16,58,13,35,1.15],
    [1,-61,58,22,48,10,-33,1.42]
  ]);
  branch([[183,-238,-253],[154,-108,-229],[131,10,-242],[114,77,-242],[97,139,-235]],[
    [.48,-102,-22,-52,76,38,-34,.76],
    [.59,56,-12,104,76,31,21,.7],
    [.66,-103,10,48,68,29,-40,.86],
    [.75,77,32,-10,61,19,32,.83],
    [.83,-18,-12,117,74,33,-29,.83],
    [.91,-113,45,-16,59,27,-39,1.08],
    [.98,74,13,72,54,22,22,.93],
    [1,-64,64,4,47,8,-42,1.29]
  ]);
  branch([[224,-235,-255],[223,-140,-220],[236,-45,-184],[207,77,-177]],[
    [.29,-95,9,61,70,28,-31,.56],
    [.43,61,-20,-71,61,32,30,.72],
    [.56,-117,-4,-8,72,28,-29,.68],
    [.65,-25,-24,103,62,33,-8,.71],
    [.75,61,44,42,59,14,33,.85],
    [.87,-93,14,27,67,22,-34,.95],
    [.95,71,59,-16,56,21,24,1.12],
    [1,-34,76,-25,43,6,-45,1.19]
  ]);
  // Bake soft shade beneath neighbouring leaves into the vertex colours.
  // The whole plant still only needs two draws for stems and foliage.
  blades.forEach((blade,index)=>{
    const {position,color}=blade.attributes;
    for(let i=0;i<position.count;i++){
      let occlusion=0;
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
      for (let j=0;j<canopy.length;j++) {
        if (j===index) continue;
        const {centre,width}=canopy[j];
        const height=centre.y-y;
        if (height<0 || height>130) continue;
        const dx=centre.x-x-.4*height, dz=centre.z-z-.16*height;
        const falloff=1-(dx*dx+dz*dz)/(width*width*.85);
        if (falloff>0) occlusion+=falloff*falloff*(1-height/130);
      }
      const f=1/(1+.84*occlusion);
      color.setXYZ(i,color.getX(i)*f,color.getY(i)*f,color.getZ(i)*Math.sqrt(f));
    }
  });
  mesh(plant,T.mergeGeometries(stemParts),finish(0x765339));
  const foliage=mesh(plant,T.mergeGeometries(blades),finish(0xffffff,{
    map:veins,vertexColors:true,side:T.DoubleSide,shininess:19,specular:0x434a38,emissive:0x050902
  }));
  foliage.castShadow=false;

  // Convert the upright frame's axes to the guide's face-down coordinates.
  const anchor=new T.Group(), lean=.155;
  anchor.rotateY(-.14).rotateX(-lean).rotateY(PI).rotateX(PI/2);
  anchor.position.set(0,30*sin(lean),-61);
  anchor.position.sub(v(0,0,75).applyQuaternion(anchor.quaternion));
  anchor.updateMatrix();
  root.applyMatrix4(anchor.matrix.clone().invert());
  const world=root.matrix.clone();
  const rest=root.position.clone(), up=v(0,1,0).applyQuaternion(root.quaternion);
  const light=v(428,586,262).applyQuaternion(root.quaternion);
  const brightness={value:1};
  // Fade to the page colour after lifting the frame. Keeping depth writes
  // enabled prevents the back of the mug showing through its front.
  root.traverse(o=>{
    if(!o.isMesh) return;
    o.material.onBeforeCompile=shader=>{
      shader.uniforms.roomMix=brightness;
      shader.fragmentShader='uniform float roomMix;\n'+shader.fragmentShader.replace(
        '#include <colorspace_fragment>',
        '#include <colorspace_fragment>\ngl_FragColor.rgb=mix(vec3(1.),gl_FragColor.rgb,roomMix);'
      );
    };
  });

  function shot(w,h,orbit,crop) {
    const portrait=w/h<=1.03;
    const narrow=portrait && w/h<.72;
    const span=portrait ? (narrow ? 484 : 594) : Math.max(770,408*w/h);
    const distance=Math.max(620,span*1.12);
    const aim=portrait ? v(0,narrow ? span*h/w*.15+78 : 184,-14) : v(-span*.155,90,-15);
    const yaw=(portrait ? .045 : .13)+(orbit.yaw||0)*PI/180;
    const elevation=.377+(orbit.pitch||0)*PI/180;
    const pos=v(sin(yaw)*cos(elevation),sin(elevation),cos(yaw)*cos(elevation)).multiplyScalar(distance).add(aim);
    const focus=aim.applyMatrix4(world);
    camera.up.copy(up);
    camera.position.copy(pos.applyMatrix4(world));
    camera.lookAt(focus);
    // Project the table centre onto the opening shot's focal plane. Cropping
    // around that point keeps the book in perspective even in a narrow panel.
    const shift=new T.Vector2();
    let length=span/w;
    if (crop) {
      const centre=camera.worldToLocal(v(0,portrait ? 40 : 69,-10).applyMatrix4(world));
      shift.set(centre.x,centre.y).multiplyScalar(distance/-centre.z);
      length=Math.max(558/crop.width,(portrait ? 420 : 379)/crop.height);
    }
    return {focus,rotation:camera.quaternion.clone(),length,distance,shift};
  }
  function setAmount(amount) {
    root.visible=amount>0;
    brightness.value=amount;
    root.position.copy(rest).addScaledVector(up,-(1-amount)*85);
  }
  return {root,light,camera,shot,setAmount};
};
