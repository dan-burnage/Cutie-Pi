/* Shared rigid assemblies, with flexible sheets for the screen and frame films. */
window.makeCutieView = function (canvas, labels) {
  const T = window.THREE, { PI } = Math, deg = PI / 180;
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.1,2000);
  const model = new T.Group(), boards = new T.Group(), hinge = new T.Group();
  const m = makeCutieParts(T);
  const room = makeCutieRoom(T);
  scene.add(room.root);
  m.otherScrew = m.screw.clone();
  const fasteners=[m.screw,m.otherScrew];
  const [outer,inner,cover]=m.films;
  scene.add(model);
  model.add(boards,m.frame,m.sheet,m.mount,m.foam,m.back,m.adapter,m.laptop,m.supply,m.phone);
  const carrier=new T.Group();
  carrier.add(m.pi);
  boards.add(m.inky,carrier,m.plug,m.lead,m.card,m.booster,...fasteners);
  m.inky.add(m.display,m.inserts,m.supported,m.connector,cover);
  cover.position.set(87.1,-3.82,60);
  cover.rotation.z=PI;
  m.inserts.position.set(55.1,0,26.4);
  m.supported.position.copy(m.inserts.position);
  m.sheet.add(outer,inner,m.glint);
  outer.position.y=1.17;
  inner.position.y=-.07;
  inner.rotation.z=PI;
  m.pi.add(m.header);
  m.back.add(hinge);
  hinge.add(m.lip,m.leg);
  hinge.position.set(112,4.8,39);
  hinge.rotation.y = -PI/4;
  m.inky.position.set(-87.1,0,-61.6);
  // Rotate the Pi about its centre, keeping the pin strip attached.
  m.pi.position.set(-32.5,0,-15);
  m.header.position.set(32.5,0,3.5);
  m.frame.position.set(-100,0,-75);
  const rigs=[];
  model.traverse(obj=>{ if (obj.isGroup || obj===m.picture) rigs.push(obj); });
  const headerIndex=rigs.indexOf(m.header);
  const headerLift=8.7, tipTravel=6.3;
  const links = new Map([
    [m.pi,['pins','Pi Zero 2 W']], [m.header,['pins','40-pin hammer header']],
    [m.inky,['join','Inky Impression']], [m.display,['stripes','E Ink panel']],
    [m.card,['card','microSD card']], [m.adapter,['setup','SD adapter']],
    [m.laptop,['setup','Laptop SD slot']],
    [m.plug,['connect','Micro USB lead']], [m.supply,['connect','Power supply']],
    [m.phone,['upload','Send a photo']], [m.foam,['stand-check','Foam insert']],
    [m.mount,['layers','White picture mount']], [m.sheet,['films','Clear plastic front']],
    [m.lead,['route','Straight micro USB lead']], [m.back,['stand-check','Back board and stand']], [m.frame,['start','RÖDALM frame']],
    [m.screw,['secure','Screw']], [m.otherScrew,['secure','Screw']],
    [m.booster,['booster','Spare female connector']]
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
  label(m.mount,79,55,1,'2');
  label(m.inky,2,119,0,'3');
  label(m.pi,64,25,1,'4');
  label(m.foam,168,119,1,'5');
  label(m.back,5,94,3,'6');

  function arrange(state) {
    for (const obj of rigs) obj.visible=true;
    const {pose,local:t=0,aligned=0,inserted=false}=state;
    const stack = ['intro','box','fit','frame','finished','stuck'].includes(pose);
    const seated=inserted ? 1 : ramp(state.seating ?? 0,0,1);
    const cutting=pose==='cutout', glazing=pose==='films', inspecting=pose==='screen-film';
    const exploded = pose==='box', planning = pose==='pieces', fitting = pose==='fit';
    const separating=pose==='separate';
    const enter=separating ? ramp(t,0,.4) : 0, leave=separating ? ramp(t,.6,1) : 0;
    const closing = pose==='frame', standalone = pose==='pins';
    const detail = ['join','secure','connect','signin','loose','aligned','power'].includes(pose);
    const hardware = pose==='secure';
    // Centre of the middle socket after the Pi turns over on the header.
    const usbX=-32+32.5-41.4, usbY=8.2-(.21+2.8/2);
    const setup=pose==='setup', cardOnly=pose==='card' || setup, phone=pose==='phone';
    const laptop=pose==='copies' ? 1 : pose==='photo' ? ramp(t,0,1) : 0;
    const reference = ['hammer','booster','bare','rear','panel','supply'].includes(pose);
    // Hide the whole assembly during frame prep. Otherwise its children fade
    // in as their parent fades out between the final peel and the empty frame.
    boards.visible = !planning && !cutting && !glazing;
    const showPi = boards.visible && !cardOnly && (!reference || pose==='bare' || pose==='hammer');
    const finished = ['intro','finished','stuck'].includes(pose);
    let height=10.2, backY=24, foamY=21.9, mountY=5.25, sheetY=4.1, piGap=0;
    let yaw=-24, pitch=46, front=false, region=null;
    // The live camera moves slightly through steps that share a model.
    if (exploded) {
      mountY=50; height=98; piGap=51; foamY=205; backY=254;
      yaw=-29; pitch=24;
    } else if (finished || closing) {
      if (closing) {
        sheetY+=59*(1-ramp(t,.01,.125));
        mountY+=38*(1-ramp(t,.14,.28));
        height+=78*(1-ramp(t,.28,.43));
        foamY+=66*(1-ramp(t,.44,.57));
        backY+=72*(1-ramp(t,.59,.71));
        const top=ramp(t,.59,.76), refit=ramp(t,.82,.92);
        yaw=-26+26*top-23*refit;
        pitch=33+41*top-35*refit;
        region=[0,0,277,217,42-27*top+29*refit];
      } else {
        front=true; yaw=7; pitch=66;
      }
    } else if (fitting) {
      mountY+=32*(1-ramp(t,.04,.32));
      height+=76*(1-ramp(t,.32,.64));
      pitch=32; yaw=-26;
    } else if (separating) {
      // Both pieces lie face up beside one another. Hold the wide view
      // briefly so the stand is unmistakably part of the frame back.
      backY=0;
      yaw=-14+2*leave; pitch=66+7*leave;
      region=[0,0,222+236*enter-199*leave,174+58*enter-27*leave,4*(1-enter)];
    } else if (planning) {
      backY=0;
      yaw=-12-18*ramp(t,0,.3); pitch=73-33*ramp(t,0,.3);
      const close=ramp(t,.18,.41)*(1-ramp(t,.71,.98));
      region=[21*close,-24*close,259-137*close,205-108*close,42*ramp(t,0,.3)-32*close];
    } else if (cutting) {
      const settle=ramp(t,.28,.86);
      backY=66*(1-settle)+2.1;
      foamY=0;
      yaw=-8*(1-settle); pitch=61+23*settle;
    } else if (glazing) {
      sheetY=0;
      yaw=-27; pitch=54;
      const flip=Math.sin(PI*ramp(t,.41,.59));
      const phase=(t < .5 ? t-.04 : t-.6)/.36;
      const lift=ramp(phase,.48,.82)*(1-ramp(phase,.85,1.16));
      region=[-44*lift,0,253+85*lift,204+36*flip+35*lift,17*(1-flip)+18*lift];
    } else if (inspecting) {
      // Pause at the tab, then follow the curl while keeping the panel flat.
      const close=ramp(t,0,.19)*(1-ramp(t,.27,.49));
      const lift=ramp(t,.41,.68)*(1-ramp(t,.78,.98));
      front=true; yaw=14-14*close+11*lift; pitch=66+16*close-15*lift;
      region=[-60*close+49*lift,38*close,222-128*close+114*lift,174-105*close+64*lift,-4-36*lift];
    } else if (pose==='photo' || pose==='copies') {
      front=true;
      yaw=-12+21*laptop;
      pitch=69-13*laptop;
      // Frame the Inky and the near corner of the keyboard, not the whole lid.
      region=[-56*laptop,6*laptop,229+99*laptop,180+35*laptop,4];
    } else if (pose==='shutdown') {
      front=true; yaw=-8; pitch=76;
    } else if (standalone) {
      const close=ramp(state.close || 0,0,1);
      yaw=-23-6*close; pitch=37-12*close;
    } else if (detail) {
      // A cropped oblique view keeps both ends of the socket on screen.
      const seat=ramp(aligned,0,.78);
      piGap=pose==='join' ? 16*(1-seat) : 0;
      region=[-32,-21,94,68,13];
      if(pose==='join') {
        const check=ramp(aligned,.48,1);
        yaw=157+16*check; pitch=25+36*check;
        region=[-32,-28+6*check,93+2*check,60+6*check,13-6*seat];
      }
      if(hardware) {
        const overhead=ramp(t,.12,.36);
        yaw=166; pitch=11+overhead*38;
        region=[-32,-29,85,49,8+3*overhead];
        if (state.inspectGap) {
          yaw=163; pitch=8;
          region=[-4,-35.2,21,11,7.1];
        }
      }
      if(pose==='connect' || pose==='signin') {
        // Look into the right edge until the card is seated. Centre the
        // middle USB socket before the lead comes into view.
        const slot=pose==='connect' ? 1-ramp(t,.31,.47) : 0;
        yaw=26*slot;
        pitch=pose==='signin' ? 67 : 53-19*slot;
        region=pose==='signin' ? [usbX,-10,119,96,6] :
          [usbX*(1-slot),-14-11*slot,107-56*slot,76-40*slot,6+2*slot];
      }
      if(['loose','aligned','power'].includes(pose)) {
        yaw=0; pitch=89.99;
        region=pose==='power' ? [-23,-21,114,68,0] : [-32,-12.1,88,74,0];
      }
    } else if (reference) {
      front=pose==='panel';
      pitch=pose==='hammer' || pose==='booster' ? 24 : 89.99;
      if(pose==='booster') front=true;
      yaw=pitch===24 ? -32 : 0;
      if(pose==='supply') { yaw=-34; pitch=32; }
    } else if (setup) {
      // Follow the card from the reader mouth to the laptop, then back to
      // the slot for ejection. Keep the same card in view for the handoff.
      const wide=ramp(t,.33,.5)*(1-ramp(t,.57,.72));
      const slot=ramp(t,.16,.33)*(1-ramp(t,.72,.87));
      yaw=31-15*wide;
      pitch=35-14*wide;
      region=[-19-22*slot-161*wide,-25.7-4*wide,103-20*slot+347*wide,65-12*slot+289*wide,8.13+95*wide];
    } else if (cardOnly) {
      yaw=-19; pitch=58;
    } else {
      front=true; yaw=phone ? 16 : -16; pitch=67;
      if (state.live) {
        if (state.chapter==='upload') { yaw=-6; pitch=77; }
        if (pose==='stripes') { yaw=-5; pitch=79; }
      }
    }
    // The picture sits 3.1 mm above the PCB centre. Centre the artwork
    // in the mount and keep the matched foam and back on the frame axis.
    boards.position.set(0,stack ? height : 0,stack ? 2.6 : 0);
    boards.rotation.z=separating ? PI : 0;
    m.inky.visible=boards.visible && !standalone && !cardOnly &&
      (!reference || ['rear','panel'].includes(pose));
    // The gap close-up is a separate warning illustration. The scrolling
    // example always shows both fixed brass inserts supporting the Pi.
    m.inserts.visible=!!state.inspectGap;
    m.supported.visible=!state.inspectGap;
    const sampleImage = phone || ['box','join','secure','panel','library','photo','copies','connect','signin','power','aligned','loose'].includes(pose);
    const image = pose==='stripes' ? m.art.stripes : sampleImage ? m.art.ship : m.art.baby;
    const transfer = state.chapter==='upload' ? ramp(t,0,1) : 0;
    const artwork = inks.map(map => (map===image ? 1-transfer : 0) + (map===m.art.baby ? transfer : 0));
    m.picture.rotation.set(-PI/2,PI,0);
    m.pi.visible=showPi;
    carrier.rotation.set(0,0,standalone || reference ? 0 : PI);
    carrier.position.set(standalone || reference ? 0 : -32,
      standalone || reference ? 0 : 8.2+piGap,
      standalone || reference ? 0 : -23.7+(pose==='loose' ? 14 : 0));
    m.header.visible=!['bare','loose'].includes(pose);
    // Fit the camera to the raised header for the entire drop so the Pi
    // stays still. Apply the actual travel after measuring the bounds.
    m.header.position.y=standalone && (state.live || !inserted) ? headerLift : 0;
    // Keep the detached header available as a standalone identification view.
    for(const child of m.pi.children) if(child!==m.header) child.visible=pose!=='hammer';
    // Start both screws before the final turns. Preserve unwrapped angles in
    // the animation state, as quaternion interpolation loses complete turns.
    const turns=[], alpha=new Map();
    m.booster.visible=pose==='booster';
    m.booster.position.set(-32,6.4,-35.2);
    const assembled=showPi && !standalone && !exploded && !reference &&
      !['join','loose','aligned'].includes(pose) && !state.inspectGap;
    const progress=hardware ? t : 1;
    fasteners.forEach((part,i)=>{
      const start=.28+.24*i;
      const drop=ramp(progress,start,start+.10);
      const thread=ramp(progress,start+.10,start+.23);
      const finish=ramp(progress,.76+.1*i,.86+.1*i);
      const inserted=.65*thread+.35*finish;
      part.position.set(-61+i*58,9.8+7*(1-drop)+3.4*(1-inserted),-35.2);
      // Use the same screw bounds for camera fitting after any chapter jump.
      // draw() applies the actual spin once the camera has been set.
      part.rotation.set(0,0,0);
      part.visible=assembled;
      if (hardware) alpha.set(part,ramp(progress,start-.07,start));
      turns.push(-PI*2*inserted*2.35);
    });

    m.frame.visible=m.mount.visible=stack;
    m.mount.position.set(0,mountY,0);
    m.sheet.visible=stack || glazing;
    m.glint.visible=glazing || closing;
    if (closing) alpha.set(m.glint,1-ramp(t,.06,.14));
    // Only turn the loose front between peels. Every stack pose uses the
    // same face and thickness offset so the sheet stays seated during teardown.
    const flip=glazing ? ramp(t,.41,.59) : Number(stack);
    m.sheet.position.set(0,sheetY+1.1*flip,0);
    m.sheet.rotation.set(0,0,PI*flip);
    const peels=[glazing ? ramp(t,.04,.4) : 0,glazing ? ramp(t,.6,.96) : 0,
      inspecting ? ramp(t,.23,.96) : 0];
    m.films.forEach((film,i)=>{
      film.visible=film===cover ? m.inky.visible && !stack && !separating : glazing;
      if (!film.visible) return;
      film.peel(peels[i]);
      alpha.set(film,1-ramp(peels[i],.66,.98));
    });
    m.back.visible=exploded || separating || planning || cutting || closing || finished;
    m.foam.visible=exploded || cutting || closing || finished;
    const spread=cutting ? 1-ramp(t,.28,.86) : 0;
    m.back.position.set(-90-97*spread,backY,-65);
    m.foam.position.set(-90+97*spread,foamY,-65);
    // Keep the detached leg clear of the hinge as the back fades into step 18.
    m.leg.visible=m.back.visible && !cutting;
    // The small lip opens once on this modified hinge. The plate stays fixed.
    m.lip.rotation.set(separating ? 0 : planning ? -.22*ramp(t,.33,.46) : -.22,0,0);
    const slide=planning ? ramp(t,.46,.88) : closing ? 1-ramp(t,.84,.92) : 0;
    m.leg.position.set(46*slide,0,0);
    const open=planning ? 1.36*ramp(t,.03,.4) :
      closing ? 1.36-.91*ramp(t,.92,1) : finished ? .45 : 0;
    m.leg.rotation.set(-open,0,0);
    if (closing) {
      alpha.set(m.mount,ramp(t,.11,.14));
      alpha.set(boards,ramp(t,.23,.28));
      alpha.set(m.foam,ramp(t,.4,.44));
      alpha.set(m.back,ramp(t,.55,.59));
      alpha.set(m.leg,ramp(t,.8,.84));
      alpha.set(m.lead,ramp(t,.7,.73));
    }
    m.card.visible=cardOnly || (assembled && !hardware);
    m.adapter.visible=cardOnly;
    m.laptop.visible=setup || laptop>0;
    m.laptop.rotation.set(0,0,laptop ? PI : 0);
    if (laptop) m.laptop.position.set(-426,9,52);
    m.adapter.rotation.set(0,setup ? PI/2 : 0,0);
    if (setup) {
      const loaded=ramp(t,.01,.16)*(1-ramp(t,.87,1));
      const docked=ramp(t,.17,.33)*(1-ramp(t,.72,.86));
      // Gold contacts lead into both slots. First load the adapter, then
      // move the two pieces as one until the adapter has cleared the laptop.
      m.laptop.position.set(-47.5,8.13,-25.7);
      m.adapter.position.copy(m.laptop.position);
      m.adapter.position.x+=31-35*docked;
      m.card.position.copy(m.adapter.position);
      m.card.position.x+=31-21.65*loaded;
      m.card.rotation.set(0,PI/2,0);
    } else if (cardOnly) {
      m.adapter.position.set(-9,0,0);
      m.card.position.set(14,0,4);
      m.card.rotation.set(0,-.17,0);
    } else {
      const gap=pose==='connect' ? 17*(1-ramp(t,.05,.34)) : pose==='power' ? 17 : 0;
      m.card.position.set(-2.5+gap,8.13,-25.7);
      m.card.rotation.set(0,PI/2,PI);
    }
    m.plug.visible=['connect','signin','power'].includes(pose);
    if (pose==='connect') alpha.set(m.plug,ramp(t,.46,.51));
    const distance=pose==='power' ? 7 : pose==='connect' ? 11*(1-ramp(t,.52,.72)) : 0;
    m.plug.position.set(usbX,usbY,-7+distance);
    m.lead.visible=fitting || closing;
    m.lead.position.set(usbX,usbY,-7+(closing ? 8*(1-ramp(t,.73,.81)) : 0));
    m.supply.visible=pose==='supply';
    m.phone.visible=phone;
    m.phone.rotation.set(0,0,PI);
    m.phone.position.set(-132,-13,12);
    return {yaw,pitch,front,region,alpha,peels,turns,seated,artwork,laptop,enter,leave};
  }


  // Sample an endpoint without drawing it. Fit the camera here, before fading
  // parts, so a newly visible piece cannot abruptly change the magnification.
  function sample(state,orbit,w,h,still) {
    const {yaw,pitch,front,region,alpha,peels,turns,seated,artwork,laptop,enter,leave}=arrange(state);
    for (const [obj,opacity] of alpha) if (opacity===0) obj.visible=false;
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
    if (laptop) m.laptop.position.x-=(1-laptop)*w*units*.6;
    if (state.pose==='separate') {
      const right=new T.Vector3(Math.cos(a),0,-Math.sin(a));
      const outside=w*units/2+120;
      boards.position.addScaledVector(right,-112*enter-(outside-112)*leave);
      m.back.position.addScaledVector(right,outside*(1-enter)+112*(enter-leave));
      world.min.y*=1-leave;
    }
    if (state.pose==='pins') {
      m.header.position.y=headerLift*(1-seated);
      const close=ramp(state.close || 0,0,1);
      focus.lerp(new T.Vector3(-16.2,9.3-tipTravel*seated,-11.5),close);
      units+=(Math.max(33/w,27/h)-units)*close;
    }
    const frame = {
      prep:state.pose==='screen-film' ? state.local-1 : state.pose==='separate' ? state.local :
        state.pose==='pieces' ? 1+state.local : null,
      room:0,distance:800,shift:new T.Vector2(),
      focus, rotation:camera.quaternion.clone(), length:units/(orbit.zoom || 1),
      side, floor:world.min.y-1.35, ceiling:world.max.y+1.35,
      shadow:front || state.pose==='box' ? .042 : state.pose==='separate' ? .042+.073*enter : .115,
      extent:Math.max(span.x,span.y)*.83+8,
      badges:state.pose==='box' ? 1 : 0,
      pins:state.pose==='pins' ? 1 : 0, join:state.pose==='join' ? 1 : 0,
      cropped:region ? 1 : Number(state.close || 0),
      turns,peels,
      artwork,
      parts:rigs.map(obj=>({
        position:obj.position.clone(), rotation:obj.quaternion.clone(), alpha:obj.visible ? alpha.get(obj) ?? 1 : 0
      }))
    };
    if (!['intro','finished','stuck'].includes(state.pose)) return frame;
    const opening=state.pose==='intro';
    // Both visits to the room use the full viewport to choose the viewpoint.
    // Only the closing shot is cropped to the guide panel.
    const [vw,vh]=still ? state.viewport || [w,h] : [window.innerWidth,window.innerHeight];
    const shot=room.shot(vw,vh,orbit,opening ? null : {width:w,height:h});
    const placed={...frame,...shot,room:1,side:-1,shadow:0,extent:510};
    if (opening) return between(placed,frame,ramp(state.travel || 0,0,1));
    return state.arrival == null ? placed : between(frame,placed,ramp(state.arrival,.5,1));
  }

  // Interpolate both the moving assemblies and the camera in 3D. A quaternion
  // keeps the same horizon through a front/back turn, even at the top of the arc.
  function between(a,b,t) {
    const mix=(x,y)=>x+(y-x)*t;
    return {
      prep:a.prep!=null && b.prep!=null ? mix(a.prep,b.prep) : b.prep,
      room:mix(a.room,b.room),distance:mix(a.distance,b.distance),
      shift:a.shift.clone().lerp(b.shift,t),
      focus:a.focus.clone().lerp(b.focus,t),
      rotation:a.rotation.clone().slerp(b.rotation,t),
      length:mix(a.length,b.length), side:mix(a.side,b.side),
      floor:mix(a.floor,b.floor), ceiling:mix(a.ceiling,b.ceiling),
      shadow:mix(a.shadow,b.shadow), extent:mix(a.extent,b.extent),
      badges:mix(a.badges,b.badges), pins:mix(a.pins,b.pins), join:mix(a.join,b.join),
      cropped:mix(a.cropped,b.cropped),
      turns:a.turns.map((v,i)=>mix(v,b.turns[i])),
      peels:a.peels.map((v,i)=>mix(v,b.peels[i])),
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
    // Suggest a single gentle paper refresh, without the hardware's flashes.
    const wash=4*weights[inks.indexOf(m.art.ship)]*weights[inks.indexOf(m.art.baby)];
    if (wash>0) {
      paper.globalCompositeOperation='source-over';
      paper.globalAlpha=.88*wash;
      paper.fillStyle='#eeeae2';
      paper.fillRect(0,0,800,480);
    }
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

    fasteners.forEach((part,i)=>part.rotation.set(0,frame.turns[i],0));
    m.films.forEach((film,i)=>{ if (film.visible) film.peel(frame.peels[i]); });

    // Let the long edge clear the socket while the Pi turns over. Follow
    // that lift with the camera so the board stays centred in the close-up.
    const swing=Math.abs(Math.sin(carrier.rotation.z));
    const lift=Math.max(0,42*swing-carrier.position.y);
    carrier.position.y+=lift;
    // Change the projection continuously as the room recedes. At the focal
    // plane the frame occupies exactly the same pixels in either camera.
    const perspective=ramp(frame.room,.01,1);
    const environment=ramp(frame.room,.66,.98);
    room.setAmount(environment);
    const lens=perspective>0 ? room.camera : camera;
    const distance=perspective>0 ? frame.distance/Math.max(.05,perspective) : 800;
    if (perspective>0) {
      lens.fov=2*Math.atan(h*length/(2*distance))/deg;
      // As the camera backs away, move its near plane with it. Otherwise
      // the photo and its backing can flicker through one another mid-turn.
      lens.near=Math.max(distance*.01,distance-frame.distance);
      lens.far=distance+3600;
      lens.setViewOffset(w,h,frame.shift.x/length,-frame.shift.y/length,w,h);
    } else {
      camera.left=-w*length/2; camera.right=-camera.left;
      camera.top=h*length/2; camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
    }
    lens.quaternion.copy(rotation);
    lens.position.set(0,0,distance).applyQuaternion(rotation).add(focus);
    lens.position.y+=lift;
    lens.updateMatrixWorld();
    // Fade the receiving plane as we turn through the edge of the assembly.
    plane.position.y=side>0 ? frame.floor : frame.ceiling;
    sun.shadow.intensity=shadowStrength*(1-environment*.38);
    plane.visible=!room.root.visible;
    plane.material.opacity=frame.shadow*side*side;
    plane.rotation.x=side>0 ? -PI/2 : PI/2;
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:10,far:1500});
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(-172*side,440*side,-182).lerp(room.light,environment).add(focus);
    sun.target.position.copy(focus);
    fill.position.set(180*side,90*side,210);
    // Thin contacts behind the picture can bleed through on multisampled
    // canvases. Cull them only when the solid panel completely hides them.
    if (opacity.get(m.inky)===1 && lens.position.y < focus.y-.6*distance) {
      m.connector.visible=false;
      if (carrier.position.y<9) m.header.visible=false;
    }
    renderer.render(scene,lens);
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
    if (state.pose==='screen-film' && state.next?.pose==='pieces') {
      state={pose:'separate',local:state.blend};
    }
    goal=sample(state,orbit,w,h,false);
    if (state.next) {
      // Finish the turn to the front before setting the frame down. An
      // orbit straight from the electronics to the room crosses the curtain.
      const returning=state.pose==='frame' && state.next.pose==='finished';
      const next=sample(returning ? {...state.next,arrival:state.blend} : state.next,{},w,h,false);
      if (state.pose==='setup' && state.next.pose==='connect') {
        // Clear the reader before the Pi appears. The microSD turns about
        // its own long axis at the same point, ready to slide into the Pi.
        const clear=1-ramp(state.blend,0,.46);
        for (const part of [m.laptop,m.adapter]) goal.parts[rigs.indexOf(part)].alpha=clear;
        goal=between(goal,next,ramp(state.blend,.26,1));
      } else if (state.pose==='copies' && state.next.pose==='phone') {
        // Clear the laptop before the phone takes its place beside the display.
        const away=ramp(state.blend,0,.54), arrive=ramp(state.blend,.46,1);
        goal=between(goal,next,ramp(state.blend,0,1));
        const computer=goal.parts[rigs.indexOf(m.laptop)], handset=goal.parts[rigs.indexOf(m.phone)];
        computer.position.x-=w*goal.length*.6*away;
        computer.alpha=1-ramp(away,.75,1);
        handset.position.x-=w*goal.length*.5*(1-arrive);
        handset.alpha=ramp(arrive,0,.25);
      } else goal=between(goal,next,ramp(state.blend,0,returning ? .5 : 1));
    }
    // Resizing or direct manipulation should never make the model chase the pointer.
    if (!shown || instant || w!==width || h!==height) {
      lead=shown=goal;
    }
    changed=time;
    width=w;
    height=h;
  }

  // A fast wheel movement or a chapter link can skip the seated pose.
  // Ease through that corner of the path, in either direction, so a loose
  // header cannot turn over with the Pi. Keep the two camera views in sync.
  function follow(a,b,t) {
    // Fast scrolling can skip the side-by-side view. Follow its path even
    // during easing so the two objects never crossfade into a single board.
    if (a.prep!=null && b.prep!=null && Math.min(a.prep,b.prep)<1 && Math.max(a.prep,b.prep)>0) {
      const at=a.prep+(b.prep-a.prep)*t;
      const state=at<=0 ? {pose:'screen-film',local:at+1} :
        at>=1 ? {pose:'pieces',local:at-1} : {pose:'separate',local:at};
      return sample(state,{},width,height,false);
    }
    if (b.pins===1 && a.join>0) {
      [a,b]=[b,a];
      t=1-t;
    }
    if (a.pins!==1 || b.join===0) return between(a,b,t);
    const header=a.parts[headerIndex];
    const gap=header.position.y/headerLift;
    if (gap<=0) return between(a,b,t);
    const stop=gap/(gap+b.join);
    const fitted={...a,parts:a.parts.slice(),focus:a.focus.clone()};
    const position=header.position.clone();
    position.y=0;
    fitted.parts[headerIndex]={...header,position};
    fitted.focus.y-=tipTravel*gap*a.cropped;
    return t<stop ? between(a,fitted,t/stop) : between(fitted,b,(t-stop)/(1-stop));
  }

  // Two exponential smoothing stages give the camera a soft start and stop.
  // Retarget the live pose on each scroll instead of queuing chapter animations.
  function advance(time) {
    if (!goal) return false;
    if (shown!==goal) {
      const dt=lastTime==null ? 16 : Math.min(125,time-lastTime);
      const k=1-Math.exp(-dt/78);
      if (lastTime!=null) slowFrames=Math.max(0,Math.min(6,slowFrames+(dt>38 ? 1 : -1)));
      lead=follow(lead,goal,k);
      shown=follow(shown,lead,k);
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
    if (obj===m.laptop && !m.adapter.visible) return ['copies','Laptop photos'];
    return links.get(obj);
  }
  return {render,pick,target,advance};
};
