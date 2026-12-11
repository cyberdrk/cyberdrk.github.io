// Shared script for the v7 pages: dark mode, sea mode, section menu, heading typing, sea bubbles.
(function () {
  var root = document.querySelector(".pg");
  if (!root) return;
  var theme = document.querySelector(".theme");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Every visit starts in light mode with sea mode off. A choice lasts for the rest of the visit only.
  var dark = false;
  var sea = false;
  try {
    var saved = sessionStorage.getItem("v7-dark");
    if (saved === "1") dark = true;
    sea = sessionStorage.getItem("v7-sea") === "1";
  } catch (e) {}
  var btns = document.querySelectorAll("button.seabtn");
  var seaBtn = btns[0];
  var darkBtn = btns[1];
  var hello = document.querySelector("h1 .type");

  function isDark() {
    return dark;
  }
  function paint() {
    var dk = isDark();
    if (theme) theme.className = dk ? "theme theme-dark" : "theme";
    document.documentElement.setAttribute("data-theme", dk ? "dark" : "light");
    root.className = sea ? "pg sea-on" : "pg";
    if (darkBtn) {
      darkBtn.textContent = "Dark mode " + (dk ? "on" : "off");
      darkBtn.setAttribute("aria-pressed", dk ? "true" : "false");
    }
    if (seaBtn) {
      seaBtn.textContent = "Sea mode " + (sea ? "on" : "off");
      seaBtn.setAttribute("aria-pressed", sea ? "true" : "false");
    }
    if (hello) {
      var caret = hello.querySelector(".caret");
      hello.textContent = sea ? "Hello, I’m Dipti :)" : "Hi, I’m Dipti.";
      if (caret) hello.appendChild(caret);
    }
  }
  if (darkBtn)
    darkBtn.addEventListener("click", function () {
      dark = !isDark();
      try {
        sessionStorage.setItem("v7-dark", dark ? "1" : "0");
      } catch (e) {}
      paint();
    });
  if (seaBtn)
    seaBtn.addEventListener("click", function () {
      sea = !sea;
      try {
        sessionStorage.setItem("v7-sea", sea ? "1" : "0");
      } catch (e) {}
      paint();
    });
  paint();

  // In-page links scroll smoothly; the menu marks the section in view.
  var navs = document.querySelectorAll(".toc a");
  var ids = [];
  navs.forEach(function (a) {
    ids.push(a.getAttribute("href").slice(1));
  });
  function mark(id) {
    navs.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      a.className = on ? "on" : "";
      a.setAttribute("aria-current", on ? "location" : "false");
    });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      if (navs.length) mark(id);
      el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    });
  });
  if (navs.length) {
    var spy = function () {
      var cur = ids[0];
      ids.forEach(function (i) {
        var el = document.getElementById(i);
        if (el && el.getBoundingClientRect().top < 160) cur = i;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1];
      mark(cur);
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  // Section headings type in as they come into view.
  var heads = document.querySelectorAll(".h7");
  if (heads.length && !still && "IntersectionObserver" in window) {
    document.documentElement.classList.add("v7typing");
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("seen");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    heads.forEach(function (h) {
      io.observe(h);
    });
  }

  // Sea mode: tap for a few bubbles, hold for one big bubble.
  var layer = document.querySelector(".bub-layer");
  var t0 = 0;
  var held = null;
  var timer = null;
  var hx = 0;
  var hy = 0;
  function bubble(cls, x, y, s, delay, life) {
    var b = document.createElement("span");
    b.className = cls;
    b.style.cssText =
      "left:" +
      x +
      "px;top:" +
      y +
      "px;width:" +
      s +
      "px;height:" +
      s +
      "px;margin:" +
      -s / 2 +
      "px 0 0 " +
      -s / 2 +
      "px;animation-delay:" +
      delay +
      "s";
    layer.appendChild(b);
    setTimeout(function () {
      b.remove();
    }, life);
  }
  // While the pointer is held, one bubble grows under it. On release it floats away.
  var grow = null;
  function setSize(el, x, y, s) {
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = s + "px";
    el.style.height = s + "px";
    el.style.margin = -s / 2 + "px 0 0 " + -s / 2 + "px";
  }
  root.addEventListener("pointerdown", function (e) {
    if (!sea || !layer) return;
    if (e.target.closest("a, button, input, select, textarea, label, summary")) return;
    var r = root.getBoundingClientRect();
    hx = Math.round(e.clientX - r.left);
    hy = Math.round(e.clientY - r.top);
    t0 = Date.now();
    held = null;
    clearInterval(timer);
    timer = setInterval(function () {
      var h = Date.now() - t0;
      if (h <= 260) return;
      held = Math.round(Math.min(180, 24 + (h - 260) * 0.12));
      if (!grow) {
        grow = document.createElement("span");
        grow.className = "bub holding";
        layer.appendChild(grow);
      }
      setSize(grow, hx, hy, held);
    }, 30);
  });
  root.addEventListener("pointermove", function (e) {
    if (!grow) return;
    var r = root.getBoundingClientRect();
    hx = Math.round(e.clientX - r.left);
    hy = Math.round(e.clientY - r.top);
    setSize(grow, hx, hy, held);
  });
  function up() {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
    if (grow) {
      var g = grow;
      grow = null;
      g.className = "bub big";
      setTimeout(function () {
        g.remove();
      }, 7200);
    } else
      for (var i = 0; i < 6; i++) {
        var s = 8 + Math.round(Math.random() * 16);
        bubble("bub", Math.round(hx + (Math.random() - 0.5) * 50), Math.round(hy + (Math.random() - 0.5) * 20), s, (i * 0.08).toFixed(2), 3400);
      }
    held = null;
  }
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
    root.addEventListener(ev, up);
  });

  // Photo: hovering (or tapping) steps through the other photos.
  var photo = document.querySelector(".photo");
  if (photo) {
    var imgs = [photo.querySelector(".p1"), photo.querySelector(".p2"), photo.querySelector(".p3")].filter(Boolean);
    photo.classList.add("js");
    var step = 0;
    var cycle = null;
    var order = function () {
      return sea ? [imgs[1], imgs[0]].concat(imgs.slice(2)) : imgs;
    };
    var show = function () {
      var o = order();
      o.forEach(function (im, k) {
        im.style.opacity = k === step % o.length ? "1" : "0";
      });
    };
    var start = function () {
      if (cycle) return;
      step = 1;
      show();
      cycle = setInterval(function () {
        step++;
        if (step % order().length === 0) step++;
        show();
      }, 1800);
    };
    var stop = function () {
      clearInterval(cycle);
      cycle = null;
      step = 0;
      show();
    };
    photo.addEventListener("mouseenter", start);
    photo.addEventListener("mouseleave", stop);
    photo.addEventListener("click", function () {
      if (cycle) return;
      step++;
      show();
    });
    if (seaBtn) seaBtn.addEventListener("click", stop);
    show();
  }

  // Sea mode button shimmers until a visitor first tries it.
  if (seaBtn) {
    var tried = false;
    try {
      tried = sessionStorage.getItem("v7-sea-tried") === "1";
    } catch (e) {}
    if (!tried && !sea) seaBtn.classList.add("glimmer");
    seaBtn.addEventListener("click", function () {
      seaBtn.classList.remove("glimmer");
      try {
        sessionStorage.setItem("v7-sea-tried", "1");
      } catch (e) {}
    });
  }

  // Floating bubble, bottom right. Hover (or tap) shows four mode bubbles: Normal, Sea, Hue, Matrix.
  var html = document.documentElement;
  var MODES = ["normal", "disco", "matrix"];
  var mode = "normal";
  // Disco mode starts on the site's own light blue. A picked colour replaces it until the tab closes.
  var hue = 186;
  var satur = 40;
  var picked = false;
  try {
    mode = sessionStorage.getItem("v7-fun") || "normal";
    picked = sessionStorage.getItem("v7-hue") !== null;
    if (picked) {
      hue = +sessionStorage.getItem("v7-hue");
      satur = +sessionStorage.getItem("v7-sat");
    }
  } catch (e) {}
  if (MODES.indexOf(mode) < 0) mode = "normal";

  var fun = document.createElement("div");
  fun.className = "fun";
  fun.innerHTML =
    '<div class="fun-panel" id="fun-panel" role="dialog" aria-label="Hue mode colour" hidden>' +
    '<p class="fun-title">Pick a colour</p>' +
    '<canvas class="fun-wheel" width="200" height="200" aria-label="Colour wheel. Click or drag to pick a colour." role="img"></canvas>' +
    '<div class="fun-sw" role="group" aria-label="Colour scenes"></div>' +
    '<div class="fun-row"><button type="button" class="fun-link" data-act="normal">Back to normal</button>' +
    '<button type="button" class="fun-done" data-act="close">Done</button></div></div>' +
    '<div class="fun-menu" id="fun-menu" role="menu" aria-label="Site modes">' +
    '<button type="button" role="menuitemradio" class="fun-opt o-normal" data-mode="normal">Normal</button>' +
    '<button type="button" role="menuitemradio" class="fun-opt o-sea" data-mode="sea">Sea</button>' +
    '<button type="button" role="menuitemradio" class="fun-opt o-hue" data-mode="hue">Hue</button>' +
    '<button type="button" role="menuitemradio" class="fun-opt o-matrix" data-mode="matrix">Matrix</button>' +
    "</div>" +
    '<button type="button" class="fun-bub" aria-haspopup="menu" aria-controls="fun-menu" aria-expanded="false"><span class="fun-lbl"></span></button>';
  document.body.appendChild(fun);
  var bub = fun.querySelector(".fun-bub");
  var lbl = fun.querySelector(".fun-lbl");
  var panel = fun.querySelector(".fun-panel");
  var wheel = fun.querySelector(".fun-wheel");
  var SCENES = [
    ["Light blue (default)", 186, 40, true],
    ["Ocean", 205, 80],
    ["Forest", 140, 45],
    ["Sunset", 24, 90],
    ["Gold", 45, 85],
    ["Rose", 340, 70],
    ["Lavender", 265, 55],
    ["Warm white", 36, 30],
  ];
  var sw = fun.querySelector(".fun-sw");
  SCENES.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "fun-chip";
    b.title = c[0];
    b.setAttribute("aria-label", c[0]);
    b.style.background = "hsl(" + c[1] + " " + c[2] + "% 60%)";
    b.addEventListener("click", function () {
      if (c[3]) resetColour();
      else setColour(c[1], c[2]);
    });
    sw.appendChild(b);
  });

  function drawWheel() {
    var ctx = wheel.getContext("2d");
    var r = wheel.width / 2;
    var img = ctx.createImageData(wheel.width, wheel.height);
    for (var y = 0; y < wheel.height; y++)
      for (var x = 0; x < wheel.width; x++) {
        var dx = x - r;
        var dy = y - r;
        var d = Math.sqrt(dx * dx + dy * dy);
        var i = (y * wheel.width + x) * 4;
        if (d > r) {
          img.data[i + 3] = 0;
          continue;
        }
        var h = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
        var rgb = hsl2rgb(h, d / r, 0.6 + 0.3 * (1 - d / r));
        img.data[i] = rgb[0];
        img.data[i + 1] = rgb[1];
        img.data[i + 2] = rgb[2];
        img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    var a = (hue * Math.PI) / 180;
    var rr = (satur / 100) * r;
    ctx.beginPath();
    ctx.arc(r + Math.cos(a) * rr, r + Math.sin(a) * rr, 9, 0, 2 * Math.PI);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(0,0,0,.35)";
    ctx.stroke();
  }
  function hsl2rgb(h, s, l) {
    var k = function (n) {
      return (n + h / 30) % 12;
    };
    var a = s * Math.min(l, 1 - l);
    var f = function (n) {
      return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    };
    return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
  }
  function pickAt(e) {
    var b = wheel.getBoundingClientRect();
    var x = ((e.clientX - b.left) / b.width) * wheel.width - wheel.width / 2;
    var y = ((e.clientY - b.top) / b.height) * wheel.height - wheel.height / 2;
    var d = Math.min(1, Math.sqrt(x * x + y * y) / (wheel.width / 2));
    setColour(Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360), Math.round(d * 100));
  }
  var dragging = false;
  wheel.addEventListener("pointerdown", function (e) {
    dragging = true;
    wheel.setPointerCapture(e.pointerId);
    pickAt(e);
  });
  wheel.addEventListener("pointermove", function (e) {
    if (dragging) pickAt(e);
  });
  wheel.addEventListener("pointerup", function () {
    dragging = false;
  });

  function setColour(h, s2) {
    hue = h;
    satur = s2;
    picked = true;
    try {
      sessionStorage.setItem("v7-hue", h);
      sessionStorage.setItem("v7-sat", s2);
    } catch (e) {}
    applyDisco();
    drawWheel();
  }
  function resetColour() {
    hue = 186;
    satur = 40;
    picked = false;
    try {
      sessionStorage.removeItem("v7-hue");
      sessionStorage.removeItem("v7-sat");
    } catch (e) {}
    applyDisco();
    drawWheel();
  }
  function applyDisco() {
    html.classList.toggle("disco-pick", mode === "disco" && picked);
    if (!picked) return;
    var dk = isDark();
    var l1 = dk ? 14 : 93;
    var l2 = dk ? 22 : 84;
    var l3 = dk ? 9 : 76;
    var c = function (l, a) {
      return "hsl(" + hue + " " + satur + "% " + l + "%" + (a === undefined ? "" : " / " + a) + ")";
    };
    html.style.setProperty(
      "--disco-bg",
      "radial-gradient(60% 40% at 15% 8%, " +
        c(dk ? 26 : 97, 0.9) +
        ", transparent 70%), " +
        "radial-gradient(45% 35% at 85% 30%, " +
        c(dk ? 20 : 88, 0.7) +
        ", transparent 70%), " +
        "linear-gradient(180deg, " +
        c(l1) +
        " 0%, " +
        c(l2) +
        " 55%, " +
        c(l3) +
        " 100%)"
    );
  }

  // The Matrix: green code rain behind the page.
  var rain = null;
  var rainTimer = null;
  // Falling streams of mirrored glyphs. Each stream has a bright white head and a green tail that fades.
  // Glyphs in the tail change now and then. Visitors who ask for reduced motion get a slower fall.
  function startRain() {
    if (rain) return;
    rain = document.createElement("canvas");
    rain.className = "rain";
    rain.setAttribute("aria-hidden", "true");
    root.insertBefore(rain, root.firstChild);
    var ctx = rain.getContext("2d");
    var glyphs = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ012345789Z:.=*+-<>¦";
    var size = 22;
    var cols = 0;
    var rows = 0;
    var grid = [];
    var streams = [];
    var pace = still ? 0.45 : 1;
    var pick = function () {
      return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
    };
    var spawn = function (c, first) {
      return {
        c: c,
        y: first ? Math.random() * rows * 1.5 - rows * 0.5 : -Math.random() * rows * 0.8,
        v: (0.25 + Math.random() * 0.5) * pace,
        len: 14 + Math.floor(Math.random() * 30),
      };
    };
    var resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      rain.width = window.innerWidth * dpr;
      rain.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(window.innerWidth / size);
      rows = Math.ceil(window.innerHeight / size) + 1;
      grid = [];
      streams = [];
      for (var c = 0; c < cols; c++) {
        var col = [];
        for (var r = 0; r < rows; r++) col.push(pick());
        grid.push(col);
        streams.push(spawn(c, true));
        if (Math.random() < 0.3) streams.push(spawn(c, true));
      }
    };
    var last = 0;
    var frame = function (t) {
      if (!rain) return;
      rainTimer = requestAnimationFrame(frame);
      if (t - last < 33) return;
      last = t;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = "400 " + size + "px 'Share Tech Mono', 'MS Gothic', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (var k = 0; k < 60; k++) {
        var gc = grid[Math.floor(Math.random() * cols)];
        if (gc) gc[Math.floor(Math.random() * rows)] = pick();
      }
      for (var i = 0; i < streams.length; i++) {
        var s = streams[i];
        s.y += s.v;
        var head = Math.floor(s.y);
        if (head - s.len > rows) {
          streams[i] = spawn(s.c, false);
          continue;
        }
        var x = s.c * size + size / 2;
        for (var d = 0; d < s.len; d++) {
          var r = head - d;
          if (r < 0 || r >= rows) continue;
          var ch = grid[s.c][r];
          ctx.save();
          ctx.translate(x, r * size);
          ctx.scale(-1, 1);
          if (d === 0) {
            ctx.shadowColor = "#ffffff";
            ctx.shadowBlur = 14;
            ctx.fillStyle = "#f4fff6";
          } else {
            var fade = 1 - d / s.len;
            ctx.shadowColor = "#00ff41";
            ctx.shadowBlur = d < 3 ? 8 : 0;
            ctx.fillStyle = d < 3 ? "rgba(140, 255, 160, " + (0.95 * fade + 0.05) + ")" : "rgba(0, 255, 65, " + (0.85 * fade + 0.15) + ")";
          }
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        }
      }
    };
    resize();
    window.addEventListener("resize", resize);
    rain._resize = resize;
    // Draw the first frame straight away, then keep going on each animation frame.
    frame(performance.now());
  }
  function stopRain() {
    if (!rain) return;
    cancelAnimationFrame(rainTimer);
    window.removeEventListener("resize", rain._resize);
    rain.remove();
    rain = null;
  }

  // Matrix mode: headings type themselves out, then a Turbo C++ style cursor (the full green
  // block shown when Insert is pressed) blinks after the last heading typed.
  var mxCur = document.createElement("span");
  mxCur.className = "tc-cur";
  mxCur.setAttribute("aria-hidden", "true");
  var mxIO = null;
  var mxQueue = [];
  var mxBusy = false;
  var mxTimer = null;
  var mxDone = [];
  function mxTargets() {
    return Array.prototype.slice.call(document.querySelectorAll("h1 .type, .v7title, .h7 .tw, .h7s, .v7content h2, .v7content h3:not([id])"));
  }
  function mxNext() {
    if (mxBusy || !mxQueue.length) return;
    var el = mxQueue.shift();
    if (el.getAttribute("data-mx-typed") !== null) return mxNext();
    el.setAttribute("data-mx-typed", "");
    var full = el.getAttribute("data-mx");
    var keep = el.querySelector(".caret");
    // The cursor sits just after the green heading bar.
    var bar = el.classList.contains("tw") ? el.parentNode : el;
    bar.parentNode.insertBefore(mxCur, bar.nextSibling);
    mxCur.style.fontSize = getComputedStyle(bar).fontSize;
    if (still) {
      el.textContent = full;
      return mxNext();
    }
    mxBusy = true;
    mxCur.classList.add("typing");
    var i = 0;
    (function step() {
      i++;
      el.textContent = full.slice(0, i);
      if (i < full.length) {
        mxTimer = setTimeout(step, 55 + Math.random() * 45);
      } else {
        if (keep) el.appendChild(keep);
        mxBusy = false;
        mxCur.classList.remove("typing");
        mxTimer = setTimeout(mxNext, 160);
      }
    })();
  }
  function mxStart() {
    if (mxIO || !("IntersectionObserver" in window)) return;
    mxIO = new IntersectionObserver(
      function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) {
            mxQueue.push(en.target);
            mxIO.unobserve(en.target);
          }
        });
        mxQueue.sort(function (a, b) {
          return a.getBoundingClientRect().top - b.getBoundingClientRect().top;
        });
        mxNext();
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    // Blank every heading first, so none shows in full before its turn to type.
    mxTargets().forEach(function (el) {
      var keep = el.querySelector(".caret");
      el.setAttribute("data-mx", el.textContent);
      el.setAttribute("aria-label", el.textContent);
      el.textContent = "";
      if (keep) el.appendChild(keep);
      mxDone.push(el);
      mxIO.observe(el);
    });
  }
  function mxStop() {
    if (!mxIO) return;
    mxIO.disconnect();
    mxIO = null;
    clearTimeout(mxTimer);
    mxQueue = [];
    mxBusy = false;
    mxDone.forEach(function (el) {
      var full = el.getAttribute("data-mx");
      var keep = el.querySelector(".caret");
      el.textContent = full;
      if (keep) el.appendChild(keep);
      el.removeAttribute("data-mx");
      el.removeAttribute("data-mx-typed");
      el.removeAttribute("aria-label");
    });
    mxDone = [];
    if (mxCur.parentNode) mxCur.parentNode.removeChild(mxCur);
    mxCur.style.fontSize = "";
    paint();
  }

  function setMode(m) {
    mode = m;
    try {
      sessionStorage.setItem("v7-fun", m);
    } catch (e) {}
    html.classList.toggle("disco", m === "disco");
    if (m !== "disco") html.classList.remove("disco-pick");
    html.classList.toggle("matrix", m === "matrix");
    if (m === "disco") applyDisco();
    if (m === "matrix") {
      if (!document.getElementById("v7-mx-font")) {
        var lk = document.createElement("link");
        lk.id = "v7-mx-font";
        lk.rel = "stylesheet";
        lk.href = "https://fonts.googleapis.com/css2?family=B612+Mono:wght@400;700&family=Share+Tech+Mono&display=swap";
        document.head.appendChild(lk);
      }
      startRain();
    } else stopRain();
    if (m === "matrix") mxStart();
    else mxStop();
    if (m !== "disco") closePanel();
    label();
  }
  // The visible mode: Sea is sea mode with no Hue or Matrix on top.
  function current() {
    if (mode === "disco") return "hue";
    if (mode === "matrix") return "matrix";
    return sea ? "sea" : "normal";
  }
  var NAMES = { normal: "Normal", sea: "Sea", hue: "Hue", matrix: "Matrix" };
  function label() {
    var c = current();
    lbl.textContent = NAMES[c];
    bub.className = "fun-bub b-" + c;
    bub.setAttribute("aria-label", "Site mode: " + NAMES[c] + ". Choose a mode");
    fun.querySelectorAll(".fun-opt").forEach(function (o) {
      o.setAttribute("aria-checked", o.getAttribute("data-mode") === c ? "true" : "false");
    });
  }
  function setSea(on) {
    if (sea === on) return;
    sea = on;
    try {
      sessionStorage.setItem("v7-sea", sea ? "1" : "0");
    } catch (e) {}
    if (seaBtn) seaBtn.classList.remove("glimmer");
    paint();
  }
  function pick(c) {
    setSea(c === "sea");
    setMode(c === "hue" ? "disco" : c === "matrix" ? "matrix" : "normal");
    if (c === "hue") openPanel();
    openMenu(false);
    fun.classList.add("rest");
  }
  function openMenu(on) {
    fun.classList.toggle("open", on);
    bub.setAttribute("aria-expanded", on ? "true" : "false");
  }
  function openPanel() {
    panel.hidden = false;
    drawWheel();
  }
  function closePanel() {
    panel.hidden = true;
  }
  bub.addEventListener("click", function () {
    fun.classList.remove("rest");
    openMenu(!fun.classList.contains("open"));
    if (fun.classList.contains("open")) fun.querySelector(".fun-opt").focus({ preventScroll: true });
  });
  fun.addEventListener("mouseleave", function () {
    fun.classList.remove("rest");
  });
  fun.addEventListener("click", function (e) {
    var t = e.target;
    var act = t.getAttribute && t.getAttribute("data-act");
    if (act === "close") closePanel();
    if (act === "normal") pick("normal");
    var m = t.getAttribute && t.getAttribute("data-mode");
    if (m) pick(m);
  });
  document.addEventListener("click", function (e) {
    if (!fun.contains(e.target)) openMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (fun.classList.contains("open")) {
      openMenu(false);
      bub.focus();
    } else if (!panel.hidden) closePanel();
  });
  if (seaBtn) seaBtn.addEventListener("click", label);
  if (darkBtn)
    darkBtn.addEventListener("click", function () {
      if (mode === "disco") applyDisco();
    });
  setMode(mode);
})();
