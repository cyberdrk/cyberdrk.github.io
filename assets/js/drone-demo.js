// Autonomous Quadcopter page: parts explorer and four animated diagrams.
// Each diagram plays once when it scrolls into view and has a Replay button.
// Visitors who ask for reduced motion see each diagram's finished state.
(function () {
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var lerp = function (a, b, t) {
    return a + (b - a) * t;
  };
  var clamp = function (t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  };
  var ease = function (t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  };

  // A timeline runs draw(t) for t from 0 to 1 over ms milliseconds.
  function timeline(fig, ms, draw, loop) {
    var raf = 0;
    var start = 0;
    var tick = function (now) {
      if (!start) start = now;
      var t = (now - start) / ms;
      if (t >= 1 && !loop) {
        draw(1);
        raf = 0;
        return;
      }
      draw(loop ? t % 1 : t);
      raf = requestAnimationFrame(tick);
    };
    var play = function () {
      cancelAnimationFrame(raf);
      if (still) return draw(1);
      start = 0;
      raf = requestAnimationFrame(tick);
    };
    var stop = function () {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    draw(still ? 1 : 0);
    var btn = $(".dr-replay", fig);
    if (btn) btn.addEventListener("click", play);
    if (!("IntersectionObserver" in window)) return play();
    new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            if (!raf) play();
          } else if (loop) stop();
        });
      },
      { threshold: 0.35 }
    ).observe(fig);
  }

  // 1. Line of sight
  var sight = $('[data-anim="sight"]');
  if (sight) {
    var line = $("#sight-line", sight);
    var drone = $("#sight-drone", sight);
    var status = $("#sight-status", sight);
    var eye = [72, 152];
    var apex = [330, 86];
    timeline(sight, 5200, function (t) {
      var k = ease(clamp(t / 0.85));
      var x = lerp(120, 560, k);
      var y = 64 + Math.sin(k * Math.PI) * -14;
      drone.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
      line.setAttribute("x2", x.toFixed(1));
      line.setAttribute("y2", y.toFixed(1));
      // The line is blocked once it passes below the top of the hill.
      var yAtApex = eye[1] + ((y - eye[1]) * (apex[0] - eye[0])) / (x - eye[0]);
      var blocked = x > apex[0] && yAtApex > apex[1];
      line.classList.toggle("lost", blocked);
      status.classList.toggle("ok", !blocked);
      status.classList.toggle("bad", blocked);
      status.textContent = blocked ? "Out of sight: the pilot loses control" : "In sight: the pilot can fly it";
    });
  }

  // 2. Parts explorer
  var PARTS = [
    {
      id: "fc",
      name: "Flight controller",
      spec: "Pixhawk PX4, version 2.4.8",
      what: "The heart of the drone. It runs a real-time operating system, reads the radio, telemetry and GPS, and controls every other part.",
      why: "Open hardware with ports for every add-on we needed, including the companion computer.",
    },
    {
      id: "gps",
      name: "GPS",
      spec: "u-blox NEO-M8N, about 0.9 m accuracy",
      what: "Tells the drone where it is outdoors, so it can fly to each waypoint.",
      why: "High precision at low power. We mounted it on a stand, away from the electronics, so their magnetic field does not upset its compass.",
    },
    {
      id: "motors",
      name: "Motors",
      spec: "4 brushless DC motors, 1400 kV",
      what: "Spin the propellers. kV is the motor's speed in revolutions per minute for each volt.",
      why: "Brushless motors are cheap, light, small and strong enough to lift the drone.",
    },
    {
      id: "esc",
      name: "Speed controllers",
      spec: "4 ESCs, 30 A, SimonK firmware",
      what: "An electronic speed controller (ESC) turns the flight controller's signal into power for one motor.",
      why: "Each handles up to 30 A. The SimonK firmware changes motor speed faster, which steadies the flight.",
    },
    {
      id: "battery",
      name: "Battery",
      spec: "3-cell LiPo, 5200 mAh, 40C (80C burst)",
      what: "Powers everything on board. LiPo is short for lithium polymer.",
      why: "Rechargeable, with enough capacity for lift-off and a useful flight time.",
    },
    {
      id: "props",
      name: "Propellers",
      spec: "10 inch, ABS plastic",
      what: "Push air down to lift the drone. Two spin clockwise and two anticlockwise.",
      why: "Wide, thin blades bend under stress, so they rarely break. ABS is a strong, rigid and tough plastic.",
    },
    {
      id: "frame",
      name: "Frame",
      spec: "DJI Flame Wheel F450, 450 mm wheelbase",
      what: "Holds every part in place. The arms are glass fibre and polyamide nylon, with support ridges.",
      why: "Widely used and easy to buy, so spare arms are easy to find after a crash.",
    },
    {
      id: "gear",
      name: "Landing gear",
      spec: "Plastic, 200 mm ground clearance",
      what: "Keeps the drone off the ground and leaves room underneath for extra equipment.",
      why: "Plastic legs take the shock of a hard landing.",
    },
    {
      id: "rc",
      name: "Radio control",
      spec: "FlySky transmitter and receiver, 2.4 GHz",
      what: "Lets a person on the ground fly the drone by hand.",
      why: "Reliable, and rejects interference. It is our manual backup to telemetry.",
    },
    {
      id: "telemetry",
      name: "Telemetry radio",
      spec: "Radio pair, one on the drone and one on the laptop",
      what: "An automatic radio link. It sends missions to the drone and streams flight data back to the laptop.",
      why: "Lets a computer control the drone and logs every flight for later study.",
    },
    {
      id: "pi",
      name: "Companion computer",
      spec: "Raspberry Pi 3 Model B+, running DroneKit in Python",
      what: "A second computer on board for heavy work, such as processing camera images.",
      why: "Portable, with decent computing power, cheap, and with Wi-Fi built in.",
    },
    {
      id: "camera",
      name: "Camera",
      spec: "Raspberry Pi camera module, one lens",
      what: "Gives the companion computer images to find its way indoors.",
      why: "Cheap, low resolution so it is quick to process, and well supported by published single-camera SLAM methods.",
    },
  ];
  var parts = $('[data-anim="parts"]');
  if (parts) {
    var chips = $(".dr-chips", parts);
    var groups = $$("[data-part]", parts);
    var cur = 0;
    var auto = true;
    var timer = 0;
    PARTS.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "md-chip";
      b.textContent = p.name;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        auto = false;
        clearInterval(timer);
        show(i);
      });
      chips.appendChild(b);
    });
    groups.forEach(function (g) {
      g.addEventListener("click", function () {
        var i = PARTS.findIndex(function (p) {
          return p.id === g.getAttribute("data-part");
        });
        if (i < 0) return;
        auto = false;
        clearInterval(timer);
        show(i);
      });
    });
    var show = function (i) {
      cur = i;
      var p = PARTS[i];
      $("#dr-part-name").textContent = p.name;
      $("#dr-part-spec").textContent = p.spec;
      $("#dr-part-what").textContent = p.what;
      $("#dr-part-why").textContent = "Why: " + p.why;
      $$(".md-chip", chips).forEach(function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
      groups.forEach(function (g) {
        g.classList.toggle("on", g.getAttribute("data-part") === p.id);
      });
      parts.classList.add("picking");
    };
    show(0);
    if (!still && "IntersectionObserver" in window) {
      new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            clearInterval(timer);
            if (e.isIntersecting && auto)
              timer = setInterval(function () {
                show((cur + 1) % PARTS.length);
              }, 3200);
          });
        },
        { threshold: 0.4 }
      ).observe(parts);
    }
  }

  // 3. Outdoor mission map
  var map = $('[data-anim="map"]');
  if (map) {
    var pts = [
      [80, 250],
      [190, 150],
      [340, 70],
      [520, 110],
      [560, 230],
      [380, 250],
      [80, 250],
    ];
    var segs = [];
    var total = 0;
    for (var i = 1; i < pts.length; i++) {
      var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(d);
      total += d;
    }
    var trail = $("#map-trail", map);
    trail.style.strokeDasharray = total;
    var wps = $$(".wp", map);
    var md = $("#map-drone", map);
    var pulse = $("#map-pulse", map);
    var mstat = $("#map-status", map);
    var steps = $$(".dr-steps li", map);
    var at = function (dist) {
      for (var i = 0; i < segs.length; i++) {
        if (dist <= segs[i] || i === segs.length - 1) {
          var k = clamp(dist / segs[i]);
          return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), i];
        }
        dist -= segs[i];
      }
    };
    timeline(map.querySelector(".dr-fig"), 11000, function (t) {
      var step;
      // Plan: waypoints appear one by one.
      var pk = clamp(t / 0.16);
      wps.forEach(function (w, i) {
        w.classList.toggle("on", pk >= (i + 1) / wps.length - 0.001);
      });
      // Upload: a pulse travels from the laptop to the drone.
      var uk = clamp((t - 0.17) / 0.1);
      pulse.style.opacity = uk > 0 && uk < 1 ? 1 : 0;
      pulse.setAttribute("cx", lerp(52, 80, uk).toFixed(1));
      pulse.setAttribute("cy", lerp(330, 250, uk).toFixed(1));
      // Fly the route, then return home.
      var fk = clamp((t - 0.3) / 0.68);
      var dist = ease(fk) * total;
      var p = at(dist);
      md.setAttribute("transform", "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")");
      trail.style.strokeDashoffset = total - dist;
      if (t < 0.17) {
        step = 0;
        mstat.textContent = "Plan the route";
      } else if (t < 0.3) {
        step = 1;
        mstat.textContent = "Upload over telemetry";
      } else if (p[2] < 5 && fk < 1) {
        step = 2;
        mstat.textContent = "Flying to waypoint " + (p[2] + 1);
      } else {
        step = 3;
        mstat.textContent = fk < 1 ? "Mission complete: returning home" : "Landed at home";
      }
      steps.forEach(function (li, j) {
        li.classList.toggle("on", j === step);
        li.classList.toggle("done", j < step);
      });
    });
  }

  // 4. Indoor pipeline, looping while in view
  var pipe = $('[data-anim="pipe"]');
  if (pipe) {
    var nodes = $$(".node", pipe);
    var dot = $("#pipe-dot", pipe);
    var pstat = $("#pipe-status", pipe);
    var hops = [
      [140, 176],
      [330, 366],
      [490, 526],
    ];
    var msgs = ["Image captured", "Position worked out", "Command sent", "Motors adjusted"];
    timeline(
      pipe,
      4800,
      function (t) {
        var stage = Math.min(3, Math.floor(t * 4));
        var k = (t * 4) % 1;
        if (t >= 1) {
          stage = 3;
          k = 1;
        }
        nodes.forEach(function (n, i) {
          n.classList.toggle("on", i === stage);
        });
        pstat.textContent = msgs[stage];
        if (stage < 3 && k > 0.55) {
          var h = hops[stage];
          dot.style.opacity = 1;
          dot.setAttribute("cx", lerp(h[0], h[1], (k - 0.55) / 0.45).toFixed(1));
        } else dot.style.opacity = 0;
      },
      true
    );
  }

  // 5. SLAM loop and map
  var slam = $('[data-anim="slam"]');
  if (slam) {
    var ns = "http://www.w3.org/2000/svg";
    var feats = $("#slam-feats", slam);
    var FEATS = [
      [392, 240],
      [392, 190],
      [400, 120],
      [430, 60],
      [470, 44],
      [520, 42],
      [570, 44],
      [620, 50],
      [638, 100],
      [640, 160],
      [638, 220],
      [620, 276],
      [560, 280],
      [480, 278],
      [450, 200],
      [540, 160],
      [560, 120],
      [480, 140],
    ];
    var fEls = FEATS.map(function (f) {
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", f[0]);
      c.setAttribute("cy", f[1]);
      c.setAttribute("r", 4);
      c.setAttribute("class", "feat");
      feats.appendChild(c);
      return c;
    });
    var spath = $("#slam-path", slam);
    var slen = spath.getTotalLength();
    spath.style.strokeDasharray = slen;
    var bot = $("#slam-bot", slam);
    var ell = $("#slam-ell", slam);
    var stepsS = $$(".step", slam);
    timeline(slam, 12000, function (t) {
      var pt = spath.getPointAtLength(slen * t);
      bot.setAttribute("cx", pt.x.toFixed(1));
      bot.setAttribute("cy", pt.y.toFixed(1));
      ell.setAttribute("cx", pt.x.toFixed(1));
      ell.setAttribute("cy", pt.y.toFixed(1));
      // The estimate tightens as more of the room is mapped, with a wobble each loop.
      var wob = Math.sin(t * Math.PI * 2 * 6) * 0.5 + 0.5;
      var base = lerp(30, 9, t);
      ell.setAttribute("rx", (base + wob * 4).toFixed(1));
      ell.setAttribute("ry", (base * 0.72 + wob * 3).toFixed(1));
      spath.style.strokeDashoffset = slen * (1 - t);
      fEls.forEach(function (c) {
        var dx = c.getAttribute("cx") - pt.x;
        var dy = c.getAttribute("cy") - pt.y;
        if (Math.hypot(dx, dy) < 120 || t >= 1) c.classList.add("on");
        if (t === 0) c.classList.remove("on");
      });
      var s = t >= 1 ? -1 : Math.floor(t * 6 * 6) % 6;
      stepsS.forEach(function (g, i) {
        g.classList.toggle("on", i === s);
      });
    });
  }
})();
