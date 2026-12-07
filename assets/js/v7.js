// Shared script for the v7 pages: dark mode, sea mode, section menu, heading typing, sea bubbles.
(function () {
  var root = document.querySelector(".pg");
  if (!root) return;
  var theme = document.querySelector(".theme");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var dark = null;
  var sea = false;
  try {
    var saved = localStorage.getItem("v7-dark");
    if (saved === "1") dark = true;
    if (saved === "0") dark = false;
    sea = localStorage.getItem("v7-sea") === "1";
  } catch (e) {}
  var btns = document.querySelectorAll("button.seabtn");
  var seaBtn = btns[0];
  var darkBtn = btns[1];
  var hello = document.querySelector("h1 .type");

  function isDark() {
    return dark === null ? !!(mq && mq.matches) : dark;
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
        localStorage.setItem("v7-dark", dark ? "1" : "0");
      } catch (e) {}
      paint();
    });
  if (seaBtn)
    seaBtn.addEventListener("click", function () {
      sea = !sea;
      try {
        localStorage.setItem("v7-sea", sea ? "1" : "0");
      } catch (e) {}
      paint();
    });
  if (mq && mq.addEventListener) mq.addEventListener("change", paint);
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
})();
