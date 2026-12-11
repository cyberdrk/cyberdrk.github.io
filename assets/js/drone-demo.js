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
      spec: "Pixhawk PX4 2.4.8: 32-bit, 168 MHz processor, NuttX real-time operating system",
      what: "The brain of the drone. It reads its own gyroscope, accelerometer, compass and barometer, plus the GPS and radios, and controls every motor.",
      why: "Runs the open-source ArduCopter autopilot, with ports for every add-on. A backup processor takes over if the main one fails. It sits on a rubber shock absorber plate to damp motor vibration.",
    },
    {
      id: "gps",
      name: "GPS",
      spec: "u-blox NEO-M8N, about 0.9 m accuracy in practice, on a 14 cm folding mast",
      what: "Tells the drone where it is outdoors, so it can fly to each waypoint and back home.",
      why: "Precise at low power. The mast keeps it away from the electronics, so their magnetic field does not upset the compass inside it.",
    },
    {
      id: "motors",
      name: "Motors",
      spec: "4 A2212 13T brushless motors, 1000 kV, up to 150 W each",
      what: "Spin the propellers. kV is the motor's speed in revolutions per minute for each volt.",
      why: "Small, light at 64 g each, and strong enough to lift the drone on a 3-cell battery.",
    },
    {
      id: "esc",
      name: "Speed controllers",
      spec: "4 SimonK ESCs, 30 A each",
      what: "An electronic speed controller (ESC) turns the flight controller's signal into power for one motor.",
      why: "Each handles up to 30 A. The SimonK firmware changes motor speed faster, which steadies the flight.",
    },
    {
      id: "battery",
      name: "Battery",
      spec: "Orange 3-cell LiPo, 5200 mAh, 40C (80C burst)",
      what: "Powers everything on board. LiPo is short for lithium polymer.",
      why: "Light for its capacity and able to deliver high current, which matters because lift depends on the thrust-to-weight ratio.",
    },
    {
      id: "power",
      name: "Power module",
      spec: "Pixhawk Power Module 1.0: 5.3 V, 3 A out, measures up to 90 A",
      what: "Feeds clean power to the flight controller and reports battery voltage and current draw.",
      why: "The low-battery warning and failsafe depend on these readings.",
    },
    {
      id: "props",
      name: "Propellers",
      spec: "1045: 10 inch diameter, 4.5 inch pitch",
      what: "Push air down to lift the drone. Two spin clockwise and two anticlockwise. Pitch is how far one turn would move the propeller forward.",
      why: "Wide, thin blades bend under stress, so they rarely break, and they take large thrust while staying light.",
    },
    {
      id: "frame",
      name: "Frame",
      spec: "F450, 450 mm wheelbase, after the DJI Flame Wheel",
      what: "Holds every part in place. The plates are glass fibre and the arms are polyamide nylon, with support ridges.",
      why: "Thick arms at the motor mounts break less on a hard landing. Widely used, so spares are easy to find.",
    },
    {
      id: "gear",
      name: "Landing gear",
      spec: "Plastic crab-leg landing gear",
      what: "Keeps the drone off the ground and leaves room underneath for extra equipment.",
      why: "The curved legs give smoother landings and take the shock of a hard one.",
    },
    {
      id: "rc",
      name: "Radio control",
      spec: "FlySky FS-i6 transmitter, 6 channels, 2.4 GHz; FS-iA6B receiver, range over 500 m",
      what: "Lets a person on the ground fly the drone by hand.",
      why: "Two antennas and interference rejection. It is our manual backup to telemetry.",
    },
    {
      id: "telemetry",
      name: "Telemetry radio",
      spec: "433 MHz, 100 mW, about 1.6 km range, 57,600 baud",
      what: "An automatic radio link. It sends missions to the drone and streams flight data back to the laptop.",
      why: "Light at under 4 g, and it corrects up to 25% of corrupted data bits. Every flight is logged for later study.",
    },
    {
      id: "pi",
      name: "Companion computer",
      spec: "Raspberry Pi 3 Model B+, running ROS Kinetic and MAVROS",
      what: "A second computer on board for heavy work. It reads the LIDAR and talks to the Pixhawk over a serial cable at 921,600 baud.",
      why: "Credit-card sized, cheap, with Wi-Fi and 4 USB ports. The Pixhawk also backs up its flight logs to the Pi's SD card.",
    },
    {
      id: "lidar",
      name: "LIDAR",
      spec: "SLAMTEC RPLidar A2M8: 360 degrees, 8,000 readings a second, 12 m radius",
      what: "Spins a laser to measure the distance to everything around the drone, so it can map a room where GPS does not work.",
      why: "Low cost for a 360-degree scanner, with an open-source ROS package from the maker.",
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

  // 4. Indoor data flow, looping while in view
  var pipe = $('[data-anim="pipe"]');
  if (pipe) {
    var nodes = $$(".node", pipe);
    var dot = $("#pipe-dot", pipe);
    var pstat = $("#pipe-status", pipe);
    var hops = [
      [170, 88, 256, 88],
      [420, 88, 506, 88],
      [340, 126, 340, 172],
    ];
    var msgs = ["Scan taken", "Scan shared over ROS", "Laptop updates the map", "Pi sends the Pixhawk a command"];
    timeline(
      pipe,
      5200,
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
        var h = stage < 2 ? hops[stage] : stage === 2 ? null : hops[2];
        if (h && k > 0.5) {
          var q = (k - 0.5) / 0.5;
          dot.style.opacity = 1;
          dot.setAttribute("cx", lerp(h[0], h[2], q).toFixed(1));
          dot.setAttribute("cy", lerp(h[1], h[3], q).toFixed(1));
        } else dot.style.opacity = 0;
      },
      true
    );
  }

  // 5. System at a glance: dots run along every link
  var glance = $('[data-anim="glance"]');
  if (glance) {
    var ns = "http://www.w3.org/2000/svg";
    var links = [0, 1, 2, 3, 4, 5].map(function (i) {
      return $("#gl-l" + i, glance);
    });
    var lens = links.map(function (l) {
      return l.getTotalLength();
    });
    var gdots = links.map(function () {
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("r", 5);
      c.setAttribute("class", "dot");
      $("#gl-dots", glance).appendChild(c);
      return c;
    });
    timeline(
      glance,
      3000,
      function (t) {
        links.forEach(function (l, i) {
          // Link 4 runs from the Pi to the Pixhawk and back.
          var k = (t + i * 0.17) % 1;
          if (i === 4) k = k < 0.5 ? k * 2 : 2 - k * 2;
          var p = l.getPointAtLength(lens[i] * k);
          gdots[i].setAttribute("cx", p.x.toFixed(1));
          gdots[i].setAttribute("cy", p.y.toFixed(1));
          gdots[i].style.opacity = still ? 0 : 1;
        });
      },
      true
    );
  }

  // 6. From parts to first flight
  var BUILD = [
    {
      t: "Assemble",
      d: "Mount the motors, speed controllers, power board and flight controller on the F450 frame. Wire them as in the diagram above.",
      w: "The Pixhawk sits on a rubber shock absorber plate, so motor vibration does not upset its sensors.",
    },
    {
      t: "Load the firmware",
      d: "Connect the Pixhawk to the laptop over USB and install ArduCopter, the open-source autopilot for multirotors, from Mission Planner.",
      w: "The firmware decides how the drone stabilises itself and which flight modes it has.",
    },
    {
      t: "Calibrate the compass",
      d: "Hold the drone in the air and turn it so each of its 6 sides faces the ground in turn, until every bar fills.",
      w: "The compass gives the drone its heading. Metal and wiring nearby bend the magnetic field, and calibration corrects for that.",
    },
    {
      t: "Calibrate the accelerometer",
      d: "Place the drone in 6 positions: level, left side, right side, nose down, nose up and upside down.",
      w: "The accelerometer tells the drone which way is down. A small error here makes it drift.",
    },
    {
      t: "Calibrate the radio",
      d: "Move each stick and switch to its limits. We used Mode 2: the left stick sets throttle and yaw, the right stick sets pitch and roll. Roll tips the drone sideways, pitch tips it forward or back, and yaw turns it on the spot.",
      w: "A failsafe on the throttle channel tells the drone when it loses the radio link, so it does not fly away.",
    },
    {
      t: "Pair the telemetry",
      d: "Set both 433 MHz radios to 57,600 baud and network ID 25, then copy the settings to the radio on the drone.",
      w: "This is the link that carries missions up and live flight data down.",
    },
    {
      t: "Get a GPS lock",
      d: "Power up and wait until the GPS light flashes blue and Mission Planner shows a 3D fix.",
      w: "Return to Launch, Guided and Auto all need GPS. Flying without a fix risks a fly-away.",
    },
    {
      t: "Fly in order of risk",
      d: "Fly by hand in Stabilize mode first. Then Loiter, which holds position on its own. Then Return to Launch, Guided and finally Auto.",
      w: "Each mode builds on the one before. Auto uses Loiter to hold position, so Auto waits until Loiter works.",
    },
  ];
  var build = $('[data-anim="build"]');
  if (build) {
    var track = $(".dr-track", build);
    var bcur = 0;
    var bauto = true;
    var btimer = 0;
    var bshow = function (i) {
      bcur = i;
      var b = BUILD[i];
      $("#dr-build-n").textContent = "Step " + (i + 1) + " of " + BUILD.length;
      $("#dr-build-t").textContent = b.t;
      $("#dr-build-d").textContent = b.d;
      $("#dr-build-w").textContent = "Why: " + b.w;
      $$("button", track).forEach(function (el, j) {
        el.setAttribute("aria-current", j === i ? "step" : "false");
        el.parentNode.classList.toggle("done", j < i);
        el.parentNode.classList.toggle("on", j === i);
      });
    };
    BUILD.forEach(function (b, i) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = "<span>" + (i + 1) + "</span>" + b.t;
      btn.addEventListener("click", function () {
        bauto = false;
        clearInterval(btimer);
        bshow(i);
      });
      li.appendChild(btn);
      track.appendChild(li);
    });
    bshow(0);
    if (!still && "IntersectionObserver" in window) {
      new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            clearInterval(btimer);
            if (e.isIntersecting && bauto)
              btimer = setInterval(function () {
                if (bcur === BUILD.length - 1) {
                  clearInterval(btimer);
                  return;
                }
                bshow(bcur + 1);
              }, 4200);
          });
        },
        { threshold: 0.4 }
      ).observe(build);
    }
  }

  // 7. LIDAR sweep: rays hit the walls and the map fills in
  var lidar = $('[data-anim="lidar"]');
  if (lidar) {
    var nsL = "http://www.w3.org/2000/svg";
    var walls = [];
    var poly = function (pts) {
      for (var i = 0; i < pts.length; i++) walls.push([pts[i], pts[(i + 1) % pts.length]]);
    };
    poly([
      [40, 40],
      [420, 40],
      [420, 150],
      [640, 150],
      [640, 320],
      [40, 320],
    ]);
    poly([
      [230, 200],
      [320, 200],
      [320, 250],
      [230, 250],
    ]);
    poly([
      [500, 190],
      [580, 190],
      [580, 240],
      [500, 240],
    ]);
    var cast = function (ox, oy, a) {
      var dx = Math.cos(a);
      var dy = Math.sin(a);
      var best = 1e9;
      walls.forEach(function (w) {
        var x1 = w[0][0],
          y1 = w[0][1],
          x2 = w[1][0],
          y2 = w[1][1];
        var ex = x2 - x1,
          ey = y2 - y1;
        var den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-9) return;
        var tt = ((x1 - ox) * ey - (y1 - oy) * ex) / den;
        var u = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
        if (tt > 0 && u >= 0 && u <= 1 && tt < best) best = tt;
      });
      return best;
    };
    var lmap = $("#lidar-map", lidar);
    var lpath = $("#lidar-path", lidar);
    var llen = lpath.getTotalLength();
    lpath.style.strokeDasharray = llen;
    var beam = $("#lidar-beam", lidar);
    var lbot = $("#lidar-bot", lidar);
    var lstat = $("#lidar-status", lidar);
    var seen = {};
    var count = 0;
    var lastT = 0;
    var RANGE = 260; // about 12 m at this scale
    var addPoint = function (x, y) {
      var key = Math.round(x / 5) + "," + Math.round(y / 5);
      if (seen[key]) return;
      seen[key] = 1;
      count++;
      var r = document.createElementNS(nsL, "rect");
      r.setAttribute("x", (x - 1.6).toFixed(1));
      r.setAttribute("y", (y - 1.6).toFixed(1));
      r.setAttribute("width", 3.2);
      r.setAttribute("height", 3.2);
      r.setAttribute("class", "hit");
      lmap.appendChild(r);
    };
    var scanAt = function (t0, t1) {
      // About 40 rays for every 1% of the run, swept round the drone.
      var n = Math.max(1, Math.round((t1 - t0) * 4000));
      for (var i = 0; i < n; i++) {
        var tt = t0 + ((t1 - t0) * (i + 1)) / n;
        var p = lpath.getPointAtLength(llen * tt);
        var a = tt * 260 * Math.PI;
        var d = cast(p.x, p.y, a);
        if (d < RANGE) addPoint(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
      }
    };
    timeline(lidar, 14000, function (t) {
      if (t === 0 || t < lastT) {
        while (lmap.firstChild) lmap.removeChild(lmap.firstChild);
        seen = {};
        count = 0;
        lastT = 0;
      }
      if (t >= 1 && lastT === 0) scanAt(0, 1);
      else if (t > lastT) scanAt(lastT, t);
      lastT = t;
      var p = lpath.getPointAtLength(llen * t);
      var a = t * 260 * Math.PI;
      var d = Math.min(cast(p.x, p.y, a), RANGE);
      lbot.setAttribute("cx", p.x.toFixed(1));
      lbot.setAttribute("cy", p.y.toFixed(1));
      beam.setAttribute("x1", p.x.toFixed(1));
      beam.setAttribute("y1", p.y.toFixed(1));
      beam.setAttribute("x2", (p.x + Math.cos(a) * d).toFixed(1));
      beam.setAttribute("y2", (p.y + Math.sin(a) * d).toFixed(1));
      beam.style.opacity = t >= 1 ? 0 : 1;
      lpath.style.strokeDashoffset = llen * (1 - t);
      lstat.textContent = count + " points mapped";
    });
  }

  // 8. Simulation: take off, fly a 3 m square, land
  var sim = $('[data-anim="sim"]');
  if (sim) {
    var sd = $("#sim-drone", sim);
    var strail = $("#sim-trail", sim);
    var slen = strail.getTotalLength();
    strail.style.strokeDasharray = slen;
    var ssteps = $$(".dr-steps li", sim);
    timeline(sim.querySelector(".dr-fig"), 10000, function (t) {
      var step;
      var scale = 0.7;
      var fk = 0;
      if (t < 0.12) step = 0;
      else if (t < 0.22) step = 1;
      else if (t < 0.3) step = 2;
      else if (t < 0.4) {
        step = 3;
        scale = lerp(0.7, 1.15, (t - 0.3) / 0.1);
      } else if (t < 0.9) {
        step = 4;
        scale = 1.15;
        fk = ease((t - 0.4) / 0.5);
      } else {
        step = 5;
        fk = 1;
        scale = lerp(1.15, 0.7, clamp((t - 0.9) / 0.1));
      }
      if (t >= 1) {
        step = 5;
        fk = 1;
        scale = 0.7;
      }
      var p = strail.getPointAtLength(slen * fk);
      sd.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") scale(" + scale.toFixed(2) + ")");
      strail.style.strokeDashoffset = slen * (1 - fk);
      ssteps.forEach(function (li, j) {
        li.classList.toggle("on", j === step);
        li.classList.toggle("done", j < step || t >= 1);
      });
    });
  }

  // 9. Flight clips: play muted while on screen, pause when scrolled away.
  // Reduced motion: no autoplay; the poster and native controls stay.
  var clips = $$(".dr-clip video");
  clips.forEach(function (v) {
    v.controls = still;
    v.addEventListener("click", function () {
      v.controls = true;
    });
  });
  if (!still && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) {
            if (v.preload === "none") v.preload = "auto";
            var pr = v.play();
            if (pr && pr.catch)
              pr.catch(function () {
                v.controls = true;
              });
          } else v.pause();
        });
      },
      { threshold: 0.5 }
    );
    clips.forEach(function (v) {
      vio.observe(v);
    });
  }
})();
