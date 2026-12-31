(function () {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hostInput = document.getElementById("host");
  var userInput = document.getElementById("user");
  var nameHint = document.getElementById("name-hint");
  var HOST = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  var USER = /^[a-z_][a-z0-9_-]{0,31}$/;
  var lastHost = "pictureframe";
  var lastUser = "frame";

  function loadNames() {
    try {
      var host = localStorage.getItem("cutiepi-host");
      var user = localStorage.getItem("cutiepi-user");
      if (host && HOST.test(host)) hostInput.value = host;
      if (user && USER.test(user)) userInput.value = user;
    } catch (err) { /* private browsing can block storage */ }
  }

  function applyNames() {
    var hostOk = HOST.test(hostInput.value);
    var userOk = USER.test(userInput.value);
    if (hostOk) lastHost = hostInput.value;
    if (userOk) lastUser = userInput.value;
    var host = lastHost;
    var user = lastUser;
    document.querySelectorAll(".host").forEach(function (el) { el.textContent = host; });
    document.querySelectorAll(".who").forEach(function (el) { el.textContent = user; });
    document.querySelectorAll(".home").forEach(function (el) { el.textContent = "/home/" + user; });
    hostInput.classList.toggle("bad", !hostOk);
    userInput.classList.toggle("bad", !userOk);
    hostInput.setAttribute("aria-invalid", String(!hostOk));
    userInput.setAttribute("aria-invalid", String(!userOk));
    if (!hostOk || !userOk) {
      nameHint.textContent = "Use lower-case names with no spaces. Start with a letter and finish with a letter or number. Commands keep the last valid names.";
    } else {
      nameHint.textContent = "These boxes update the commands in this guide. Enter the same names in Imager.";
    }
    try {
      if (hostOk) localStorage.setItem("cutiepi-host", host);
      if (userOk) localStorage.setItem("cutiepi-user", user);
    } catch (err) { /* ignore */ }
  }

  if (hostInput && userInput) {
    loadNames();
    applyNames();
    hostInput.addEventListener("input", applyNames);
    userInput.addEventListener("input", applyNames);
    document.getElementById("names").addEventListener("submit", function (event) {
      event.preventDefault();
    });
  }

  document.querySelectorAll(".copy").forEach(function (button) {
    var reset;
    function report(message, copied) {
      window.clearTimeout(reset);
      button.setAttribute("aria-label", message);
      button.classList.toggle("done", copied);
      reset = window.setTimeout(function () {
        button.classList.remove("done");
        button.setAttribute("aria-label", "Copy");
      }, 2500);
    }
    button.setAttribute("aria-live", "polite");
    button.addEventListener("click", function () {
      var code = button.closest(".snippet").querySelector("code");
      var text = code.textContent.replace(/\u00a0/g, " ").replace(/\n$/, "");
      var done = function () { report("Copied", true); };

      var fallback = function () {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.left = "-999px";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        area.remove();
        if (!ok) throw new Error("copy failed");
      };
      var attempt = (navigator.clipboard && window.isSecureContext)
        ? navigator.clipboard.writeText(text).catch(fallback)
        : Promise.resolve().then(fallback);
      attempt.then(done).catch(function () {
        var range = document.createRange();
        range.selectNodeContents(code);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        report("Selected · copy manually", false);
      });
    });
  });

  var scene = document.getElementById("scene");
  var captionEl = document.getElementById("stage-caption");
  var sheetNo = document.getElementById("sheet-no");
  var sheetName = document.getElementById("sheet-name");
  var nowReading = document.getElementById("now-reading");
  var bar = document.querySelector(".progress span");
  var steps = Array.prototype.slice.call(document.querySelectorAll("main [data-pose]"));
  var links = document.querySelectorAll(".rail a");
  // Each assembly has its own timeline, anchored to its instructions.
  const sequences = new Map();
  for (const step of steps) {
    const beats = Array.from(step.querySelectorAll(":scope > .beat"));
    if (beats.length) sequences.set(step,beats);
  }
  let activeBeat = null;
  const root = document.documentElement;
  const welcome = document.querySelector(".welcome");
  const startLink = welcome.querySelector(".start-link");
  const roomView = pose => ["intro","finished","stuck"].includes(pose);
  const runPhoto = document.getElementById("run-photo");
  const updatePhoto = document.getElementById("update-photo");
  const ownFrame = document.getElementById("cutout");

  var contents = document.querySelector(".contents");
  var main = document.querySelector("main");

  // Open the linked fix even on a direct visit or a repeat click on the same hash.
  function reveal(hash) {
    var target = document.getElementById(hash.slice(1));
    if (target && target.matches("main details")) target.open = true;
  }
  startLink.addEventListener("click",function(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    if (location.hash !== "#start") history.pushState(null,"","#start");
    const kit = document.getElementById("start");
    kit.focus({preventScroll:true});
    if (motion.matches || !view) {
      kit.scrollIntoView({behavior:"instant"});
      return;
    }
    // Allow time to see the frame lift, turn and separate. Only the start
    // link runs this transition. Manual scrolling always takes precedence.
    const from=window.scrollY;
    const distance=kit.getBoundingClientRect().top-parseFloat(getComputedStyle(main).paddingTop);
    const stop=new AbortController();
    for (const name of ["pointerdown","wheel","touchstart","keydown","resize","popstate","hashchange"]) {
      window.addEventListener(name,()=>stop.abort(),{signal:stop.signal,passive:true});
    }
    let began;
    function enter(time) {
      if (stop.signal.aborted) return;
      began ??= time;
      const t=motion.matches ? 1 : clamp((time-began)/1800);
      window.scrollTo(0,from+distance*t*t*(3-2*t));
      if (t<1) requestAnimationFrame(enter);
      else stop.abort();
    }
    requestAnimationFrame(enter);
  });
  reveal(location.hash);
  window.addEventListener("hashchange", function () { reveal(location.hash); });
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (link) reveal(link.hash);
    if (link || !contents.contains(event.target)) contents.open = false;
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && contents.open) {
      contents.open = false;
      contents.querySelector("summary").focus();
    }
  });
  document.addEventListener("focusin", function (event) {
    if (!contents.contains(event.target)) contents.open = false;
  });
  contents.addEventListener("toggle", function () {
    var active = contents.querySelector('[aria-current="step"]');
    if (contents.open && active) {
      var menu = active.parentNode;
      var top = active.offsetTop - 6;
      var bottom = active.offsetTop + active.offsetHeight + 6;
      if (top < menu.scrollTop) menu.scrollTop = Math.max(0, top);
      else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
    }
  });

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function mix(a, b, t) { return a + (b - a) * t; }

  // The drawing and the header cover part of the viewport on narrow screens.
  // Use the same reading area as the native fragment links, including after resize.
  function compute() {
    var top = parseFloat(getComputedStyle(main).paddingTop);
    var height = Math.max(1, window.innerHeight - top);
    var focus = top + Math.min(80, height * 0.15);
    var i = 0;
    while (i + 1 < steps.length && steps[i + 1].getBoundingClientRect().top <= focus) i++;
    var step = steps[i];
    // A numbered step can have consecutive scenes with their own scroll spans.
    const startY = step.getBoundingClientRect().top;
    const endY = (steps[i+1]?.getBoundingClientRect().top ?? step.getBoundingClientRect().bottom);
    const rect = {top:startY, bottom:endY, height:endY-startY};
    let turnSpace = Infinity;
    var name = step.dataset.pose;
    var local = clamp((focus - rect.top) / Math.max(1, rect.height));
    const beats = sequences.get(step);
    if (beats) {
      // The first operation starts when the text reaches the reading area.
      const line = name === "frame" ? focus + 60 : top + Math.min(270, height * .35);
      local = 0;
      beats.forEach(function (beat, index) {
        var y = beat.getBoundingClientRect().top;
        if (y > line) return;
        var following = beats[index + 1];
        var to = following ? following.getBoundingClientRect().top : beat.getBoundingClientRect().bottom;
        local = mix(Number(beat.dataset.at), following ? Number(following.dataset.at) : 1,
          clamp((line - y) / Math.max(1, to - y)));
      });
    }
    if (name === "frame") {
      // Let the stand finish opening before the camera returns to the room.
      turnSpace = Math.max(1,rect.bottom-beats.at(-1).getBoundingClientRect().bottom+40);
    }
    if (name === "photo") {
      // Bring the laptop back as the save and run instructions reach the reader.
      const line = top + Math.min(310,height*.49);
      const save = runPhoto.getBoundingClientRect().top;
      local = clamp((line-save)/Math.max(1,line-focus));
      if (!view || motion.matches) local = Math.round(local);
    }
    if (name === "phone") {
      // Keep the sample on the Inky until the reader reaches Update Now.
      const line = top + Math.min(300, height * .43);
      local = 0;
      if (step.id === "upload") {
        const updateY = updatePhoto.getBoundingClientRect().top;
        const available = rect.bottom-updateY+line-focus;
        const duration = Math.min(150,available*.45);
        local = clamp((line-updateY)/duration);
        turnSpace = Math.max(1,available-duration-40);
      }
      if (!view || motion.matches) local = Math.round(local);
    }
    if (name === "pieces") {
      // Opening the optional instructions must not rewind the stand.
      const end = rect.top + (ownFrame.getBoundingClientRect().top-rect.top)*.8;
      local = clamp((focus-rect.top-55)/Math.max(1,end-rect.top-55));
    }
    if (name === "films") local = clamp((local-.1)/.6);
    if (name === "screen-film") local = clamp((local-.08)/.52);
    const state = { step, local, pose:name, chapter:step.id };
    if (name === "intro") {
      const distance = Math.max(1,window.scrollY+rect.bottom-focus);
      state.entry = clamp(window.scrollY/distance);
      if (!view || motion.matches) {
        if (state.entry >= .38) return {step:steps[i+1],pose:steps[i+1].dataset.pose,chapter:steps[i+1].id,local:0};
        state.entry = 0;
      }
      state.travel = clamp(state.entry/.66);
    }
    // Lower the header along the two rows while reading the fitting steps.
    // Leave a little space to see the seated strip before the Pi turns over.
    if (name === "pins") {
      const lineUp = pinStart.getBoundingClientRect().top;
      const seated = pinEnd.getBoundingClientRect().top;
      const progress = clamp((focus-lineUp)/Math.max(1,seated-lineUp));
      const tips = pinFit.getBoundingClientRect().top;
      const toTips = clamp((focus-tips+120)/120);
      const fromTips = clamp((lineUp-focus-25)/110);
      state.close = motion.matches ? 0 : Math.min(toTips,fromTips);
      state.seating = view && !motion.matches ? progress : Number(progress>=1);
      turnSpace = (rect.bottom-seated)*.76;
    }
    if (name === "join") {
      const start = joinBoard.getBoundingClientRect().top;
      const end = boardSeated.getBoundingClientRect().top;
      const line = top + Math.min(220,height*.35);
      const aligned = clamp((line-start)/Math.max(1,end-start));
      state.aligned = view && !motion.matches ? aligned : Math.round(aligned);
      turnSpace = Math.max(1,rect.bottom-end+line-focus-12);
    }
    if (name === "setup") {
      // Keep the adapter in its slot throughout the login and writing steps.
      // Complete both removals before the handoff to the Pi starts.
      turnSpace = Math.min(190,height*.32);
      const storage=storageChoice.getBoundingClientRect().top;
      const write=writeCard.getBoundingClientRect().top;
      const eject=ejectCard.getBoundingClientRect().top;
      const line=top+Math.min(260,height*.38);
      const load=clamp((focus-rect.top-95)/Math.max(1,storage-rect.top));
      const zoom=clamp((line-write)/Math.max(1,eject-write));
      const release=clamp((line-eject)/Math.max(1,rect.bottom-eject+line-focus-turnSpace-16));
      state.local=.5*load+.22*zoom+.28*release;
      if (!view || motion.matches) {
        state.local=[0,.16,.33,.5,.72,.86,1].findLast(at=>at<=state.local+.001);
      }
    }
    const next = steps[i+1]?.dataset.pose;
    if (view && !motion.matches && next) {
      // Spend a little more scroll distance turning the assembly right over.
      const turns = ["intro","signin","phone","frame","films","screen-film"].includes(name);
      const span = Math.min(turnSpace, rect.height*(name === "screen-film" ? .38 : .29),
        height*(turns ? .43 : .30), turns ? 350 : 255);
      const remaining = rect.bottom-focus;
      if (remaining < span) {
        state.blend = clamp(1-remaining/span);
        state.next = { pose:next, chapter:steps[i+1].id, local:0 };
      }
    }
    return state;
  }

  function ui(state) {
    var step = state.step.closest(".step");
    const entry = state.entry ?? 1;
    const landing = entry < .66;
    root.classList.toggle("opening",landing);
    const wire = state.pose==="setup" ? (state.blend || 0) :
      state.pose==="connect" ? 1 : state.pose==="signin" ? 1-(state.blend || 0) : 0;
    root.classList.toggle("wired",wire>0);
    if (wire>0) root.style.setProperty("--wire",wire*wire*(3-2*wire));
    const arrival = state.pose==="frame" && state.next?.pose==="finished"
      ? clamp((state.blend-.5)/.3) : 0;
    root.classList.toggle("returning",arrival>0);
    // Let the laptop lid run all the way to the edge of the illustration.
    const laptop = state.pose==="photo" ? clamp(state.local*2) :
      state.pose==="copies" ? clamp((1-(state.blend || 0))*1.6) : 0;
    root.classList.toggle("typing",laptop>0);
    const fill = Math.max(laptop,arrival);
    if (fill>0) root.style.setProperty("--inset",1-fill*fill*(3-2*fill));
    root.classList.toggle("room-end",state.pose==="finished" || state.pose==="stuck");
    if (landing) {
      const guide=clamp((entry-.12)/.54);
      root.style.setProperty("--guide",guide*guide*(3-2*guide));
      root.style.setProperty("--copy",clamp(1-entry/.38));
      root.style.setProperty("--kit",clamp((entry-.45)/.21));
    }
    welcome.inert = entry >= .38;
    if (step && step !== lastStep) {
      lastStep = step;
      var name = (step.dataset.sheet ? step.dataset.sheet + "  " : "") + (step.dataset.name || "");
      scene.setAttribute("aria-describedby",roomView(state.pose) ? "room-help" : "model-help");
      if (nowReading) nowReading.textContent = name.trim();
      if (sheetNo) sheetNo.textContent = step.dataset.sheet || "";
      if (sheetName) sheetName.textContent = step.dataset.name || "";
      links.forEach(function (link) {
        var on = link.hash === "#" + step.id;
        if (on) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      });
    }

    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? doc.scrollTop / max : 0) + ")";
    const beats = sequences.get(state.step);
    const currentBeat = beats?.findLast(beat => state.local >= Number(beat.dataset.at));
    if (activeBeat !== currentBeat) {
      activeBeat?.classList.remove("now");
      activeBeat = currentBeat;
      currentBeat?.classList.add("now");
      if (currentBeat && state.pose === "frame") {
        const cue = currentBeat.querySelector("h3").textContent;
        assemblyCue.textContent = cue;
        assemblySlider.setAttribute("aria-valuetext",cue);
      }
    }
  }

  const still = document.getElementById("still");
  const labels = document.getElementById("markers");
  const pinFit = document.getElementById("pin-fit");
  const storageChoice = document.getElementById("storage-choice");
  const writeCard = document.getElementById("write-card");
  const ejectCard = document.getElementById("eject-card");
  const pinStart = document.getElementById("pins-line-up");
  const pinEnd = document.getElementById("pins-seated");
  const joinBoard = document.getElementById("join-board");
  const boardSeated = document.getElementById("board-seated");
  let view, orbit, start, scheduled, previous, lastPose;
  let dirty = true, animating = false;
  let hoverTitle = "", lastStep = null;

  function reset() {
    orbit = { yaw:0, pitch:0, flip:false, zoom:1 };
  }

  function useStills() {
    scrub = null;
    view = null;
    animating = false;
    main.classList.remove("with-model");
    previous = "";
    labels.replaceChildren();
    scene.hidden = true;
    still.hidden = false;
  }

  async function init() {
    reset();
    try {
      // Reserve the guide layout before the browser positions a #step link.
      // Removing the tall stills after decoding would shift later chapters.
      const enabled = window.THREE && window.cutieReady && scene.getContext("webgl2", {antialias:true,alpha:true});
      main.classList.toggle("with-model",!!enabled);
      await window.cutieReady;
      if (!enabled) return;
      view = makeCutieView(scene, labels);
      previous = "";
      still.hidden = true;
      scene.hidden = false;
    } catch (err) {
      console.warn("Using rendered views.", err);
      useStills();
    }
  }

  // The frame slider is the only override. The next scroll returns to the text.
  const assembly = document.getElementById("frame");
  const assemblySlider = document.getElementById("assembly-slider");
  const assemblyCue = document.getElementById("assembly-cue");
  let scrub = null;
  assemblySlider.addEventListener("input", () => {
    scrub = {step:assembly, chapter:assembly.id, pose:"frame", local:assemblySlider.valueAsNumber/100};
    hoverTitle = "";
    kick();
  });

  function stillFor(state) {
    const names = {stuck:"finished",photo:state.local ? "copies" : "library",signin:"connect"};
    if (roomView(state.pose) && innerWidth/innerHeight <= 1.03) {
      const layout = innerWidth/innerHeight < .68 ? "portrait" : "tablet";
      return state.pose === "intro" ? layout : "finished-" + layout;
    }
    if (state.pose === "setup") {
      if (state.local===.5) return "laptop";
      if (state.local===.33 || state.local===.72) return "reader";
      return state.local===.16 || state.local===.86 ? "loaded" : "adapter";
    }
    if (state.pose === "connect" && state.local<.35) return "power";
    if (state.pose === "secure") return state.local >= .76 ? "supported" : state.local >= .28 ? "direct" : "secure";
    if (state.pose === "pins") return state.seating === 1 ? "seated" : state.close > .5 ? "detail" : "pins";
    if (state.pose === "join" && state.aligned) return "aligned";
    if (state.chapter === "upload" && state.local === 1) return "sent";
    if (state.pose === "pieces" && state.local < .5) return "stand";
    if (state.pose === "frame") {
      if (state.local < .14) return "front";
      if (state.local < .44) return "fit";
      if (state.local >= .73) return state.local < .83 ? "routed" : "refit";
    }
    return names[state.pose] || state.pose;
  }

  function caption(state) {
    if (state.pose === "intro" && state.travel >= .95) return "The finished frame. Scroll to see how the layers fit together.";
    if (state.pose === "setup") {
      if (state.local<.16) return "Slide the small card into the adapter with both labels facing up.";
      if (state.local<.33) return "Slide the loaded adapter into the laptop’s SD slot.";
      if (state.local<.72) return "Leave the card in place while Imager writes and verifies it.";
      if (state.local<.87) return "After Done, eject the card and remove the adapter from the laptop.";
      if (state.blend) return "Turn the microSD card over so the gold contacts face up.";
      return "Slide the microSD card straight out of the adapter.";
    }
    if (state.pose === "connect") return state.local<.35 ? "Gold contacts up. Slide the card under the right edge." : "Plug the lead into the middle socket marked USB.";
    if (state.pose === "join" && state.aligned === 1) return "The two holes beside the pins line up. The other two stay free.";
    if (state.pose === "pins") {
      if (state.seating === 1) return "The black strip sits level against the board.";
      if (state.seating > 0) return "Keep both rows lined up as the short ends go into the holes.";
      if (state.close > .5) return "The short ends have small bumps. Check every tip before tapping.";
    }
    if (state.pose === "secure") {
      if (state.local < .28) return state.step.dataset.caption;
      if (state.local < .52) return "Start the first screw by hand. Leave it loose.";
      if (state.local < .76) return "Start the second screw at the other end of the pins.";
      return "Alternate sides. Stop as soon as each screw head touches the Pi.";
    }
    if (state.chapter === "upload" && state.local > 0) return state.local < 1 ?
      "Update Now sends your photo to the display. Leave the Pi powered while it refreshes." :
      "The picture stays on the display even after the Pi shuts down.";
    if (state.pose === "screen-film" && state.blend > .12) return "Set the screen aside. Pick up the separate frame back with the diagonal hinge.";
    if (state.pose === "screen-film" && state.local > .25) return "Only peel a separate protective sheet. Stop if you feel resistance.";
    if (state.pose === "pieces" && state.local > .35) return "The leg slides along the diagonal hinge. Keep it separate until the back is fitted.";
    if (state.pose === "films") return state.local < .4 ? "IKEA frame front. The printed film peels away first." :
      state.local < .6 ? "Turn the rigid plastic over, holding its edges." :
      "Peel the film from the second face of the IKEA front.";
    if (state.pose === "frame" && state.local < .14) return "Set the clear plastic into the face-down frame. Check all four edges sit flat.";
    if (state.pose === "frame" && state.local >= .83) return "Slide the raised leg back to the centre. Keep it clear of the lead.";
    if (state.pose === "frame" && state.local >= .73) return "Use the middle USB socket. Keep PWR empty and the mains unplugged.";
    return state.step.dataset.caption;
  }

  function update(time) {
    const state = scrub ? {...scrub} : compute();
    const pose = state.pose;
    state.live = true;
    if (state.next) state.next.live = true;
    if (lastPose !== pose) {
      reset();
      hoverTitle = "";
      lastPose = pose;
    }
    if (roomView(pose)) {
      orbit.yaw = Math.max(-14,Math.min(14,orbit.yaw));
      orbit.pitch = Math.max(-5,Math.min(6,orbit.pitch));
    }
    const beats = sequences.get(state.step);
    if (!beats && !["setup","connect","photo","phone","pieces","films","screen-film"].includes(pose)) state.local = 0;
    if (motion.matches && !scrub) {
      if (beats && state.local < 1) state.local = Number(beats.findLast(beat => Number(beat.dataset.at) <= state.local).dataset.at);
      else if (pose === "films") state.local = state.local < .5 ? .14 : .76;
      else if (pose === "screen-film") state.local = .24;
      else if (pose === "pieces") state.local = 1;
      else if (pose !== "setup") state.local = Math.round(state.local*2)/2;
    }
    if (pose === "frame") assemblySlider.value = Math.round(state.local*100);
    else if (pose === "films") {
      assemblySlider.value = 0;
      const first = sequences.get(assembly)[0].querySelector("h3").textContent;
      assemblyCue.textContent = first;
      assemblySlider.setAttribute("aria-valuetext",first);
    }
    ui(state);
    captionEl.textContent = hoverTitle || caption(state);
    const key = JSON.stringify([state.chapter,state.local,state.aligned,state.close,
      state.travel,state.entry,state.seating,state.blend,orbit,motion.matches,window.innerWidth,window.innerHeight,window.devicePixelRatio]);
    if (key === previous) return;
    previous = key;
    if (!view) {
      const src = "images/models/" + stillFor(state) + ".webp";
      if (still.getAttribute("src") !== src) still.src = src;
      return;
    }
    view.target(state,orbit,time,motion.matches || start?.drag);
    animating = true;
  }

  // Read document geometry only on input. Additional frames settle the model
  // without forcing layout or touching the reader's scroll position.
  function tick(time) {
    scheduled = false;
    try {
      if (dirty) {
        dirty = false;
        update(time);
      }
      if (animating) animating = view.advance(time);
      if (animating) schedule();
    } catch (err) {
      if (!view) throw err;
      console.warn("Switching to rendered views.",err);
      useStills();
      kick();
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(tick);
  }

  function kick() {
    dirty = true;
    schedule();
  }

  function command(tool) {
    if (roomView(lastPose)) {
      if (tool === "reset") reset();
      if (tool === "left" || tool === "right") orbit.yaw += tool === "left" ? 5 : -5;
      if (tool === "up" || tool === "down") orbit.pitch += tool === "up" ? 2 : -2;
      kick();
      return;
    }
    if (tool === "reset") reset();
    if (tool === "flip") orbit.flip = !orbit.flip;
    if (tool === "in" || tool === "out") {
      orbit.zoom = Math.max(.6, Math.min(3,orbit.zoom * (tool === "in" ? 1.25 : .8)));
    }
    if (tool === "left" || tool === "right") orbit.yaw += tool === "left" ? 15 : -15;
    if (tool === "up" || tool === "down") orbit.pitch += tool === "up" ? 10 : -10;
    kick();
  }

  scene.addEventListener("keydown",function (event) {
    const tool = { ArrowLeft:"left", ArrowRight:"right", ArrowUp:"up", ArrowDown:"down",
      Home:"reset", "+":"in", "=":"in", "-":"out", f:"flip" }[event.key];
    if (!tool) return;
    event.preventDefault();
    command(tool);
  });
  scene.addEventListener("pointerdown",function (e) {
    if (!view || !e.isPrimary || e.button !== 0) return;
    scene.setPointerCapture(e.pointerId);
    start = { x:e.clientX,y:e.clientY,yaw:orbit.yaw,pitch:orbit.pitch,drag:false };
  });
  scene.addEventListener("pointermove",function (e) {
    if (!view || !e.isPrimary) return;
    if (start) {
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.hypot(dx,dy) < 5 && !start.drag) return;
      start.drag = true;
      orbit.yaw = start.yaw - dx*(roomView(lastPose) ? 43 : 220)/scene.clientWidth;
      orbit.pitch = Math.max(-85,Math.min(85,start.pitch + dy*(roomView(lastPose) ? 19 : 95)/scene.clientHeight));
      hoverTitle = "";
    } else if (roomView(lastPose)) {
      return;
    } else if (e.pointerType === "mouse") {
      const item = view.pick(e);
      hoverTitle = item ? item[1] : "";
    }
    kick();
  });
  scene.addEventListener("pointerup",function (e) {
    if (!view || !start || !e.isPrimary) return;
    if (!start.drag && !roomView(lastPose)) {
      const item = view.pick(e);
      if (item) {
        const hash = "#" + item[0];
        reveal(hash);
        location.hash = hash;
      }
    }
    start = null;
  });
  scene.addEventListener("lostpointercapture",function () { start = null; });
  scene.addEventListener("pointerleave",function () { hoverTitle = ""; kick(); });
  scene.addEventListener("webglcontextlost",function () { useStills(); kick(); });
  document.addEventListener("scroll",function () {
    scrub = null;
    hoverTitle = "";
    kick();
  }, { passive:true });
  document.addEventListener("toggle",kick,true);
  motion.addEventListener("change",() => { scrub = null; kick(); });
  window.addEventListener("resize",kick);
  if (document.fonts) document.fonts.ready.then(kick);
  init().then(kick);
  kick();
})();
