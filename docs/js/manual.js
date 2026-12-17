(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var hostInput = document.getElementById("host");
  var userInput = document.getElementById("user");
  var nameHint = document.getElementById("name-hint");
  var HOST = /^[A-Za-z0-9-]+$/;
  var USER = /^[a-z0-9_-]+$/;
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
    hostInput.classList.toggle("bad", hostInput.value !== "" && !hostOk);
    userInput.classList.toggle("bad", userInput.value !== "" && !userOk);
    if (!hostOk || !userOk) {
      nameHint.textContent = "Letters and numbers only, no spaces. The commands are still using the last names that will work.";
    } else {
      nameHint.textContent = "The yellow words in the commands follow these two names. Type the same ones into Imager.";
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
    button.addEventListener("click", function () {
      var code = button.closest(".snippet").querySelector("code");
      var text = code.innerText.replace(/\u00a0/g, " ").replace(/\n$/, "");
      var done = function () {
        button.textContent = "Copied";
        button.classList.add("done");
        window.setTimeout(function () {
          button.textContent = "Copy";
          button.classList.remove("done");
        }, 1500);
      };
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
        button.textContent = "Selected";
      });
    });
  });

  var NS = "http://www.w3.org/2000/svg";
  var scene = document.getElementById("scene");
  var captionEl = document.getElementById("stage-caption");
  var sheetNo = document.getElementById("sheet-no");
  var sheetName = document.getElementById("sheet-name");
  var nowReading = document.getElementById("now-reading");
  var bar = document.querySelector(".progress span");
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var links = document.querySelectorAll(".rail a[data-target]");
  var beats = document.querySelectorAll(".beat");

  var FW = 200, FD = 150, FB = 18;
  var SW = 158, SD = 108, SH = 5;
  var PW = 65, PD = 30, PH = 6;
  var FOAM = { w: 186, d: 136, h: 4 };
  var BACK = { w: 196, d: 146, h: 3.5 };
  var ANG = Math.PI / 6;
  var CX = 100, CZ = 75;

  var GEO = {
    frameS: { w: FW, d: FB, h: 16, fill: "#f3e2c6" },
    frameN: { w: FW, d: FB, h: 16, fill: "#f3e2c6" },
    frameW: { w: FB, d: FD - FB * 2, h: 16, fill: "#e7d3b0" },
    frameE: { w: FB, d: FD - FB * 2, h: 16, fill: "#e7d3b0" },
    screen: { w: SW, d: SD, h: SH, fill: "#1c1c1c" },
    pi: { w: PW, d: PD, h: PH, fill: "#2a7a44" },
    chip: { w: 16, d: 16, h: 1.5, fill: "#d9dce2" },
    header: { w: 52, d: 5.5, h: 3, fill: "#1a1a1a" },
    foam: { w: FOAM.w, d: FOAM.d, h: FOAM.h, fill: "#242424", hole: true },
    back: { w: BACK.w, d: BACK.d, h: BACK.h, fill: "#f4f0e6", hole: true },
    tabL: { w: 8, d: 16, h: 12, fill: "#c5c9cf" },
    tabR: { w: 8, d: 16, h: 12, fill: "#c5c9cf" },
    card: { w: 16, d: 12, h: 1.4, fill: "#1a1a1a" },
    wood: { w: 128, d: 82, h: 9, fill: "#d0a06a" },
    hammerH: { w: 7, d: 7, h: 34, fill: "#b5834a" },
    hammerA: { w: 28, d: 11, h: 10, fill: "#d5d8de" },
    phone: { w: 38, d: 8, h: 74, fill: "#161616" },
    psu: { w: 32, d: 22, h: 18, fill: "#fbfbfb" }
  };

  var IDS = Object.keys(GEO);
  var GOTO = {
    frameS: "start", frameN: "start", frameW: "frame", frameE: "frame",
    screen: "stripes", pi: "pins", chip: "pins", header: "pins",
    wood: "pins", hammerA: "pins", hammerH: "pins",
    card: "card", foam: "pieces", back: "frame", tabL: "frame", tabR: "frame",
    phone: "phone", psu: "connect"
  };
  var TITLES = {
    frameS: "The birch frame",
    frameN: "The birch frame",
    frameW: "The birch frame",
    frameE: "The birch frame",
    screen: "The Inky screen. It may already show a picture.",
    pi: "Raspberry Pi Zero 2 W. Metal cover facing up.",
    chip: "The metal cover faces up.",
    header: "Hammer header. Long pins point up.",
    foam: "Black foam, with a hole a little larger than the Pi.",
    back: "The back board. The Pi is meant to poke through.",
    tabL: "Metal tabs. Fold these down last.",
    tabR: "Metal tabs. Fold these down last.",
    card: "The memory card. Blank until Imager writes it.",
    wood: "A scrap of wood. The hammer never hits the pins.",
    hammerA: "Light taps along the row. Not a big swing.",
    hammerH: "Light taps along the row. Not a big swing.",
    phone: "A page in the phone browser, on the same Wi-Fi.",
    psu: "The power supply. Use the socket marked PWR."
  };

  var screenX = (FW - SW) / 2;
  var screenZ = (FD - SD) / 2;
  var piX = screenX + (SW - PW) * 0.7;
  var piZ = screenZ + (SD - PD) * 0.58;
  var HOLES = {
    foam: holeLocal(FOAM.w, FOAM.d),
    back: holeLocal(BACK.w, BACK.d)
  };

  function holeLocal(hostW, hostD) {
    var pad = 6;
    return {
      x: piX - pad - (FW - hostW) / 2,
      z: piZ - pad - (FD - hostD) / 2,
      w: PW + pad * 2,
      d: PD + pad * 2
    };
  }

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ramp(t, a, b) { return ease((t - a) / (b - a)); }

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    function ch(v) { return Math.max(0, Math.min(255, v + amt)); }
    var r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
    return "#" + [r, g, b].map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
  }

  function liftsOf(open) {
    if (typeof open === "object") return open;
    return { screen: open, pi: open, foam: open, back: open };
  }

  function layout(open) {
    var L = liftsOf(open);
    var screen = {
      x: screenX - L.screen * 8,
      y: 12 + L.screen * 72,
      z: screenZ,
      op: 1
    };
    var pi = {
      x: piX - L.pi * 14,
      y: 22 + L.pi * 132,
      z: piZ,
      op: 1
    };
    var foam = {
      x: (FW - FOAM.w) / 2 - L.foam * 4,
      y: 32 + L.foam * 196,
      z: (FD - FOAM.d) / 2,
      op: 1
    };
    var back = {
      x: (FW - BACK.w) / 2,
      y: 42 + L.back * 258,
      z: (FD - BACK.d) / 2,
      op: 1
    };
    return {
      frame: { x: 0, y: 0, z: 0, op: 1 },
      screen: screen,
      pi: pi,
      foam: foam,
      back: back
    };
  }

  function blank() {
    var part = { x: 0, y: 0, z: 0, op: 0 };
    var s = {
      yaw: 0, labels: 0, mode: "photo",
      headerGap: 0, cardNudge: 0, cardOp: 0, cable: 0,
      phoneOp: 0, hammerOp: 0, woodOp: 0, bob: 0
    };
    IDS.forEach(function (id) { s[id] = { x: 0, y: 0, z: 0, op: 0 }; });
    s.frame = { x: part.x, y: 0, z: 0, op: 1 };
    return s;
  }

  function finish(s) {
    var f = s.frame;
    s.frameS = { x: f.x, y: f.y, z: f.z, op: f.op };
    s.frameN = { x: f.x, y: f.y, z: f.z + FD - FB, op: f.op };
    s.frameW = { x: f.x, y: f.y, z: f.z + FB, op: f.op };
    s.frameE = { x: f.x + FW - FB, y: f.y, z: f.z + FB, op: f.op };
    s.header = {
      x: s.pi.x + 7,
      y: s.pi.y + PH + (s.headerGap || 0),
      z: s.pi.z + 2,
      op: s.pi.op
    };
    s.chip = { x: s.pi.x + 26, y: s.pi.y + PH, z: s.pi.z + 8, op: s.pi.op };
    s.card = {
      x: s.pi.x - 2 + (s.cardNudge || 0),
      y: s.pi.y + 2,
      z: s.pi.z + 9,
      op: s.cardOp || 0
    };
    s.tabL = { x: s.back.x - 2, y: s.back.y + 1, z: s.back.z + 36, op: s.back.op };
    s.tabR = { x: s.back.x + BACK.w - 8, y: s.back.y + 1, z: s.back.z + 36, op: s.back.op };
    s.wood = { x: 40, y: 0, z: 26, op: s.woodOp || 0 };
    var bob = s.bob || 0;
    s.hammerH = {
      x: s.pi.x + 16,
      y: s.pi.y + PH + (s.headerGap || 0) + 14 + bob,
      z: s.pi.z - 2,
      op: s.hammerOp || 0
    };
    s.hammerA = {
      x: s.hammerH.x - 10,
      y: s.hammerH.y + 34,
      z: s.hammerH.z - 2,
      op: s.hammerOp || 0
    };
    s.phone = { x: -86, y: 0, z: 18, op: s.phoneOp || 0 };
    s.psu = { x: s.pi.x + PW + 40, y: 0, z: s.pi.z - 6, op: s.cable || 0 };
    var packed = { yaw: s.yaw, labels: s.labels || 0, mode: s.mode, cable: s.cable || 0, parts: {} };
    IDS.forEach(function (id) { packed.parts[id] = s[id]; });
    packed.pi = s.pi;
    return packed;
  }

  function adopt(open) {
    var lay = layout(open);
    var s = blank();
    s.frame = lay.frame;
    s.screen = lay.screen;
    s.pi = lay.pi;
    s.foam = lay.foam;
    s.back = lay.back;
    return s;
  }

  function pose(name, t) {
    var s;
    if (name === "pins") {
      var seat = ease(Math.min(1, t / 0.75));
      s = adopt(0.2);
      s.frame.op = 0.1;
      s.screen.op = 0.14;
      s.foam.op = 0.06;
      s.back.op = 0.05;
      s.pi = { x: 72, y: 9, z: 46, op: 1 };
      s.headerGap = 32 * (1 - seat);
      s.woodOp = 1;
      s.hammerOp = seat > 0.92 ? 0 : 1;
      s.bob = reduce ? 0 : Math.sin(t * Math.PI * 5) * (1 - seat) * 8;
      s.yaw = 0.28;
      s.mode = "blank";
    } else if (name === "join") {
      var u = ease(clamp((t - 0.06) / 0.8));
      var wide = layout(0.58);
      s = adopt(0.58);
      s.pi = {
        x: mix(72, wide.pi.x, u),
        y: mix(9, wide.pi.y, u),
        z: mix(46, wide.pi.z, u),
        op: 1
      };
      s.frame.op = mix(0.16, 1, u);
      s.screen.op = 1;
      s.foam.op = mix(0.08, 0.45, u);
      s.back.op = mix(0.06, 0.28, u);
      s.woodOp = 1 - u;
      s.cardNudge = -36;
      s.cardOp = 0;
      s.yaw = mix(0.28, -0.16, u);
      s.mode = "photo";
    } else if (name === "card") {
      s = adopt(0.58);
      s.foam.op = 0.4;
      s.back.op = 0.22;
      s.cardNudge = mix(-36, 0, ease(clamp(t / 0.62)));
      s.cardOp = 1;
      s.yaw = 0.46;
      s.mode = "photo";
    } else if (name === "connect") {
      s = adopt(0.58);
      s.foam.op = 0.28;
      s.back.op = 0.16;
      s.cardOp = 1;
      s.cable = ease(clamp(t / 0.5));
      s.yaw = 0.62;
      s.mode = "photo";
    } else if (name === "frame") {
      var seq = {
        screen: 1 - ramp(t, 0.02, 0.26),
        pi: 1 - ramp(t, 0.2, 0.46),
        foam: 1 - ramp(t, 0.42, 0.68),
        back: 1 - ramp(t, 0.64, 0.92)
      };
      s = adopt(seq);
      s.cardOp = 0.85;
      s.labels = seq.back;
      s.yaw = mix(0.12, 0.42, t);
      s.mode = "photo";
    } else if (name === "pieces") {
      s = adopt(0.9);
      s.screen.op = 0.35;
      s.pi.op = 0.2;
      s.mode = "blank";
      s.yaw = -0.58;
    } else if (name === "stripes") {
      s = adopt(0.24);
      s.foam.op = 0.2;
      s.back.op = 0.12;
      s.pi.op = 0.4;
      s.cardOp = 0.3;
      s.mode = "stripes";
      s.yaw = -0.04;
    } else if (name === "phone") {
      s = adopt(0.34);
      s.phoneOp = ease(clamp(t / 0.38));
      s.cardOp = 0.45;
      s.yaw = -0.5;
      s.mode = "photo";
    } else if (name === "intro" || name === "box") {
      s = adopt(name === "intro" ? 1 : 0.9);
      s.labels = 1;
      s.yaw = name === "intro" ? -0.62 : -0.36;
      s.mode = "photo";
    } else if (name === "stuck") {
      s = adopt(0.18);
      s.cardOp = 0.4;
      s.yaw = -0.2;
      s.mode = "photo";
    } else {
      var yaw = { library: -0.14, photo: 0.08, copies: 0.18 }[name] || 0;
      s = adopt(name === "library" ? 0.3 : 0.22);
      s.cardOp = 0.55;
      s.yaw = yaw;
      s.mode = "photo";
    }
    return finish(s);
  }

  function mixScene(a, b, t) {
    var parts = {};
    IDS.forEach(function (id) {
      var p = a.parts[id], q = b.parts[id];
      parts[id] = {
        x: mix(p.x, q.x, t),
        y: mix(p.y, q.y, t),
        z: mix(p.z, q.z, t),
        op: mix(p.op, q.op, t)
      };
    });
    return {
      yaw: mix(a.yaw, b.yaw, t),
      labels: mix(a.labels, b.labels, t),
      cable: mix(a.cable, b.cable, t),
      mode: t < 0.5 ? a.mode : b.mode,
      parts: parts,
      pi: {
        x: mix(a.pi.x, b.pi.x, t),
        y: mix(a.pi.y, b.pi.y, t),
        z: mix(a.pi.z, b.pi.z, t),
        op: mix(a.pi.op, b.pi.op, t)
      }
    };
  }

  var BLEND = 0.16;

  function compute() {
    var focus = window.scrollY + window.innerHeight * 0.42;
    var marks = steps.map(function (step) {
      var rect = step.getBoundingClientRect();
      return { el: step, top: rect.top + window.scrollY, pose: step.dataset.pose || "intro" };
    });
    var i = 0;
    for (var n = 0; n < marks.length; n++) {
      if (marks[n].top <= focus) i = n;
    }
    var cur = marks[i];
    var next = marks[i + 1];
    var span = next ? Math.max(1, next.top - cur.top) : Math.max(1, cur.el.offsetHeight);
    var local = clamp((focus - cur.top) / span);
    var sceneState;
    var shownLocal = local;
    if (next && local > 1 - BLEND) {
      var u = ease((local - (1 - BLEND)) / BLEND);
      sceneState = mixScene(pose(cur.pose, 1), pose(next.pose, 0), u);
      shownLocal = 1;
    } else {
      shownLocal = clamp(local / (1 - BLEND));
      sceneState = pose(cur.pose, shownLocal);
    }
    sceneState.step = cur.el;
    sceneState.local = cur.pose === "frame" ? shownLocal : local;
    sceneState.pose = cur.pose;
    return sceneState;
  }

  function el(name, attrs) {
    var node = document.createElementNS(NS, name);
    if (attrs) Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  var pointer = { x: 0, y: 0 };
  var pointerYaw = 0;
  var hoverTitle = "";
  var world = el("g");
  var gridG = el("g");
  var shadow = el("path");
  shadow.setAttribute("fill", "rgba(22, 16, 8, 0.07)");
  var cable = el("path", { class: "cable" });
  var gridLines = [];
  var nodes = {};
  var callouts = [];
  var cam = { s: 1, cx: 0, cy: 0, ready: false };

  function project(p, yaw) {
    var c = Math.cos(yaw), sn = Math.sin(yaw);
    var dx = p.x - CX, dz = p.z - CZ;
    var x = CX + dx * c - dz * sn;
    var z = CZ + dx * sn + dz * c;
    return {
      x: (x - z) * Math.cos(ANG),
      y: (x + z) * Math.sin(ANG) - p.y
    };
  }

  function pathOf(rings, yaw) {
    return rings.map(function (ring) {
      return ring.map(function (pt, index) {
        var p = project({ x: pt[0], y: pt[1], z: pt[2] }, yaw);
        return (index ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1);
      }).join("") + "Z";
    }).join("");
  }

  function buildGrid() {
    var x, z;
    for (x = -40; x <= 260; x += 20) gridLines.push({ line: el("line", { class: "gridline" }), a: { x: x, y: 0, z: -40 }, b: { x: x, y: 0, z: 210 } });
    for (z = -40; z <= 210; z += 20) gridLines.push({ line: el("line", { class: "gridline" }), a: { x: -40, y: 0, z: z }, b: { x: 260, y: 0, z: z } });
    gridLines.forEach(function (item) { gridG.appendChild(item.line); });
  }

  function makeArt(parent, count) {
    var list = [];
    for (var i = 0; i < count; i++) {
      var path = el("path", { class: "art" });
      parent.appendChild(path);
      list.push(path);
    }
    return list;
  }

  function buildParts() {
    IDS.forEach(function (id) {
      var g = el("g");
      g.dataset.part = id;
      if (GOTO[id]) g.dataset.goto = GOTO[id];
      var sideX = el("path", { class: "solid" });
      var sideZ = el("path", { class: "solid" });
      var top = el("path", { class: "solid" });
      g.appendChild(sideX);
      g.appendChild(sideZ);
      g.appendChild(top);
      var node = { g: g, sideX: sideX, sideZ: sideZ, top: top };
      if (id === "screen") {
        node.stripes = makeArt(g, 6);
        node.photo = makeArt(g, 6);
      } else if (id === "phone") {
        node.photo = makeArt(g, 5);
      } else if (id === "header") {
        node.pins = [];
        for (var p = 0; p < 6; p++) {
          var line = el("line", { class: "pin" });
          g.appendChild(line);
          node.pins.push(line);
        }
      } else if (id === "card") {
        node.gold = el("path", { class: "art" });
        node.gold.setAttribute("fill", "#e1b15a");
        g.appendChild(node.gold);
      }
      var title = el("title");
      title.textContent = TITLES[id] || "";
      g.appendChild(title);
      g.addEventListener("pointerenter", function () {
        hoverTitle = TITLES[id] || "";
        g.classList.add("hot");
        kick();
      });
      g.addEventListener("pointerleave", function () {
        hoverTitle = "";
        g.classList.remove("hot");
        kick();
      });
      world.appendChild(g);
      nodes[id] = node;
    });
    ["1", "2", "3", "4", "5"].forEach(function (num) {
      var g = el("g", { class: "call" });
      var line = el("line", { class: "pin" });
      var circle = el("circle");
      circle.setAttribute("r", "8");
      circle.setAttribute("fill", "#161616");
      var text = el("text");
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "central");
      text.textContent = num;
      g.appendChild(line);
      g.appendChild(circle);
      g.appendChild(text);
      world.appendChild(g);
      callouts.push({ g: g, line: line, circle: circle, text: text });
    });
  }

  if (scene) {
    buildGrid();
    scene.appendChild(world);
    world.appendChild(gridG);
    world.appendChild(shadow);
    buildParts();
    world.appendChild(cable);
    scene.addEventListener("click", function (event) {
      var target = event.target.closest("[data-goto]");
      if (!target) return;
      var dest = document.getElementById(target.dataset.goto);
      if (dest) dest.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    if (!reduce) {
      scene.addEventListener("pointermove", function (event) {
        var rect = scene.getBoundingClientRect();
        pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
        pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
        kick();
      });
      scene.addEventListener("pointerleave", function () {
        pointer.x = 0;
        pointer.y = 0;
        kick();
      });
    }
  }

  function face(part, geo, y, zEdge, xEdge) {
    var x0 = part.x, x1 = part.x + geo.w, y0 = part.y, y1 = part.y + geo.h, z0 = part.z, z1 = part.z + geo.d;
    return {
      top: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
      sideZ: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
      sideX: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
      y: y1,
      x0: x0, x1: x1, y0: y0, y1: y1, z0: z0, z1: z1
    };
  }

  function setPath(node, d, fill, show) {
    node.setAttribute("d", d);
    if (fill) node.setAttribute("fill", fill);
    node.style.display = show ? "" : "none";
  }

  function uvTop(part, geo, u, v) {
    return [part.x + u * geo.w, part.y + geo.h + 0.4, part.z + v * geo.d];
  }

  function polyUV(part, geo, points) {
    return [points.map(function (pt) { return uvTop(part, geo, pt[0], pt[1]); })];
  }

  function paintArt(part, geo, paths, yaw, show) {
    var sky = [[0.08, 0.1], [0.92, 0.1], [0.92, 0.9], [0.08, 0.9]];
    var hill = [[0.08, 0.62], [0.3, 0.48], [0.55, 0.66], [0.78, 0.5], [0.92, 0.64], [0.92, 0.9], [0.08, 0.9]];
    var wall = [[0.2, 0.58], [0.46, 0.58], [0.46, 0.84], [0.2, 0.84]];
    var roof = [[0.16, 0.58], [0.33, 0.42], [0.5, 0.58]];
    var door = [[0.29, 0.68], [0.37, 0.68], [0.37, 0.84], [0.29, 0.84]];
    var sun = [];
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2;
      sun.push([0.72 + Math.cos(a) * 0.08, 0.3 + Math.sin(a) * 0.1]);
    }
    var shapes = [sky, sun, hill, wall, roof, door];
    var fills = ["#2f5bd7", "#f0c400", "#2f9e44", "#f7f4ee", "#d92b2b", "#1c1916"];
    for (var s = 0; s < paths.length; s++) {
      setPath(paths[s], pathOf(polyUV(part, geo, shapes[s]), yaw), fills[s], show);
      if (s === 3) paths[s].setAttribute("class", "art edge");
    }
  }

  function paintPhone(part, geo, paths, yaw, show) {
    var scoreZ = -Math.sin(yaw) + Math.cos(yaw);
    var outward = scoreZ >= 0;
    function onFace(u, v) {
      var x = part.x + u * geo.w;
      var y = part.y + v * geo.h;
      var z = outward ? part.z + geo.d + 0.3 : part.z - 0.3;
      return [x, y, z];
    }
    function ring(pts) {
      return [pts.map(onFace)];
    }
    var glass = [[0.12, 0.12], [0.88, 0.12], [0.88, 0.82], [0.12, 0.82]];
    var hill = [[0.12, 0.55], [0.4, 0.42], [0.7, 0.58], [0.88, 0.46], [0.88, 0.82], [0.12, 0.82]];
    var sun = [];
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      sun.push([0.68 + Math.cos(a) * 0.1, 0.28 + Math.sin(a) * 0.07]);
    }
    var fills = ["#2f5bd7", "#f0c400", "#2f9e44"];
    var shapes = [glass, sun, hill];
    for (var s = 0; s < 3; s++) setPath(paths[s], pathOf(ring(shapes[s]), yaw), fills[s], show);
    paths[3].style.display = "none";
    paths[4].style.display = "none";
  }

  function paint(state) {
    if (!scene) return;
    var yaw = state.yaw + pointerYaw;
    var parts = state.parts;
    gridLines.forEach(function (item) {
      var a = project(item.a, yaw), b = project(item.b, yaw);
      item.line.setAttribute("x1", a.x.toFixed(1));
      item.line.setAttribute("y1", a.y.toFixed(1));
      item.line.setAttribute("x2", b.x.toFixed(1));
      item.line.setAttribute("y2", b.y.toFixed(1));
    });

    var order = IDS.slice().sort(function (a, b) {
      var pa = parts[a], pb = parts[b];
      return (pa.x + pa.z + pa.y * 0.35) - (pb.x + pb.z + pb.y * 0.35);
    });

    order.forEach(function (id) {
      var part = parts[id];
      var geo = GEO[id];
      var node = nodes[id];
      var show = part.op > 0.03;
      node.g.style.display = show ? "" : "none";
      node.g.style.opacity = String(Math.max(0, Math.min(1, part.op)));
      node.g.style.cursor = part.op > 0.45 && GOTO[id] ? "pointer" : "default";
      node.g.style.pointerEvents = part.op > 0.45 ? "auto" : "none";
      if (!show) return;
      var y1 = part.y + geo.h;
      var ringsTop = [[
        [part.x, y1, part.z],
        [part.x + geo.w, y1, part.z],
        [part.x + geo.w, y1, part.z + geo.d],
        [part.x, y1, part.z + geo.d]
      ]];
      if (geo.hole && part.op > 0.4) {
        var hole = HOLES[id];
        var hx = part.x + hole.x, hz = part.z + hole.z;
        ringsTop.push([
          [hx, y1, hz],
          [hx, y1, hz + hole.d],
          [hx + hole.w, y1, hz + hole.d],
          [hx + hole.w, y1, hz]
        ]);
        node.top.setAttribute("fill-rule", "evenodd");
      }
      var sideZ = [[
        [part.x, part.y, part.z + geo.d],
        [part.x + geo.w, part.y, part.z + geo.d],
        [part.x + geo.w, y1, part.z + geo.d],
        [part.x, y1, part.z + geo.d]
      ]];
      var sideX = [[
        [part.x + geo.w, part.y, part.z],
        [part.x + geo.w, part.y, part.z + geo.d],
        [part.x + geo.w, y1, part.z + geo.d],
        [part.x + geo.w, y1, part.z]
      ]];
      var topFill = geo.fill;
      if (id === "screen") topFill = state.mode === "blank" ? "#e6e1d8" : "#1a1a1a";
      node.sideX.setAttribute("d", pathOf(sideX, yaw));
      node.sideX.setAttribute("fill", shade(geo.fill, -36));
      node.sideZ.setAttribute("d", pathOf(sideZ, yaw));
      node.sideZ.setAttribute("fill", shade(geo.fill, -18));
      node.top.setAttribute("d", pathOf(ringsTop, yaw));
      node.top.setAttribute("fill", topFill);
      world.appendChild(node.g);

      if (id === "screen") {
        var stripe = state.mode === "stripes";
        var photo = state.mode === "photo";
        var colours = ["#1c1916", "#f7f4ee", "#d92b2b", "#f0c400", "#2f9e44", "#2f5bd7"];
        node.stripes.forEach(function (path, index) {
          var u0 = 0.07 + index * 0.143;
          var u1 = u0 + 0.143;
          setPath(path, pathOf(polyUV(part, geo, [[u0, 0.1], [u1, 0.1], [u1, 0.9], [u0, 0.9]]), yaw), colours[index], stripe);
        });
        paintArt(part, geo, node.photo, yaw, photo);
      }
      if (id === "phone") paintPhone(part, geo, node.photo, yaw, part.op > 0.2 && state.mode !== "blank");
      if (id === "header") {
        node.pins.forEach(function (line, index) {
          var u = (index + 0.7) / 6;
          var x = part.x + u * geo.w;
          var z = part.z + geo.d * 0.5;
          var a = project({ x: x, y: y1, z: z }, yaw);
          var b = project({ x: x, y: y1 + 9, z: z }, yaw);
          line.setAttribute("x1", a.x.toFixed(1));
          line.setAttribute("y1", a.y.toFixed(1));
          line.setAttribute("x2", b.x.toFixed(1));
          line.setAttribute("y2", b.y.toFixed(1));
        });
      }
      if (id === "card" && node.gold) {
        setPath(node.gold, pathOf(polyUV(part, geo, [[0.08, 0.15], [0.28, 0.15], [0.28, 0.85], [0.08, 0.85]]), yaw), "#e1b15a", true);
      }
    });

    var anchor = [
      { id: "frameS", n: 0, lift: 36 },
      { id: "screen", n: 1, lift: 48 },
      { id: "pi", n: 2, lift: 70 },
      { id: "foam", n: 3, lift: 90 },
      { id: "back", n: 4, lift: 110 }
    ];
    anchor.forEach(function (item, index) {
      var part = parts[item.id];
      var geo = GEO[item.id];
      var call = callouts[index];
      var visible = state.labels > 0.35 && part.op > 0.55 && part.y > item.lift;
      call.g.style.display = visible ? "" : "none";
      call.g.style.opacity = String(clamp((state.labels - 0.35) / 0.4));
      if (!visible) return;
      var from = project({ x: part.x + geo.w, y: part.y + geo.h, z: part.z }, yaw);
      var to = { x: from.x + 34, y: from.y - 12 };
      call.line.setAttribute("x1", from.x.toFixed(1));
      call.line.setAttribute("y1", from.y.toFixed(1));
      call.line.setAttribute("x2", to.x.toFixed(1));
      call.line.setAttribute("y2", to.y.toFixed(1));
      var label = 8 / Math.max(0.35, cam.s || 1);
      call.circle.setAttribute("r", label.toFixed(2));
      call.circle.setAttribute("cx", to.x.toFixed(1));
      call.circle.setAttribute("cy", to.y.toFixed(1));
      call.text.setAttribute("font-size", (label * 1.35).toFixed(2));
      call.text.setAttribute("x", to.x.toFixed(1));
      call.text.setAttribute("y", to.y.toFixed(1));
      world.appendChild(call.g);
    });

    var pi = state.pi;
    var psu = parts.psu;
    if (psu.op > 0.05) {
      var plug = project({ x: pi.x + PW, y: pi.y + 3, z: pi.z + 8 }, yaw);
      var mid = project({ x: pi.x + PW + 16, y: 4, z: pi.z + 4 }, yaw);
      var end = project({ x: psu.x + 4, y: psu.y + 8, z: psu.z + 8 }, yaw);
      cable.setAttribute("d", "M" + plug.x.toFixed(1) + " " + plug.y.toFixed(1) + " L" + mid.x.toFixed(1) + " " + mid.y.toFixed(1) + " L" + end.x.toFixed(1) + " " + end.y.toFixed(1));
      cable.style.display = "";
      cable.style.opacity = String(psu.op);
    } else {
      cable.style.display = "none";
    }
    world.appendChild(cable);

    var sx = 0, sz = 0, sn = 0;
    IDS.forEach(function (id) {
      if (parts[id].op > 0.4) {
        sx += parts[id].x + GEO[id].w / 2;
        sz += parts[id].z + GEO[id].d / 2;
        sn++;
      }
    });
    if (!sn) { sx = CX; sz = CZ; sn = 1; }
    var gx = sx / sn, gz = sz / sn;
    var ring = [];
    for (var k = 0; k < 20; k++) {
      var a = k / 20 * Math.PI * 2;
      ring.push([gx + Math.cos(a) * 70, 0.3, gz + Math.sin(a) * 42]);
    }
    shadow.setAttribute("d", pathOf([ring], yaw));
    world.insertBefore(shadow, world.firstChild.nextSibling);

    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    IDS.forEach(function (id) {
      if (parts[id].op < 0.18) return;
      var part = parts[id];
      var geo = GEO[id];
      [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]].forEach(function (c) {
        var p = project({
          x: part.x + c[0] * geo.w,
          y: part.y + c[1] * geo.h,
          z: part.z + c[2] * geo.d
        }, yaw);
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
    });
    var bw = Math.max(30, maxX - minX);
    var bh = Math.max(30, maxY - minY);
    var w = scene.clientWidth || 640;
    var h = scene.clientHeight || 640;
    scene.setAttribute("viewBox", "0 0 " + w + " " + h);
    var fit = Math.min((w * 0.84) / bw, (h * 0.8) / bh);
    var ccx = (minX + maxX) / 2;
    var ccy = (minY + maxY) / 2;
    if (!cam.ready) {
      cam.s = fit; cam.cx = ccx; cam.cy = ccy; cam.ready = true;
    } else if (reduce) {
      cam.s = fit; cam.cx = ccx; cam.cy = ccy;
    } else {
      cam.s += (fit - cam.s) * 0.1;
      cam.cx += (ccx - cam.cx) * 0.1;
      cam.cy += (ccy - cam.cy) * 0.1;
    }
    var tx = w / 2 - cam.cx * cam.s;
    var ty = h / 2 - cam.cy * cam.s + 10;
    world.setAttribute("transform", "translate(" + tx.toFixed(1) + " " + ty.toFixed(1) + ") scale(" + cam.s.toFixed(3) + ")");
    return Math.abs(fit - cam.s) > 0.004 || Math.abs(ccx - cam.cx) > 0.6 || Math.abs(ccy - cam.cy) > 0.6;
  }

  var shown = null;
  var running = false;
  var lastStep = null;

  function damp(a, b, k) {
    var parts = {};
    IDS.forEach(function (id) {
      var p = a.parts[id], q = b.parts[id];
      parts[id] = {
        x: mix(p.x, q.x, k),
        y: mix(p.y, q.y, k),
        z: mix(p.z, q.z, k),
        op: mix(p.op, q.op, k)
      };
    });
    return {
      yaw: mix(a.yaw, b.yaw, k),
      labels: mix(a.labels, b.labels, k),
      cable: mix(a.cable || 0, b.cable || 0, k),
      mode: b.mode,
      parts: parts,
      pi: {
        x: mix(a.pi.x, b.pi.x, k),
        y: mix(a.pi.y, b.pi.y, k),
        z: mix(a.pi.z, b.pi.z, k),
        op: mix(a.pi.op, b.pi.op, k)
      },
      step: b.step,
      local: b.local,
      pose: b.pose
    };
  }

  function delta(a, b) {
    var d = Math.abs(a.yaw - b.yaw) * 40 + Math.abs((a.labels || 0) - (b.labels || 0));
    IDS.forEach(function (id) {
      var p = a.parts[id], q = b.parts[id];
      d += Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + Math.abs(p.z - q.z) + Math.abs(p.op - q.op) * 30;
    });
    return d;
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
        var on = link.dataset.target === step.id;
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      if (window.innerWidth <= 980) {
        var current = document.querySelector('.rail a[aria-current="true"]');
        if (current && current.parentNode) {
          var rail = current.parentNode;
          rail.scrollLeft = current.offsetLeft - rail.clientWidth / 2 + current.offsetWidth / 2;
        }
      }
    }
    if (captionEl) captionEl.textContent = hoverTitle || (step && step.dataset.caption) || "";
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? doc.scrollTop / max : 0) + ")";
    root.classList.toggle("scrolled", doc.scrollTop > 12);
    var frameLocal = state.pose === "frame" ? state.local : -1;
    var currentBeat = null;
    beats.forEach(function (beat) {
      if (frameLocal + 0.04 >= Number(beat.dataset.at)) currentBeat = beat;
    });
    beats.forEach(function (beat) { beat.classList.toggle("now", beat === currentBeat); });
  }

  function tick() {
    var goal = compute();
    var aim = reduce ? 0 : pointer.x * 0.5;
    pointerYaw += (aim - pointerYaw) * (reduce ? 1 : 0.14);
    if (!shown || reduce) shown = goal;
    else shown = damp(shown, goal, 0.16);
    var camMoving = paint(shown);
    ui(shown);
    if (!reduce && (delta(shown, goal) > 0.35 || camMoving || Math.abs(aim - pointerYaw) > 0.002)) {
      window.requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function kick() {
    if (!scene) return;
    if (reduce) {
      var goal = compute();
      shown = goal;
      paint(goal);
      ui(goal);
      return;
    }
    if (!running) {
      running = true;
      window.requestAnimationFrame(tick);
    }
  }

  document.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", function () { cam.ready = false; kick(); });
  root.classList.add("ready");
  kick();
})();
