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
      nameHint.textContent = "The black words in the commands follow these two names. Type the same ones into Imager.";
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
    button.setAttribute("aria-label", "Copy");
    button.addEventListener("click", function () {
      var code = button.closest(".snippet").querySelector("code");
      var text = code.innerText.replace(/\u00a0/g, " ").replace(/\n$/, "");
      var done = function () {
        button.classList.add("done");
        button.setAttribute("aria-label", "Copied");
        window.setTimeout(function () {
          button.classList.remove("done");
          button.setAttribute("aria-label", "Copy");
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
        button.setAttribute("aria-label", "Selected");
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
    frame: { w: FW, d: FD, h: 16, fill: "#f3e2c6", kind: "frame" },
    glass: { w: FW - FB * 2 - 2, d: FD - FB * 2 - 2, h: 1.1, fill: "#e7f2f8" },
    screen: { w: SW, d: SD, h: SH, fill: "#1b1d1c" },
    socket: { w: 50.8, d: 5.4, h: 2.2, fill: "#141414" },
    pi: { w: PW, d: PD, h: PH, fill: "#1f7a3a" },
    chip: { w: 14, d: 14, h: 1.15, fill: "#d5d8de" },
    header: { w: 50.8, d: 5.1, h: 2.5, fill: "#161616" },
    portHdmi: { w: 7.5, d: 3.2, h: 3.1, fill: "#1a1a1a" },
    portUsb: { w: 6.6, d: 3.3, h: 2.5, fill: "#1a1a1a" },
    portPwr: { w: 6.6, d: 3.3, h: 2.5, fill: "#1a1a1a" },
    foam: { w: FOAM.w, d: FOAM.d, h: FOAM.h, fill: "#242424", hole: true },
    back: { w: BACK.w, d: BACK.d, h: BACK.h, fill: "#f3efe6", hole: true },
    tabL: { w: 3, d: 14, h: 11, fill: "#c5c9cf" },
    tabR: { w: 3, d: 14, h: 11, fill: "#c5c9cf" },
    card: { w: 15, d: 11, h: 1, fill: "#1a1a1a" },
    wood: { w: 112, d: 74, h: 9, fill: "#c4894a" },
    block: { w: 36, d: 11, h: 3, fill: "#f0d7ae" },
    hammerH: { w: 6.5, d: 6.5, h: 26, fill: "#b5834a" },
    hammerA: { w: 34, d: 12, h: 10, fill: "#e2e5eb" },
    phone: { w: 34, d: 6.5, h: 68, fill: "#161616" },
    psu: { w: 28, d: 20, h: 30, fill: "#fbfbfb" }
  };

  var IDS = Object.keys(GEO);
  var GOTO = {
    frame: "start", glass: "frame",
    screen: "stripes", socket: "join", pi: "pins", chip: "pins", header: "pins",
    portHdmi: "pins", portUsb: "join", portPwr: "connect",
    wood: "pins", block: "pins", hammerA: "pins", hammerH: "pins",
    card: "card", foam: "pieces", back: "frame", tabL: "frame", tabR: "frame",
    phone: "phone", psu: "connect"
  };
  var TITLES = {
    frame: "The birch frame",
    glass: "The glass sits in the rebate. The drawing is not a cutting template.",
    screen: "The Inky screen. It may already show a picture.",
    socket: "The socket on the screen. The long pins press in here.",
    pi: "Raspberry Pi Zero 2 W. Metal cover facing up.",
    chip: "The metal cover faces up.",
    header: "Hammer header. Two rows, long pins pointing up.",
    portHdmi: "Mini HDMI. Not used for this frame.",
    portUsb: "The data socket. Not the one for power.",
    portPwr: "Power. The lead goes in the socket marked PWR.",
    foam: "Black foam, with a hole a little larger than the Pi.",
    back: "The back board. The Pi is meant to poke through.",
    tabL: "Metal tabs. Fold these down last.",
    tabR: "Metal tabs. Fold these down last.",
    card: "The memory card. Blank until Imager writes it.",
    wood: "A firm bit of wood under the Pi.",
    block: "A scrap on the pin tips, so the hammer never hits the metal.",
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
    return {
      frame: { x: 0, y: 0, z: 0, op: 1 },
      screen: {
        x: screenX - L.screen * 48,
        y: 10 + L.screen * 102,
        z: screenZ,
        op: 1
      },
      pi: {
        x: piX - L.pi * 102,
        y: 3 + L.pi * 186,
        z: piZ,
        op: 1
      },
      foam: {
        x: (FW - FOAM.w) / 2 - L.foam * 22,
        y: 1.6 + L.foam * 268,
        z: (FD - FOAM.d) / 2,
        op: 1
      },
      back: {
        x: (FW - BACK.w) / 2 - L.back * 70,
        y: 0.5 + L.back * 358,
        z: (FD - BACK.d) / 2,
        op: 1
      }
    };
  }

  function sceneFace(pose) {
    return pose === "intro" || pose === "stripes" || pose === "photo" || pose === "phone" || pose === "stuck" || pose === "copies"
      ? "front" : "back";
  }

  function blank() {
    var part = { x: 0, y: 0, z: 0, op: 0 };
    var s = {
      yaw: 0, pitch: 0, labels: 0, mode: "photo", face: "back",
      headerGap: 0, cardNudge: 0, cardOp: 0, cable: 0,
      phoneOp: 0, hammerOp: 0, woodOp: 0, bob: 0
    };
    IDS.forEach(function (id) { s[id] = { x: 0, y: 0, z: 0, op: 0 }; });
    s.frame = { x: part.x, y: 0, z: 0, op: 1 };
    return s;
  }

  function finish(s) {
    var f = s.frame;
    s.frame = { x: f.x, y: f.y, z: f.z, op: f.op };
    s.glass = {
      x: f.x + FB + 1,
      y: f.y + 1.5,
      z: f.z + FB + 1,
      op: f.op > 0.04 ? Math.min(0.78, f.op) : 0
    };
    s.header = {
      x: s.pi.x + 7,
      y: s.pi.y + PH + (s.headerGap || 0),
      z: s.pi.z + 2.2,
      op: s.pi.op
    };
    s.chip = { x: s.pi.x + 30, y: s.pi.y + PH, z: s.pi.z + 10, op: s.pi.op };
    var zEdge = s.pi.z + PD - 1.2;
    s.portHdmi = { x: s.pi.x + 2, y: s.pi.y + 1.4, z: zEdge, op: s.pi.op };
    s.portUsb = { x: s.pi.x + 15, y: s.pi.y + 1.7, z: zEdge, op: s.pi.op };
    s.portPwr = { x: s.pi.x + 28, y: s.pi.y + 1.7, z: zEdge, op: s.pi.op };
    s.card = {
      x: s.pi.x - 5 + (s.cardNudge || 0),
      y: s.pi.y + 2.1,
      z: s.pi.z + 11,
      op: s.cardOp || 0
    };
    s.socket = {
      x: s.screen.x + (piX - screenX) + 7,
      y: s.screen.y + SH,
      z: s.screen.z + (piZ - screenZ) + 2.2,
      op: s.pi.op > 0.25 ? s.screen.op : 0
    };
    s.tabL = { x: s.back.x - 1, y: s.back.y + 0.3, z: s.back.z + 30, op: s.back.op };
    s.tabR = { x: s.back.x + BACK.w - 2, y: s.back.y + 0.3, z: s.back.z + 30, op: s.back.op };
    s.wood = { x: s.pi.x - 36, y: 0, z: s.pi.z - 24, op: s.woodOp || 0 };
    var pinTop = s.header.y + GEO.header.h + 8.4;
    s.block = {
      x: s.header.x + 7,
      y: pinTop,
      z: s.header.z - 2.6,
      op: s.hammerOp || 0
    };
    var bob = s.bob || 0;
    s.hammerA = {
      x: s.block.x - 2,
      y: s.block.y + GEO.block.h + bob,
      z: s.block.z + 0.2,
      op: s.hammerOp || 0
    };
    s.hammerH = {
      x: s.hammerA.x + 14,
      y: s.hammerA.y + GEO.hammerA.h - 1,
      z: s.hammerA.z + 2.6,
      op: s.hammerOp || 0
    };
    var phoneFlip = (s.pitch || 0) > Math.PI / 2;
    s.phone = {
      x: f.x - 74,
      y: phoneFlip ? -GEO.phone.h : 0,
      z: f.z + 18,
      op: s.phoneOp || 0
    };
    s.psu = {
      x: s.pi.x + PW + 28,
      y: 0,
      z: s.pi.z + 4,
      op: Math.max(s.cable || 0, s.psuOp || 0)
    };
    var packed = {
      yaw: s.yaw, pitch: s.pitch || 0, labels: s.labels || 0, mode: s.mode, face: s.face || "back", cable: s.cable || 0, parts: {}
    };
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
      var seat = ease(Math.min(1, t / 0.72));
      s = adopt(0);
      s.frame.op = 0;
      s.screen.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.pi = { x: 88, y: 10, z: 64, op: 1 };
      s.headerGap = 22 * (1 - seat);
      s.woodOp = 1;
      s.hammerOp = seat > 0.9 ? 0 : 1;
      s.bob = reduce ? 0 : Math.sin(t * Math.PI * 5) * (1 - seat) * 4.5;
      s.yaw = 0.08;
      s.mode = "blank";
    } else if (name === "join") {
      var u = ease(clamp((t - 0.04) / 0.78));
      var lifted = layout(0.78);
      var home = layout(0);
      s = adopt(0);
      s.pi = {
        x: mix(lifted.pi.x, home.pi.x, u),
        y: mix(lifted.pi.y, home.screen.y + SH + 0.4, u),
        z: mix(lifted.pi.z, home.pi.z, u),
        op: 1
      };
      s.frame.op = mix(0.28, 1, u);
      s.screen.op = 1;
      s.foam.op = 0;
      s.back.op = 0;
      s.yaw = mix(0.42, -0.08, u);
      s.mode = "photo";
    } else if (name === "card") {
      s = adopt(0);
      s.frame.op = 0;
      s.screen.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.pi = { x: 96, y: 8, z: 68, op: 1 };
      s.cardNudge = mix(-32, 0, ease(clamp(t / 0.58)));
      s.cardOp = 1;
      s.yaw = 0.42;
      s.mode = "blank";
    } else if (name === "connect") {
      s = adopt(0);
      s.frame.op = 0;
      s.screen.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.pi = { x: 84, y: 8, z: 72, op: 1 };
      s.cardOp = 0.9;
      s.psuOp = 1;
      s.cable = ease(clamp((t - 0.06) / 0.42));
      s.yaw = 0.5;
      s.mode = "blank";
    } else if (name === "frame") {
      var seq = {
        screen: 1 - ramp(t, 0.02, 0.26),
        pi: 1 - ramp(t, 0.2, 0.46),
        foam: 1 - ramp(t, 0.42, 0.68),
        back: 1 - ramp(t, 0.64, 0.92)
      };
      s = adopt(seq);
      s.labels = Math.max(seq.screen * 0.2, seq.back);
      s.yaw = mix(-0.2, 0.28, t);
      s.mode = "photo";
    } else if (name === "pieces") {
      s = adopt({ screen: 0.2, pi: 0, foam: 1, back: 1 });
      s.screen.op = 0.22;
      s.pi.op = 0;
      s.labels = 0;
      s.mode = "blank";
      s.yaw = -0.48;
    } else if (name === "stripes") {
      s = adopt(0);
      s.pi.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.mode = "stripes";
      s.yaw = -0.18;
    } else if (name === "phone") {
      s = adopt(0);
      s.pi.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.frame.op = 0.9;
      s.phoneOp = Math.max(0.35, ease(clamp(t / 0.32)));
      s.yaw = 0.24;
      s.mode = "photo";
    } else if (name === "intro") {
      s = adopt(0);
      s.pi.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.yaw = mix(-0.42, 0.08, t);
      s.mode = "photo";
    } else if (name === "box") {
      s = adopt(1);
      s.labels = 1;
      s.yaw = -0.46;
      s.mode = "blank";
    } else if (name === "library") {
      s = adopt(0.22);
      s.foam.op = 0;
      s.back.op = 0;
      s.cardOp = 0.35;
      s.yaw = -0.22;
      s.mode = "photo";
    } else if (name === "stuck") {
      s = adopt(0);
      s.pi.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.yaw = 0.08;
      s.mode = "photo";
    } else {
      s = adopt(0);
      s.pi.op = 0;
      s.foam.op = 0;
      s.back.op = 0;
      s.yaw = name === "copies" ? 0.16 : -0.06;
      s.mode = "photo";
    }
    s.face = sceneFace(name);
    s.pitch = s.face === "front" ? Math.PI : 0;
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
      pitch: mix(a.pitch || 0, b.pitch || 0, t),
      labels: mix(a.labels, b.labels, t),
      cable: mix(a.cable, b.cable, t),
      mode: t < 0.5 ? a.mode : b.mode,
      face: mix(a.pitch || 0, b.pitch || 0, t) > Math.PI / 2 ? "front" : "back",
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
    var nextFace = next ? pose(next.pose, 0).face : null;
    var blend = next && pose(cur.pose, 1).face !== nextFace ? 0.46 : BLEND;
    if (next && local > 1 - blend) {
      var u = ease((local - (1 - blend)) / blend);
      sceneState = mixScene(pose(cur.pose, 1), pose(next.pose, 0), u);
      shownLocal = 1;
    } else {
      shownLocal = clamp(local / (1 - blend));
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
  var viewPitch = 0;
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
    var cp = Math.cos(viewPitch), sp = Math.sin(viewPitch);
    var zc = z - CZ;
    var yc = p.y - 8;
    var y2 = 8 + yc * cp - zc * sp;
    var z2 = CZ + yc * sp + zc * cp;
    var sx = (x - z2) * Math.cos(ANG);
    var sy = (x + z2) * Math.sin(ANG) - y2;
    var away = -((x + z2) * 0.22) - y2 * 0.08;
    var persp = 640 / (640 + away);
    return { x: sx * persp, y: sy * persp, depth: away };
  }

  function towardCamera(nx, ny, nz, yaw) {
    var c = Math.cos(yaw), s = Math.sin(yaw);
    var rx = nx * c + nz * s;
    var rz = -nx * s + nz * c;
    var cp = Math.cos(viewPitch), sp = Math.sin(viewPitch);
    var ry2 = ny * cp - rz * sp;
    var rz2 = ny * sp + rz * cp;
    return rx + ry2 + rz2 > 0.02;
  }

  function topFacesCamera(part, geo, yaw) {
    return towardCamera(0, 1, 0, yaw);
  }

  function rotNormal(nx, nz, yaw) {
    var c = Math.cos(yaw), s = Math.sin(yaw);
    return { rx: nx * c + nz * s, rz: -nx * s + nz * c };
  }

  function faceLit(nx, nz, yaw) {
    var r = rotNormal(nx, nz, yaw);
    return r.rx + r.rz > 0;
  }

  function paintSort(part, geo, yaw) {
    var mid = project({
      x: part.x + geo.w * 0.5,
      y: part.y + geo.h * 0.5,
      z: part.z + geo.d * 0.5
    }, yaw);
    return -mid.depth;
  }

  function boxFace(part, geo, which) {
    var x0 = part.x, x1 = part.x + geo.w, y0 = part.y, y1 = part.y + geo.h, z0 = part.z, z1 = part.z + geo.d;
    if (which === "px") return [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]];
    if (which === "nx") return [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]];
    if (which === "pz") return [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    return [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]];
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

  var LOGO_BOX = { x: 0, y: 0, w: 806, h: 806 };

  function makeMark() {
    var image = el("image", { class: "logo-decal" });
    image.setAttribute("href", "images/logo.png");
    image.setAttributeNS("http://www.w3.org/1999/xlink", "href", "images/logo.png");
    image.setAttribute("width", "806");
    image.setAttribute("height", "806");
    image.setAttribute("preserveAspectRatio", "xMidYMid meet");
    return image;
  }

  function buildParts() {
    IDS.forEach(function (id) {
      var g = el("g");
      g.dataset.part = id;
      if (GOTO[id]) g.dataset.goto = GOTO[id];
      var sideNX = el("path", { class: "solid" });
      var sideNZ = el("path", { class: "solid" });
      var sideX = el("path", { class: "solid" });
      var sideZ = el("path", { class: "solid" });
      var bottom = el("path", { class: "solid" });
      var top = el("path", { class: "solid" });
      g.appendChild(sideNX);
      g.appendChild(sideNZ);
      g.appendChild(sideX);
      g.appendChild(sideZ);
      g.appendChild(bottom);
      g.appendChild(top);
      var node = { g: g, sideNX: sideNX, sideNZ: sideNZ, sideX: sideX, sideZ: sideZ, bottom: bottom, top: top, decals: [] };
      if (id === "screen") {
        node.panel = el("path", { class: "art" });
        g.appendChild(node.panel);
        node.stripes = makeArt(g, 6);
      }
      if (id === "frame") {
        node.innerNX = el("path", { class: "solid" });
        node.innerX = el("path", { class: "solid" });
        node.innerNZ = el("path", { class: "solid" });
        node.innerZ = el("path", { class: "solid" });
        g.appendChild(node.innerNX);
        g.appendChild(node.innerX);
        g.appendChild(node.innerNZ);
        g.appendChild(node.innerZ);
      }
      if (id === "screen" || id === "phone") {
        node.mark = makeMark();
        g.appendChild(node.mark);
      } else if (id === "header") {
        node.pinPath = el("path", { class: "pin" });
        g.appendChild(node.pinPath);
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
      var line = el("line", { class: "leader" });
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

  function polyUVFront(part, geo, points) {
    var z = part.z;
    return [points.map(function (pt) {
      return [part.x + pt[0] * geo.w, part.y + pt[1] * geo.h, z];
    })];
  }

  function takeDecals(node, count) {
    while (node.decals.length < count) {
      var path = el("path", { class: "art" });
      node.g.appendChild(path);
      node.decals.push(path);
    }
    for (var i = count; i < node.decals.length; i++) node.decals[i].style.display = "none";
    return node.decals;
  }

  function paintFill(path, rings, yaw, fill) {
    path.setAttribute("d", pathOf(rings, yaw));
    path.setAttribute("fill", fill);
    path.setAttribute("stroke", "none");
    path.setAttribute("class", "art");
    path.style.display = "";
  }

  function paintLines(path, strips, yaw, colour, dash) {
    var d = strips.map(function (points) {
      return points.map(function (pt, index) {
        var p = project({ x: pt[0], y: pt[1], z: pt[2] }, yaw);
        return (index ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1);
      }).join("");
    }).join("");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", colour);
    path.setAttribute("stroke-dasharray", dash || "");
    path.setAttribute("class", "art edge");
    path.style.display = "";
  }

  function disk(y, x, z, r) {
    var pts = [];
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2;
      pts.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]);
    }
    return pts;
  }

  function topRect(part, geo, x, z, w, d) {
    var y = part.y + geo.h + 0.5;
    return [[
      [part.x + x, y, part.z + z],
      [part.x + x + w, y, part.z + z],
      [part.x + x + w, y, part.z + z + d],
      [part.x + x, y, part.z + z + d]
    ]];
  }

  function placeMark(image, p00, p10, p01, show) {
    if (!image) return;
    if (!show) {
      image.style.display = "none";
      return;
    }
    var a = (p10.x - p00.x) / LOGO_BOX.w;
    var b = (p10.y - p00.y) / LOGO_BOX.w;
    var c = (p01.x - p00.x) / LOGO_BOX.h;
    var d = (p01.y - p00.y) / LOGO_BOX.h;
    var e = p00.x - a * LOGO_BOX.x - c * LOGO_BOX.y;
    var f = p00.y - b * LOGO_BOX.x - d * LOGO_BOX.y;
    image.style.display = "";
    image.setAttribute("transform", "matrix(" + [a, b, c, d, e, f].map(function (n) {
      return n.toFixed(3);
    }).join(" ") + ")");
  }

  function placeOnTop(image, part, geo, yaw, u0, v0, u1, v1, show) {
    var y = part.y + geo.h + 0.75;
    function at(u, v) {
      return project({ x: part.x + u * geo.w, y: y, z: part.z + v * geo.d }, yaw);
    }
    placeMark(image, at(u0, v0), at(u1, v0), at(u0, v1), show);
  }

  function placeOnBottom(image, part, geo, yaw, u0, v0, u1, v1, show) {
    var y = part.y - 0.45;
    function at(u, v) {
      return project({ x: part.x + u * geo.w, y: y, z: part.z + v * geo.d }, yaw);
    }
    placeMark(image, at(u0, v1), at(u1, v1), at(u0, v0), show);
  }

  function polyUVBottom(part, geo, points) {
    var y = part.y - 0.3;
    return [points.map(function (pt) {
      return [part.x + pt[0] * geo.w, y, part.z + (1 - pt[1]) * geo.d];
    })];
  }

  function placeOnFront(image, part, geo, yaw, u0, v0, u1, v1, show) {
    var z = part.z - 0.35;
    function at(u, v) {
      return project({ x: part.x + u * geo.w, y: part.y + v * geo.h, z: z }, yaw);
    }
    placeMark(image, at(u0, v0), at(u1, v0), at(u0, v1), show);
  }

  function placeOnPhone(image, part, geo, yaw, show) {
    var z = towardCamera(0, 0, 1, yaw) ? part.z + geo.d + 0.4 : part.z - 0.4;
    var yA = part.y;
    var yB = part.y + geo.h;
    var midA = project({ x: part.x + geo.w / 2, y: yA, z: z }, yaw);
    var midB = project({ x: part.x + geo.w / 2, y: yB, z: z }, yaw);
    var yTop = midA.y <= midB.y ? yA : yB;
    var yBot = midA.y <= midB.y ? yB : yA;
    var xA = part.x;
    var xB = part.x + geo.w;
    var leftProbe = project({ x: xA, y: yTop, z: z }, yaw);
    var rightProbe = project({ x: xB, y: yTop, z: z }, yaw);
    var xLeft = leftProbe.x <= rightProbe.x ? xA : xB;
    var xRight = leftProbe.x <= rightProbe.x ? xB : xA;
    var side = Math.min(geo.w * 0.72, geo.h * 0.42);
    var inset = (geo.w - side) / 2;
    var x0 = xLeft + (xRight - xLeft) * (inset / geo.w);
    var x1 = xLeft + (xRight - xLeft) * ((inset + side) / geo.w);
    var yLogoTop = yTop + (yBot - yTop) * 0.22;
    var yLogoBot = yLogoTop + (yBot - yTop) * (side / geo.h);
    placeMark(
      image,
      project({ x: x0, y: yLogoTop, z: z }, yaw),
      project({ x: x1, y: yLogoTop, z: z }, yaw),
      project({ x: x0, y: yLogoBot, z: z }, yaw),
      show
    );
    if (image && show) image.parentNode.appendChild(image);
  }

  function paintDetails(id, part, geo, yaw, state, node, parts) {
    var y = part.y + geo.h + 0.45;
    if (id === "screen" && state.face === "front" && !topFacesCamera(part, geo, yaw)) {
      return;
    }
    if (id === "frame") {
      var strips = [];
      y = topFacesCamera(part, geo, yaw) ? part.y + geo.h + 0.45 : part.y - 0.35;
      var x0 = part.x, x1 = part.x + geo.w, z0 = part.z, z1 = part.z + geo.d;
      strips.push([
        [x0 + FB, y, z0 + FB],
        [x1 - FB, y, z0 + FB],
        [x1 - FB, y, z1 - FB],
        [x0 + FB, y, z1 - FB],
        [x0 + FB, y, z0 + FB]
      ]);
      for (var g = 1; g <= 4; g++) {
        var wobble = (g % 2) * 1.2;
        var gz = z0 + g * FB / 5;
        strips.push([
          [x0 + 5, y, gz],
          [x0 + geo.w * 0.38, y, gz + wobble],
          [x0 + geo.w * 0.7, y, gz - wobble * 0.5],
          [x1 - 5, y, gz]
        ]);
        var gzN = z1 - g * FB / 5;
        strips.push([
          [x0 + 5, y, gzN],
          [x0 + geo.w * 0.4, y, gzN - wobble],
          [x1 - 5, y, gzN]
        ]);
      }
      for (var n = 1; n <= 3; n++) {
        var gx = x0 + n * FB / 4;
        strips.push([[gx, y, z0 + FB + 3], [gx + ((n % 2) ? 0.8 : -0.6), y, z1 - FB - 3]]);
        var gxE = x1 - n * FB / 4;
        strips.push([[gxE, y, z0 + FB + 3], [gxE + ((n % 2) ? -0.7 : 0.5), y, z1 - FB - 3]]);
      }
      paintLines(takeDecals(node, 1)[0], strips, yaw, "#a67c52");
      return;
    }
    if (id === "pi") {
      var dec = takeDecals(node, 8);
      var holes = [];
      for (var row = 0; row < 2; row++) {
        for (var i = 0; i < 20; i++) {
          holes.push(disk(y, part.x + 8.27 + i * 2.54, part.z + 3.5 + row * 2.54, 0.62));
        }
      }
      paintFill(dec[0], holes, yaw, "#0d2416");
      paintFill(dec[1], topRect(part, geo, 1.2, 12.5, 4.2, 8.5), yaw, "#1a1a1a");
      paintFill(dec[2], topRect(part, geo, 22, 12, 16, 12), yaw, "#c5c9d0");
      paintFill(dec[3], topRect(part, geo, 40.5, 13.5, 9, 7), yaw, "#2a2a2a");
      paintFill(dec[4], topRect(part, geo, 52, 11, 6.5, 8), yaw, "#d7c27a");
      paintFill(dec[5], topRect(part, geo, geo.w - 3.2, 12, 2.4, 7), yaw, "#111");
      paintLines(dec[6], [
        [[part.x + 8, y, part.z + 12], [part.x + 20, y, part.z + 12]],
        [[part.x + 8, y, part.z + 15], [part.x + 18, y, part.z + 15]],
        [[part.x + 24, y, part.z + 26], [part.x + 48, y, part.z + 26]],
        [[part.x + 40, y, part.z + 22], [part.x + 40, y, part.z + 26]],
        [[part.x + 5, y, part.z + 27.2], [part.x + geo.w - 5, y, part.z + 27.2]],
        [[part.x + 26, y, part.z + 16], [part.x + 34, y, part.z + 16]],
        [[part.x + 26, y, part.z + 19], [part.x + 34, y, part.z + 19]]
      ], yaw, "rgba(232, 214, 150, 0.85)");
      paintLines(dec[7], [[
        [part.x + 1.4, y, part.z + 1.4],
        [part.x + geo.w - 1.4, y, part.z + 1.4],
        [part.x + geo.w - 1.4, y, part.z + geo.d - 1.4],
        [part.x + 1.4, y, part.z + geo.d - 1.4],
        [part.x + 1.4, y, part.z + 1.4]
      ]], yaw, "rgba(255,255,255,0.55)");
      return;
    }
    if (id === "screen") {
      var lifted = parts.pi.op > 0.45 && parts.pi.y > part.y + geo.h + 6;
      var decs = takeDecals(node, 5);
      var buttons = [];
      for (var b = 0; b < 4; b++) buttons.push(disk(y, part.x + 10, part.z + 22 + b * 18, 3.2));
      paintFill(decs[0], buttons, yaw, "#2c2c2c");
      var holesInk = [
        disk(y, part.x + 8, part.z + 8, 1.5),
        disk(y, part.x + geo.w - 8, part.z + 8, 1.5),
        disk(y, part.x + 8, part.z + geo.d - 8, 1.5),
        disk(y, part.x + geo.w - 8, part.z + geo.d - 8, 1.5)
      ];
      paintFill(decs[1], holesInk, yaw, "#0c0c0c");
      paintFill(decs[2], topRect(part, geo, geo.w * 0.38, 3.2, 28, 4.2), yaw, "#c6a15a");
      var footX = (piX - screenX);
      var footZ = (piZ - screenZ);
      paintLines(decs[3], [[
        [part.x + footX, y, part.z + footZ],
        [part.x + footX + PW, y, part.z + footZ],
        [part.x + footX + PW, y, part.z + footZ + PD],
        [part.x + footX, y, part.z + footZ + PD],
        [part.x + footX, y, part.z + footZ]
      ]], yaw, lifted ? "#d7264a" : "rgba(255,255,255,0.55)", lifted ? "3 2" : "");
      paintLines(decs[4], [
        [[part.x + 18, y, part.z + 16], [part.x + 36, y, part.z + 16]],
        [[part.x + 18, y, part.z + 20], [part.x + 48, y, part.z + 20]],
        [[part.x + footX + 8, y, part.z + footZ + 8], [part.x + footX + 22, y, part.z + footZ + 8]],
        [[part.x + 16, y, part.z + geo.d - 14], [part.x + geo.w - 16, y, part.z + geo.d - 14]]
      ], yaw, "rgba(255,255,255,0.38)");
      return;
    }
    if (id === "foam") {
      var specks = [];
      for (var s = 0; s < 18; s++) {
        specks.push(disk(y, part.x + 10 + (s * 17) % (geo.w - 20), part.z + 8 + (s * 11) % (geo.d - 16), 0.7));
      }
      paintFill(takeDecals(node, 1)[0], specks, yaw, "#3a3a3a");
      return;
    }
    if (id === "glass") {
      paintLines(takeDecals(node, 1)[0], [[
        [part.x + 8, y, part.z + 10],
        [part.x + 28, y, part.z + geo.d - 12]
      ]], yaw, "rgba(255,255,255,0.7)");
      return;
    }
    if (id === "wood" || id === "block") {
      var lines = [];
      var rows = id === "wood" ? 5 : 2;
      for (var r = 1; r <= rows; r++) {
        lines.push([
          [part.x + 4, y, part.z + r * geo.d / (rows + 1)],
          [part.x + geo.w - 4, y, part.z + r * geo.d / (rows + 1)]
        ]);
      }
      paintLines(takeDecals(node, 1)[0], lines, yaw, "rgba(120,72,32,0.45)");
      return;
    }
    if (id === "card") {
      var pads = [];
      for (var c = 0; c < 8; c++) pads.push(topRect(part, geo, 0.8, 1.1 + c * 1.15, 2.5, 0.72)[0]);
      paintFill(takeDecals(node, 1)[0], pads, yaw, "#e1b15a");
      return;
    }
    if (id === "back") {
      var slot = topRect(part, geo, geo.w * 0.5 - 10, 12, 20, 4);
      paintFill(takeDecals(node, 1)[0], slot, yaw, "#ddd6c8");
      return;
    }
    if (id === "psu") {
      var pins = [
        disk(y, part.x + 8, part.z + 6, 1.5),
        disk(y, part.x + 8, part.z + 14, 1.5),
        disk(y, part.x + 18, part.z + 10, 1.7)
      ];
      paintFill(takeDecals(node, 1)[0], pins, yaw, "#2a2a2a");
      return;
    }
    if (id === "chip") {
      paintLines(takeDecals(node, 1)[0], [[
        [part.x + 2, y, part.z + 2],
        [part.x + geo.w - 2, y, part.z + 2],
        [part.x + geo.w - 2, y, part.z + geo.d - 2],
        [part.x + 2, y, part.z + geo.d - 2],
        [part.x + 2, y, part.z + 2]
      ]], yaw, "#9aa0a8");
      return;
    }
    if (id === "hammerA") {
      paintLines(takeDecals(node, 1)[0], [[
        [part.x + 8, y, part.z + 1],
        [part.x + 8, y, part.z + geo.d - 1]
      ]], yaw, "#9aa0a8");
      return;
    }
    if (node.decals.length) takeDecals(node, 0);
  }

  function paint(state) {
    if (!scene) return;
    var yaw = state.yaw + pointerYaw;
    viewPitch = state.pitch || 0;
    var parts = state.parts;
    gridLines.forEach(function (item) {
      var a = project(item.a, yaw), b = project(item.b, yaw);
      item.line.setAttribute("x1", a.x.toFixed(1));
      item.line.setAttribute("y1", a.y.toFixed(1));
      item.line.setAttribute("x2", b.x.toFixed(1));
      item.line.setAttribute("y2", b.y.toFixed(1));
    });

    var order = IDS.slice().sort(function (a, b) {
      return paintSort(parts[a], GEO[a], yaw) - paintSort(parts[b], GEO[b], yaw);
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
      var ringsTop = id === "card"
        ? [[
          [part.x, y1, part.z],
          [part.x + geo.w - 3.2, y1, part.z],
          [part.x + geo.w, y1, part.z + 3.2],
          [part.x + geo.w, y1, part.z + geo.d],
          [part.x, y1, part.z + geo.d]
        ]]
        : [[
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
      var topFill = geo.fill;
      if (id === "portPwr" && state.cable > 0.15) topFill = "#d7264a";
      if (id === "screen") topFill = "#1a1c1b";

      function drawSide(path, which, shadeAmt) {
        var nx = 0, nz = 0;
        if (which === "px") nx = 1;
        else if (which === "nx") nx = -1;
        else if (which === "pz") nz = 1;
        else nz = -1;
        if (!towardCamera(nx, 0, nz, yaw)) {
          path.style.display = "none";
          return;
        }
        path.style.display = "";
        path.setAttribute("d", pathOf([boxFace(part, geo, which)], yaw));
        path.setAttribute("fill", shade(geo.fill, shadeAmt));
      }

      drawSide(node.sideX, "px", -36);
      drawSide(node.sideNX, "nx", -28);
      drawSide(node.sideZ, "pz", -18);
      drawSide(node.sideNZ, "nz", -24);
      var ringsBottom = [[
        [part.x, part.y, part.z],
        [part.x, part.y, part.z + geo.d],
        [part.x + geo.w, part.y, part.z + geo.d],
        [part.x + geo.w, part.y, part.z]
      ]];
      if (id === "frame") {
        var ix0 = part.x + FB, ix1 = part.x + geo.w - FB;
        var iz0 = part.z + FB, iz1 = part.z + geo.d - FB;
        var fy0 = part.y, fy1 = part.y + geo.h;
        function drawInner(path, nx, nz, ring, shadeAmt) {
          if (!towardCamera(nx, 0, nz, yaw)) {
            path.style.display = "none";
            return;
          }
          path.style.display = "";
          path.setAttribute("d", pathOf([ring], yaw));
          path.setAttribute("fill", shade(geo.fill, shadeAmt));
        }
        drawInner(node.innerZ, 0, 1, [[ix0, fy0, iz0], [ix1, fy0, iz0], [ix1, fy1, iz0], [ix0, fy1, iz0]], -42);
        drawInner(node.innerNZ, 0, -1, [[ix1, fy0, iz1], [ix0, fy0, iz1], [ix0, fy1, iz1], [ix1, fy1, iz1]], -34);
        drawInner(node.innerX, 1, 0, [[ix0, fy0, iz1], [ix0, fy0, iz0], [ix0, fy1, iz0], [ix0, fy1, iz1]], -48);
        drawInner(node.innerNX, -1, 0, [[ix1, fy0, iz0], [ix1, fy0, iz1], [ix1, fy1, iz1], [ix1, fy1, iz0]], -40);
        ringsTop = [[
          [part.x, y1, part.z],
          [part.x + geo.w, y1, part.z],
          [part.x + geo.w, y1, part.z + geo.d],
          [part.x, y1, part.z + geo.d]
        ], [
          [ix0, y1, iz0],
          [ix0, y1, iz1],
          [ix1, y1, iz1],
          [ix1, y1, iz0]
        ]];
        ringsBottom = [[
          [part.x, part.y, part.z],
          [part.x, part.y, part.z + geo.d],
          [part.x + geo.w, part.y, part.z + geo.d],
          [part.x + geo.w, part.y, part.z]
        ], [
          [ix0, part.y, iz0],
          [ix1, part.y, iz0],
          [ix1, part.y, iz1],
          [ix0, part.y, iz1]
        ]];
        node.top.setAttribute("fill-rule", "evenodd");
        node.bottom.setAttribute("fill-rule", "evenodd");
      }
      var showTop = towardCamera(0, 1, 0, yaw);
      var showBottom = towardCamera(0, -1, 0, yaw);
      node.top.style.display = showTop ? "" : "none";
      node.bottom.style.display = showBottom ? "" : "none";
      if (showTop) {
        node.top.setAttribute("d", pathOf(ringsTop, yaw));
        node.top.setAttribute("fill", topFill);
        node.top.setAttribute("fill-opacity", id === "glass" ? "0.22" : "1");
      }
      if (showBottom) {
        node.bottom.setAttribute("d", pathOf(ringsBottom, yaw));
        node.bottom.setAttribute("fill", id === "screen" ? "#111315" : (id === "glass" ? "#e7f2f8" : shade(geo.fill, -16)));
        node.bottom.setAttribute("fill-opacity", id === "glass" ? "0.22" : "1");
      }
      world.appendChild(node.g);

      if (id === "screen") {
        var onFront = showBottom;
        var stripe = onFront && state.mode === "stripes";
        var photo = onFront && state.mode === "photo";
        var poly = polyUVBottom;
        setPath(node.panel, pathOf(poly(part, geo, [[0.08, 0.1], [0.92, 0.1], [0.92, 0.8], [0.08, 0.8]]), yaw), "#f7f5f2", stripe || photo);
        var colours = ["#1c1916", "#f7f5f2", "#d92b2b", "#f0c400", "#2f9e44", "#2f5bd7"];
        node.stripes.forEach(function (path, index) {
          var u0 = 0.1 + index * 0.136;
          var u1 = u0 + 0.136;
          setPath(path, pathOf(poly(part, geo, [[u0, 0.12], [u1, 0.12], [u1, 0.78], [u0, 0.78]]), yaw), colours[index], stripe);
        });
        if (!stripe && !photo) {
          setPath(node.panel, "", "#f7f5f2", false);
          node.stripes.forEach(function (path) { path.style.display = "none"; });
        }
        if (onFront) {
          placeOnBottom(node.mark, part, geo, yaw, 0.1, 0.22, 0.42, 0.68, photo);
        } else {
          node.mark.style.display = "none";
        }
        if (node.mark && photo) node.g.appendChild(node.mark);
      }
      if (id === "phone") placeOnPhone(node.mark, part, geo, yaw, part.op > 0.2);
      if (id === "header" && node.pinPath) {
        var piPart = parts.pi;
        var piTop = piPart.y + PH;
        var dPins = "";
        for (var row = 0; row < 2; row++) {
          for (var i = 0; i < 20; i++) {
            var px = part.x + 1.27 + i * 2.54;
            var pz = part.z + 1.3 + row * 2.54;
            var up0 = project({ x: px, y: y1, z: pz }, yaw);
            var up1 = project({ x: px, y: y1 + 8.4, z: pz }, yaw);
            dPins += "M" + up0.x.toFixed(1) + " " + up0.y.toFixed(1) + "L" + up1.x.toFixed(1) + " " + up1.y.toFixed(1);
            if (part.y > piTop + 0.6) {
              var dn0 = project({ x: px, y: piTop, z: pz }, yaw);
              var dn1 = project({ x: px, y: part.y, z: pz }, yaw);
              dPins += "M" + dn0.x.toFixed(1) + " " + dn0.y.toFixed(1) + "L" + dn1.x.toFixed(1) + " " + dn1.y.toFixed(1);
            }
          }
        }
        node.pinPath.setAttribute("d", dPins);
      }
      if (topFacesCamera(part, geo, yaw)) paintDetails(id, part, geo, yaw, state, node, parts);
      else if (id === "frame" && towardCamera(0, -1, 0, yaw)) paintDetails(id, part, geo, yaw, state, node, parts);
      else node.decals.forEach(function (path) { path.style.display = "none"; });
      if (node.mark && node.mark.style.display !== "none") node.g.appendChild(node.mark);
    });

    var anchor = [
      { id: "frame", lift: -1 },
      { id: "screen", lift: 48 },
      { id: "pi", lift: 90 },
      { id: "foam", lift: 150 },
      { id: "back", lift: 220 }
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

    var psu = parts.psu;
    var pwr = parts.portPwr;
    if (state.cable > 0.04 && psu.op > 0.05) {
      var plug = project({ x: pwr.x + GEO.portPwr.w * 0.5, y: pwr.y + 1.1, z: pwr.z + GEO.portPwr.d }, yaw);
      var mid = project({ x: (pwr.x + psu.x) * 0.5, y: 8, z: pwr.z + 12 }, yaw);
      var end = project({ x: psu.x + 6, y: psu.y + GEO.psu.h * 0.55, z: psu.z + 6 }, yaw);
      cable.setAttribute("d", "M" + plug.x.toFixed(1) + " " + plug.y.toFixed(1) + " L" + mid.x.toFixed(1) + " " + mid.y.toFixed(1) + " L" + end.x.toFixed(1) + " " + end.y.toFixed(1));
      cable.style.display = "";
      cable.style.opacity = String(state.cable);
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
      var extra = id === "header" ? 12 : 0;
      [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]].forEach(function (c) {
        var p = project({
          x: part.x + c[0] * geo.w,
          y: part.y + c[1] * (geo.h + extra),
          z: part.z + c[2] * geo.d
        }, yaw);
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
    });
    if (!isFinite(minX)) { minX = -20; maxX = 220; minY = -30; maxY = 180; }
    if (state.labels > 0.25) { maxX += 46; minY -= 22; }
    var bw = Math.max(24, maxX - minX);
    var bh = Math.max(24, maxY - minY);
    var w = scene.clientWidth || 640;
    var h = scene.clientHeight || 480;
    if (w < 80 || h < 80) return false;
    scene.setAttribute("viewBox", "0 0 " + w + " " + h);
    var fit = Math.min((w * 0.88) / bw, (h * 0.8) / bh);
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
      pitch: mix(a.pitch || 0, b.pitch || 0, Math.min(1, k * 0.2)),
      labels: mix(a.labels, b.labels, k),
      cable: mix(a.cable || 0, b.cable || 0, k),
      mode: b.mode,
      face: (a.pitch || 0) + ((b.pitch || 0) - (a.pitch || 0)) * Math.min(1, k * 0.2) > Math.PI / 2 ? "front" : "back",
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
    var d = Math.abs(a.yaw - b.yaw) * 40 + Math.abs((a.pitch || 0) - (b.pitch || 0)) * 80 + Math.abs((a.labels || 0) - (b.labels || 0));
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

  document.addEventListener("scroll", function () {
    if (hoverTitle) {
      hoverTitle = "";
      var hot = document.querySelector("#scene .hot");
      if (hot) hot.classList.remove("hot");
    }
    kick();
  }, { passive: true });
  window.addEventListener("resize", function () { cam.ready = false; kick(); });
  root.classList.add("ready");
  kick();
})();
