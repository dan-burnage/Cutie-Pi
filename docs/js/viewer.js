/* Static geometries are shared across chapters. Only move rigid assemblies. */
window.makeCutieView = function (canvas, labels) {
  const T = window.THREE, { PI } = Math, deg = PI / 180;
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.1,2000);
  const model = new T.Group(), boards = new T.Group(), hinge = new T.Group();
  const m = makeCutieParts(T);
  m.otherScrew = m.screw.clone();
  scene.add(model);
  model.add(boards,m.frame,m.sheet,m.back,m.adapter,m.supply,m.phone);
  const carrier=new T.Group();
  carrier.add(m.pi);
  boards.add(m.inky,carrier,m.foam,m.plug,m.card,m.posts,m.booster,m.screw,m.otherScrew);
  m.inky.add(m.tab,m.display);
  m.pi.add(m.header);
  m.back.add(hinge);
  hinge.add(m.leg);
  hinge.position.set(112,3.1,39);
  hinge.rotation.y = -PI/4;
  m.inky.position.set(-87.1,0,-61.6);
  // Rotate the Pi about its centre, keeping the pin strip attached.
  m.pi.position.set(-32.5,0,-15);
  m.header.position.set(32.5,0,3.5);
  m.frame.position.set(-100,0,-75);
  const rigs=[];
  model.traverse(obj=>{ if (obj.isGroup || obj===m.picture) rigs.push(obj); });
  const links = new Map([
    [m.pi,['pins','Pi Zero 2 W']], [m.header,['pins','40-pin hammer header']],
    [m.inky,['join','Inky Impression']], [m.display,['stripes','E Ink panel']],
    [m.card,['card','microSD card']], [m.adapter,['card','SD adapter']],
    [m.plug,['connect','Micro USB lead']], [m.supply,['connect','Power supply']],
    [m.phone,['phone','Send a photo']], [m.foam,['pieces','Foam insert']],
    [m.back,['pieces','Back board and stand']], [m.frame,['start','RÖDALM frame']],
    [m.screw,['secure','Screw']], [m.otherScrew,['secure','Screw']],
    [m.posts,['standoffs','Two standoffs']], [m.booster,['standoffs','Booster socket']]
  ]);
  const ray = new T.Raycaster();
  const sun = new T.DirectionalLight(0xfff3df,2.04);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias = -.00022;
  sun.shadow.normalBias = .058;
  const fill = new T.DirectionalLight(0xd4e6ff,1.05);
  const plane = new T.Mesh(new T.PlaneGeometry(2000,2000),new T.ShadowMaterial({opacity:.125}));
  plane.receiveShadow = true;
  scene.add(sun,sun.target,fill,plane,new T.HemisphereLight(0xf0f6ff,0xfff3e7,1.72));

  const unit = v => Math.max(0,Math.min(1,v));
  function ramp(t,lo,hi) {
    const a = unit((t-lo)/(hi-lo));
    return a*a*(3-2*a);
  }
  const markers = [];
  function label(parent,x,z,y,text) {
    markers.push({parent,point:new T.Vector3(x,y,z),text});
  }

  label(m.frame,5,144,14,'1');
  label(m.inky,2,119,0,'2');
  label(m.pi,64,25,1,'3');
  label(m.foam,168,119,1,'4');
  label(m.back,5,94,3,'5');

  function arrange(state) {
    for (const obj of rigs) obj.visible=true;
    const {pose,local:t=0,rotated=false,aligned=false,raised=false,direct=false,inserted=false}=state;
    // The frame and its back stay fixed when the connected boards turn together.
    const stack = ['intro','box','fit','frame','pieces','stuck'].includes(pose);
    const exploded = pose==='box', planning = pose==='pieces', fitting = pose==='fit';
    const closing = pose==='frame', standalone = pose==='pins';
    const detail = ['join','secure','connect','signin','loose','aligned','power','raised'].includes(pose);
    const hardware = pose==='secure' || pose==='raised';
    const lifted = hardware && (raised || pose==='raised');
    const cardOnly = pose==='card', phone = pose==='phone';
    const reference = ['hammer','booster','bare','rear','panel','supply'].includes(pose);
    const showPi = !state.openStand && !cardOnly && (!reference || pose==='bare' || pose==='hammer');
    const finished = pose==='intro' || pose==='stuck';
    let height = 9.3, backY=24, foamY=12.3, piGap=0;
    let yaw=-24, pitch=46, front=false, region=null;
    // The live camera moves slightly through steps that share a model.
    if (exploded) {
      height=63; piGap=48; foamY=108; backY=223;
      yaw=-29; pitch=24;
    } else if (finished || closing) {
      if (closing) {
        height+=65*(1-ramp(t,.12,.39));
        foamY+=56*(1-ramp(t,.44,.63));
        backY+=88*(1-ramp(t,.66,.84));
        yaw=-24; pitch=35+20*ramp(t,.84,1);
      } else {
        front=true; yaw=pose==='stuck' ? -17 : 23; pitch=61;
        if (pose==='intro') { yaw-=(state.travel || 0)*22; pitch+=(state.travel || 0)*6; }
      }
    } else if (fitting) {
      height+=41*(1-ramp(t,.1,.6)); pitch=32;
    } else if (planning) {
      backY=-3;
      yaw=state.openStand ? -32 : 0;
      pitch=state.openStand ? 34 : 89.99;
    } else if (standalone) {
      yaw=-23; pitch=37;
      if(state.close) { yaw=-29; pitch=25; region=[-16.2,-11.5,33,27,inserted ? 3 : 9.3]; }
    } else if (detail) {
      // A cropped oblique view keeps both ends of the socket on screen.
      piGap=pose==='join' && !aligned ? 16 : 0;
      region=[-32,-21,94,68,13];
      if(pose==='join') {
        yaw=aligned ? -18 : 157; pitch=aligned ? 52 : 25;
        region=aligned ? [-32,-22,95,66,7] : [-32,-28,93,60,13];
      }
      if(hardware) {
        yaw=166; pitch=lifted ? 16 : 11; region=[-32,-29,85,49,lifted ? 14 : 7];
        if (state.inspectGap) {
          yaw=163; pitch=8;
          region=[-4,-35.2,21,11,7.1];
        }
      }
      if(pose==='connect' || pose==='signin') {
        yaw=-15; pitch=49; region=[-28,-11,105,89,6];
        if (state.chapter==='signin') { yaw=3; pitch=62; region=[-30,-10,119,96,6]; }
      }
      if(['loose','aligned','power'].includes(pose)) {
        yaw=0; pitch=89.99;
        region=pose==='power' ? [-24,-18,99,56,0] : [-32,-12.1,88,74,0];
      }
    } else if (reference) {
      front=pose==='panel';
      pitch=pose==='hammer' || pose==='booster' ? 24 : 89.99;
      if(pose==='booster') front=true;
      yaw=pitch===24 ? -32 : 0;
      if(pose==='supply') { yaw=-34; pitch=32; }
    } else if (cardOnly) {
      yaw=-19; pitch=58;
      if (state.chapter==='setup') { yaw=-3; pitch=76; }
    } else {
      front=true; yaw=phone ? 16 : -16; pitch=67;
      if (state.live) {
        if (state.chapter==='upload') { yaw=-6; pitch=77; }
        if (pose==='stripes') { yaw=-5; pitch=79; }
        if (pose==='photo') { yaw=-12; pitch=69; }
        if (pose==='copies') { yaw=9; pitch=64; }
      }
    }
    boards.position.y=stack && !planning ? height : 0;
    const turn=stack && !exploded && rotated ? PI : 0;
    // Always set all Euler components after a quaternion interpolation.
    boards.rotation.set(0,turn,0);
    m.inky.visible=!standalone && !cardOnly && !planning && (!reference || ['rear','panel'].includes(pose));
    m.tab.visible=pose==='panel' || (closing && t<.18);
    panel.map=m.art[pose==='stripes' ? 'stripes' :
      ['panel','library','photo','copies'].includes(pose) ? 'ship' : 'lake'];
    m.picture.rotation.set(-PI/2,PI,turn);
    m.pi.visible=showPi;
    carrier.rotation.set(0,0,standalone || reference ? 0 : PI);
    carrier.position.set(standalone || reference ? 0 : -32,
      standalone || reference ? 0 : 8.93+piGap+(lifted ? 8.55 : 0),
      standalone || reference ? 0 : -23.7+(pose==='loose' ? 14 : 0));
    m.header.visible=!['bare','loose'].includes(pose);
    m.header.position.y=standalone ? (state.seating ?? (inserted ? 0 : 1))*8.7 : 0;
    // Keep the detached header available as a standalone identification view.
    for(const child of m.pi.children) if(child!==m.header) child.visible=pose!=='hammer';
    m.booster.visible=lifted || pose==='booster';
    m.booster.position.set(-32,6.4,-35.2);
    m.posts.visible=lifted;
    m.posts.position.set(-32,5.4,-35.2);
    m.screw.visible=m.otherScrew.visible=lifted || (hardware && direct);
    for (const [i,item] of [m.screw,m.otherScrew].entries()) {
      const lift=1-ramp(t,.34,.78);
      item.position.set(-61+i*58,lifted ? 19.08+lift*10 : 21,-35.2);
      item.rotation.set(0,lifted ? lift*PI*4 : 0,0);
    }
    m.frame.visible=m.sheet.visible=stack && !planning;
    m.sheet.position.set(0,4.1,0);
    m.back.visible=stack && !fitting && (!closing || t>.53);
    m.back.position.set(-90,backY,-65);
    m.leg.rotation.set(-(state.openStand ? .41 : finished ? .39 : closing ? .39*ramp(t,.86,1) : 0),0,0);
    m.foam.visible=exploded || (closing && t>.32) || finished;
    m.foam.position.set(-89.6,foamY,-64.6);
    m.card.visible=cardOnly || (showPi && !standalone && !reference && !['join','secure','loose','aligned','raised','box'].includes(pose));
    m.adapter.visible=cardOnly;
    if (cardOnly) {
      m.adapter.position.set(-9,0,0);
      m.card.position.set(14,0,4);
      m.card.rotation.set(0,-.17,0);
    } else {
      const gap=pose==='connect' ? 13*(1-ramp(t,.08,.38)) : pose==='power' ? 13 : 0;
      m.card.position.set(-2.5+gap,8.13,-25.7);
      m.card.rotation.set(0,PI/2,PI);
    }
    m.plug.visible=!state.openStand && (['connect','signin','power','pieces','fit'].includes(pose) || (closing && t>.58));
    const distance=pose==='power' ? 7 : pose==='connect' ? 11*(1-ramp(t,.39,.72)) : 0;
    m.plug.position.set(-53.5,7.32,-7+distance);
    m.supply.visible=pose==='supply';
    m.phone.visible=phone;
    m.phone.rotation.set(0,0,PI);
    m.phone.position.set(-116,-13,19);
    return {yaw,pitch,front,region};
  }


  // Sample an endpoint without drawing it. Fit the camera here, before fading
  // parts, so a newly visible piece cannot abruptly change the magnification.
  function sample(state,orbit,w,h,still) {
    const {yaw,pitch,front,region}=arrange(state);
    const a=(yaw+(orbit.yaw || 0))*deg;
    const b=Math.min(89.99,Math.max(3,pitch+(orbit.pitch || 0)))*deg;
    const side=front!==!!orbit.flip ? -1 : 1;
    const direction=new T.Vector3(Math.sin(a)*Math.cos(b),side*Math.sin(b),Math.cos(a)*Math.cos(b));
    camera.up.set(0,side,0);
    camera.position.copy(direction).multiplyScalar(800);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    model.updateMatrixWorld(true);
    const bounds=new T.Box3(), world=new T.Box3();
    model.traverseVisible(obj=>{
      if (!obj.isMesh) return;
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      const box=obj.geometry.boundingBox;
      world.union(box.clone().applyMatrix4(obj.matrixWorld));
      const matrix=camera.matrixWorldInverse.clone().multiply(obj.matrixWorld);
      bounds.union(box.clone().applyMatrix4(matrix));
    });
    const focus=bounds.getCenter(new T.Vector3()).applyMatrix4(camera.matrixWorld);
    const span=bounds.getSize(new T.Vector3());
    let units=Math.max(span.x/w,span.y/h)*(still ? 1.09 : state.pose==='box' ? 1.15 : 1.16);
    if (region && (!orbit.flip || state.pose==='pins')) {
      const [x,z,width,depth,y]=region;
      focus.set(x,y,z);
      units=Math.max(width/w,depth/h);
    }
    return {
      focus, rotation:camera.quaternion.clone(), length:units/(orbit.zoom || 1),
      side, floor:world.min.y-1.35, ceiling:world.max.y+1.35,
      shadow:front || state.pose==='box' ? .042 : .115,
      extent:Math.max(span.x,span.y)*.83+8,
      badges:state.pose==='box' ? 1 : 0,
      pins:state.pose==='pins' ? 1 : 0,
      cropped:region ? 1 : 0,
      artwork:inks.map(map=>Number(map===panel.map)),
      parts:rigs.map(obj=>({
        position:obj.position.clone(), rotation:obj.quaternion.clone(), alpha:Number(obj.visible)
      }))
    };
  }

  // Interpolate both the moving assemblies and the camera in 3D. A quaternion
  // keeps the same horizon through a front/back turn, even at the top of the arc.
  function between(a,b,t) {
    const mix=(x,y)=>x+(y-x)*t;
    return {
      focus:a.focus.clone().lerp(b.focus,t),
      rotation:a.rotation.clone().slerp(b.rotation,t),
      length:mix(a.length,b.length), side:mix(a.side,b.side),
      floor:mix(a.floor,b.floor), ceiling:mix(a.ceiling,b.ceiling),
      shadow:mix(a.shadow,b.shadow), extent:mix(a.extent,b.extent),
      badges:mix(a.badges,b.badges), pins:mix(a.pins,b.pins),
      cropped:mix(a.cropped,b.cropped),
      artwork:a.artwork.map((v,i)=>mix(v,b.artwork[i])),
      parts:a.parts.map((p,i)=>{
        const q=b.parts[i];
        // A hidden part's parked transform is irrelevant. Fade at its real
        // location rather than flying the part through the rest of the kit.
        const from=p.alpha===0 ? q : p, to=q.alpha===0 ? p : q;
        return {
          position:from.position.clone().lerp(to.position,t),
          rotation:from.rotation.clone().slerp(to.rotation,t),
          alpha:mix(p.alpha,q.alpha)
        };
      })
    };
  }

  // Several parts share a finish. Give only the meshes being faded a private
  // translucent material, retaining the original opaque material for still poses.
  const finishes=new WeakMap();
  function fade(mesh,alpha) {
    let pair=finishes.get(mesh);
    if (alpha===1) {
      if (pair) {
        mesh.material=pair.solid;
        mesh.castShadow=pair.casts;
      }
      return;
    }
    if (!pair) {
      const solid=mesh.material, ghost=solid.clone();
      ghost.transparent=true;
      pair={solid,ghost,casts:mesh.castShadow};
      finishes.set(mesh,pair);
    }
    mesh.castShadow=pair.casts && alpha>=.5;
    pair.ghost.opacity=alpha*pair.solid.opacity;
    pair.ghost.map=pair.solid.map;
    mesh.material=pair.ghost;
  }

  // Only the E Ink artwork changes between the software chapters.
  const inks=Object.values(m.art);
  const printCanvas=document.createElement('canvas');
  printCanvas.width=800;
  printCanvas.height=480;
  const paper=printCanvas.getContext('2d');
  const mixedInk=new T.CanvasTexture(printCanvas);
  mixedInk.colorSpace=T.SRGBColorSpace;
  const panel=m.picture.material;
  function refresh(weights) {
    const full=weights.findIndex(k=>k>.999);
    if (full!==-1) {
      panel.map=inks[full];
      return;
    }
    paper.clearRect(0,0,800,480);
    paper.globalCompositeOperation='lighter';
    weights.forEach((k,i)=>{
      if (k<=0) return;
      paper.globalAlpha=k;
      paper.drawImage(inks[i].image,0,0);
    });
    mixedInk.needsUpdate=true;
    panel.map=mixedInk;
  }

  function draw(frame,w,h) {
    const {focus,rotation,side,extent,pins}=frame;
    // Give the corners room as the assembly passes diagonally through the view.
    const length=frame.length*(1 + (.26+.85*frame.cropped)*(1-side*side) + .84*pins*(1-pins));
    refresh(frame.artwork);
    // Parents precede children, so the header follows the Pi and the stand
    // follows the back even when a transition is reversed part way through.
    const opacity=new Map();
    let shadowStrength=1;
    rigs.forEach((obj,i)=>{
      const p=frame.parts[i];
      obj.position.copy(p.position);
      obj.quaternion.copy(p.rotation);
      const alpha=ramp(p.alpha,.04,.92)*(opacity.get(obj.parent) ?? 1);
      // A shadow map is binary. Soften it as a fading part stops casting
      // to avoid the silhouette outlasting the part that produced it.
      shadowStrength=Math.min(shadowStrength,ramp(Math.abs(alpha-.5),0,.5));
      opacity.set(obj,alpha);
      obj.visible=alpha>0;
      if (obj.visible) for (const child of obj.children) {
        if (child.isMesh) fade(child,alpha);
      }
    });

    // Let the long edge clear the socket while the Pi turns over. Follow
    // that lift with the camera so the board stays centred in the close-up.
    const swing=Math.abs(Math.sin(carrier.rotation.z));
    const lift=Math.max(0,42*swing-carrier.position.y);
    carrier.position.y+=lift;
    camera.quaternion.copy(rotation);
    camera.position.set(0,0,800).applyQuaternion(rotation).add(focus);
    camera.position.y+=lift;
    camera.left=-w*length/2; camera.right=-camera.left;
    camera.top=h*length/2; camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // Fade the receiving plane as we turn through the edge of the assembly.
    plane.position.y=side>0 ? frame.floor : frame.ceiling;
    sun.shadow.intensity=shadowStrength;
    plane.material.opacity=frame.shadow*side*side;
    plane.rotation.x=side>0 ? -PI/2 : PI/2;
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:10,far:1100});
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(-172*side,440*side,-182).add(focus);
    sun.target.position.copy(focus);
    fill.position.set(180*side,90*side,210);
    renderer.render(scene,camera);
    return placeLabels(frame.badges,w,h);
  }

  function placeLabels(amount,w,h) {
    const anchors=[];
    if (!labels) return anchors;
    const alpha=ramp(amount,.68,1);
    if (alpha===0) {
      if (labels.childElementCount) labels.replaceChildren();
      return anchors;
    }
    labels.style.opacity=String(alpha);
    markers.forEach(({parent,point,text},i)=>{
      const v=point.clone().applyMatrix4(parent.matrixWorld).project(camera);
      let badge=labels.children[i];
      if (!badge) {
        badge=document.createElement('span');
        badge.textContent=text;
        labels.appendChild(badge);
      }
      badge.style.left=((v.x+1)*50)+'%';
      badge.style.top=((1-v.y)*50)+'%';
      anchors.push([text,(v.x+1)*w/2,(1-v.y)*h/2]);
    });
    return anchors;
  }

  function resize(w,h,ratio) {
    if (canvas.width!==Math.floor(w*ratio) || canvas.height!==Math.floor(h*ratio)) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w,h,false);
    }
  }

  // The offline stills generator always asks for a single exact endpoint.
  function render(state,orbit={},size) {
    const w=size?.[0] || canvas.clientWidth, h=size?.[1] || canvas.clientHeight;
    if (!w || !h) return;
    resize(w,h,size ? 1 : Math.min(2,window.devicePixelRatio || 1));
    return draw(sample(state,orbit,w,h,!!size),w,h);
  }

  let goal, lead, shown, lastTime, changed, width, height, pixelRatio;
  let slowFrames=0;
  function target(state,orbit,time,instant) {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    pixelRatio=Math.min(2,window.devicePixelRatio || 1);
    goal=sample(state,orbit,w,h,false);
    if (state.next) {
      const next=sample(state.next,{},w,h,false);
      goal=between(goal,next,ramp(state.blend,0,1));
    }
    // Resizing or direct manipulation should never make the model chase the pointer.
    if (!shown || instant || w!==width || h!==height) {
      lead=shown=goal;
    }
    changed=time;
    width=w;
    height=h;
  }

  // Two exponential smoothing stages give the camera a soft start and stop.
  // Retarget the live pose on each scroll instead of queuing chapter animations.
  function advance(time) {
    if (!goal) return false;
    if (shown!==goal) {
      const dt=lastTime==null ? 16 : Math.min(125,time-lastTime);
      const k=1-Math.exp(-dt/78);
      if (lastTime!=null) slowFrames=Math.max(0,Math.min(6,slowFrames+(dt>38 ? 1 : -1)));
      lead=between(lead,goal,k);
      shown=between(shown,lead,k);
      if (time-changed>710) lead=shown=goal;
    }
    // Retain full geometry on slower devices. Limit pixel work only while
    // moving, and restore native resolution on the very last frame.
    const moving=shown!==goal;
    const ratio=moving && slowFrames>=3 ? Math.min(pixelRatio,Math.max(.75,750/width)) : pixelRatio;
    resize(width,height,ratio);
    draw(shown,width,height);
    lastTime=shown===goal ? null : time;
    return shown!==goal;
  }

  function pick(event) {
    const b=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(event.clientX-b.left)*2/b.width-1,y:1-(event.clientY-b.top)*2/b.height},camera);
    const candidates=[];
    model.traverseVisible(obj=>{ if (obj.isMesh && !obj.material.transparent) candidates.push(obj); });
    let obj=ray.intersectObjects(candidates,false)[0]?.object;
    while (obj && !links.has(obj)) obj=obj.parent;
    return links.get(obj);
  }
  return {render,pick,target,advance};
};
