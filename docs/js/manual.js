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
      button.textContent = message;
      button.classList.toggle("done", copied);
      reset = window.setTimeout(function () {
        button.classList.remove("done");
        button.textContent = "Copy";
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
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var links = document.querySelectorAll(".rail a");
  var beats = document.querySelectorAll(".beat");
  var backPlan = document.getElementById("back-plan");
  var halfTurn = backPlan.querySelector('[value="rotated"]');

  var contents = document.querySelector(".contents");
  var main = document.querySelector("main");

  // Open the linked fix even on a direct visit or a repeat click on the same hash.
  function reveal(hash) {
    var target = document.getElementById(hash.slice(1));
    if (target && target.matches("main details")) target.open = true;
  }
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
      menu.scrollTop = active.offsetTop - menu.clientHeight / 2;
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
    var rect = step.getBoundingClientRect();
    var name = step.dataset.pose;
    var local = clamp((focus - rect.top) / Math.max(1, rect.height));
    if (name === "frame") {
      // Tie each layer to the matching instruction even when help is expanded.
      var line = top + height * 0.35;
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
    const state = { step, local, pose:name, chapter:step.id };
    const next = steps[i+1]?.dataset.pose;
    if (view && !motion.matches && next) {
      // Spend a little more scroll distance turning the assembly right over.
      const turns = ["intro","signin","phone","frame"].includes(name);
      const span = Math.min(rect.height*.29, height*(turns ? .43 : .30), turns ? 350 : 255);
      const remaining = rect.bottom-focus;
      if (remaining < span) {
        state.blend = clamp(1-remaining/span);
        state.next = { pose:next, chapter:steps[i+1].id, local:0 };
      }
    }
    return state;
  }

  function ui(state) {
    var step = state.step;
    if (step && step !== lastStep) {
      lastStep = step;
      var name = (step.dataset.sheet ? step.dataset.sheet + "  " : "") + (step.dataset.name || "");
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
    var frameLocal = state.pose === "frame" && state.local > 0 ? state.local : -1;
    var currentBeat = null;
    beats.forEach(function (beat) {
      if (frameLocal >= Number(beat.dataset.at)) currentBeat = beat;
    });
    beats.forEach(function (beat) { beat.classList.toggle("now", beat === currentBeat); });
  }

  const still = document.getElementById("still");
  const tools = document.querySelector(".model-tools");
  const labels = document.getElementById("markers");
  const flip = tools.querySelector('[data-tool="flip"]');
  const pinFit = document.getElementById("pin-fit");
  const alignment = document.querySelector('[name="alignment"][value="aligned"]');
  const direct = document.querySelector('[name="fixing"][value="direct"]');
  const raised = document.getElementById("standoffs");
  const hardware = document.getElementById("direct-screws");
  const standView = document.getElementById("stand-view");
  let view, orbit, start, scheduled, previous, lastPose;
  let dirty = true, animating = false;
  let hoverTitle = "", lastStep = null;

  function reset() {
    orbit = { yaw:0, pitch:0, flip:false, zoom:1 };
    flip.setAttribute("aria-pressed","false");
  }

  function useStills() {
    view = null;
    animating = false;
    main.classList.remove("with-model");
    previous = "";
    labels.replaceChildren();
    tools.hidden = scene.hidden = true;
    still.hidden = false;
  }

  function init() {
    reset();
    try {
      if (!window.THREE || !scene.getContext("webgl2", { antialias:true, alpha:true })) return;
      view = makeCutieView(scene, labels);
      main.classList.add("with-model");
      still.hidden = true;
      tools.hidden = scene.hidden = false;
    } catch (err) {
      console.warn("Using rendered views.", err);
      useStills();
    }
  }

  function stillFor(state) {
    const names = {stuck:"intro",photo:"library",copies:"library",signin:"connect"};
    if (state.pose === "secure") return state.raised ? "raised" : state.direct ? "direct" : "secure";
    if (state.pose === "pins") return state.inserted ? "seated" : state.close ? "detail" : "pins";
    if (state.pose === "join" && state.aligned) return "aligned";
    if (state.pose === "pieces" && state.openStand) return "stand";
    if (state.pose === "pieces" && state.rotated) return "rotated";
    return names[state.pose] || state.pose;
  }

  function caption(state) {
    if (state.pose === "join" && state.aligned) return "The two holes beside the pins line up. The other two stay free.";
    if (state.pose === "pins" && state.close) return "The short ends have small bumps. Check every tip before tapping.";
    if (state.pose === "pins" && state.inserted) return "The black strip sits level against the board.";
    if (state.pose === "secure" && state.raised) return "Raised fit only. Two posts support the Pi and the booster extends the socket.";
    if (state.pose === "secure" && state.direct) return "Screw positions only. Leave the screws out if there’s a gap.";
    if (state.pose === "pieces" && state.openStand) return "Stand open. Check the hinge and the full swing of the leg.";
    if (state.pose === "pieces" && state.rotated) return "The connected boards turn together. Keep the back and its stand upright.";
    return state.step.dataset.caption;
  }

  function inView(details) {
    return details.open && details.getBoundingClientRect().top < window.innerHeight * .85;
  }

  function update(time) {
    const state = compute();
    const pose = state.pose;
    const pin = pinFit.querySelector(":checked").value;
    const options = {
      live:true,
      close:pin === "close",
      inserted:pin === "inserted",
      aligned:alignment.checked,
      rotated:halfTurn.checked,
      direct:direct.checked || inView(hardware)
    };
    Object.assign(state, options);
    if (state.next) Object.assign(state.next, options);
    state.openStand = pose === "pieces" && inView(standView);
    state.raised = pose === "secure" && inView(raised);
    if (state.raised) {
      const box = raised.getBoundingClientRect();
      state.local = clamp((parseFloat(getComputedStyle(main).paddingTop) - box.top + 50) / box.height);
    }
    if (lastPose !== pose) {
      reset();
      hoverTitle = "";
      lastPose = pose;
    }
    ui(state);
    captionEl.textContent = hoverTitle || caption(state);
    if (pose === "intro" && !motion.matches) {
      state.travel = clamp((state.local-.10)/.58);
    }
    if (!["connect","fit","frame"].includes(pose) && !state.raised) state.local = 0;
    if (motion.matches) {
      if (pose === "frame") state.local = [0,.22,.45,.66,.84,1].filter(t=>t<=state.local).pop();
      else state.local = Math.round(state.local*2)/2;
    }
    const key = JSON.stringify([state.chapter,state.local,state.aligned,pin,state.rotated,state.raised,state.direct,
      state.travel,state.blend,state.openStand,orbit,motion.matches,window.innerWidth,window.innerHeight,window.devicePixelRatio]);
    if (key === previous) return;
    previous = key;
    if (!view) {
      still.src = "images/models/" + stillFor(state) + ".webp";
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
    if (tool === "reset") reset();
    if (tool === "flip") {
      orbit.flip = !orbit.flip;
      flip.setAttribute("aria-pressed", String(orbit.flip));
    }
    if (tool === "in" || tool === "out") {
      orbit.zoom = Math.max(.6, Math.min(3,orbit.zoom * (tool === "in" ? 1.25 : .8)));
    }
    if (tool === "left" || tool === "right") orbit.yaw += tool === "left" ? 15 : -15;
    if (tool === "up" || tool === "down") orbit.pitch += tool === "up" ? 10 : -10;
    kick();
  }

  tools.addEventListener("click",function (event) {
    const button = event.target.closest("button");
    if (button) command(button.dataset.tool);
  });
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
      orbit.yaw = start.yaw - dx*220/scene.clientWidth;
      orbit.pitch = Math.max(-85,Math.min(85,start.pitch + dy*95/scene.clientHeight));
      hoverTitle = "";
    } else if (e.pointerType === "mouse") {
      const item = view.pick(e);
      hoverTitle = item ? item[1] : "";
    }
    kick();
  });
  scene.addEventListener("pointerup",function (e) {
    if (!view || !start || !e.isPrimary) return;
    if (!start.drag) {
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
  document.addEventListener("scroll",function () { hoverTitle = ""; kick(); }, { passive:true });
  document.addEventListener("change",function (event) {
    if (!event.target.closest(".compare")) return;
    if (event.target.name === "fixing") raised.open = hardware.open = false;
    if (event.target.name === "layout") standView.open = false;
    reset();
    kick();
  });
  document.addEventListener("toggle",function (event) {
    if (event.target === hardware && hardware.open) direct.checked = true;
    if (event.target === raised && raised.open) document.querySelector('[name="fixing"][value="gap"]').checked = true;
    kick();
  },true);
  motion.addEventListener("change",kick);
  window.addEventListener("resize",kick);
  if (document.fonts) document.fonts.ready.then(kick);
  init();
  kick();
})();
