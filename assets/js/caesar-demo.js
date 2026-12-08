// Caesar cipher with a number or a code word. Runs only in the browser; nothing is stored or sent.
(function () {
  var app = document.getElementById("cc-app");
  if (!app) return;
  var $ = function (id) {
    return document.getElementById(id);
  };
  var state = { mode: "enc", key: "num" };

  // A code word adds up to the sum of its character codes.
  function codeSum(word) {
    var total = 0;
    for (var i = 0; i < word.length; i++) total += word.charCodeAt(i);
    return total;
  }
  function shifts() {
    if (state.key === "num") {
      var n = parseInt($("cc-num").value, 10);
      if (isNaN(n)) n = 0;
      return { letters: ((n % 26) + 26) % 26, digits: ((n % 10) + 10) % 10, total: n };
    }
    var t = codeSum($("cc-code").value);
    return { letters: t % 26, digits: t % 10, total: t };
  }
  function shiftText(text, letters, digits, dir) {
    var out = "";
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c >= 65 && c <= 90) out += String.fromCharCode(((c - 65 + dir * letters + 26) % 26) + 65);
      else if (c >= 97 && c <= 122) out += String.fromCharCode(((c - 97 + dir * letters + 26) % 26) + 97);
      else if (c >= 48 && c <= 57) out += String.fromCharCode(((c - 48 + dir * digits + 10) % 10) + 48);
      else out += text.charAt(i);
    }
    return out;
  }

  function note() {
    var el = $("cc-key-note");
    var s = shifts();
    el.className = "md-status";
    if (state.key === "num") {
      if (s.letters === 0) {
        el.textContent = "A shift of 0 or 26 leaves letters unchanged. Pick 1 to 25.";
        el.className = "md-status err";
      } else el.textContent = "";
      return;
    }
    if (!$("cc-code").value) {
      el.textContent = "Type a code word. The person decoding needs the same one.";
      return;
    }
    if (s.letters === 0) {
      el.textContent = "This code word adds up to a multiple of 26, so letters would not change. Add or change a character.";
      el.className = "md-status err";
      return;
    }
    el.textContent =
      $("cc-code").type === "text"
        ? "This code word adds up to " + s.total + ": letters shift by " + s.letters + ", digits by " + s.digits + "."
        : "";
  }

  function run() {
    var s = shifts();
    $("cc-out").value = shiftText($("cc-in").value, s.letters, s.digits, state.mode === "enc" ? 1 : -1);
    note();
  }
  function labels() {
    $("cc-in-label").textContent = state.mode === "enc" ? "Message to encode" : "Coded text to decode";
    $("cc-out-label").textContent = state.mode === "enc" ? "Coded text" : "Original message";
  }
  function press(sel, attr, val) {
    app.querySelectorAll(sel).forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute(attr) === val ? "true" : "false");
    });
  }

  app.querySelectorAll("[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.mode = b.getAttribute("data-mode");
      press("[data-mode]", "data-mode", state.mode);
      labels();
      run();
    });
  });
  app.querySelectorAll("[data-key]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.key = b.getAttribute("data-key");
      press("[data-key]", "data-key", state.key);
      $("cc-num-box").hidden = state.key !== "num";
      $("cc-code-box").hidden = state.key !== "code";
      run();
    });
  });
  $("cc-num").addEventListener("input", function () {
    var n = parseInt(this.value, 10);
    if (!isNaN(n)) $("cc-range").value = Math.min(25, Math.max(1, n));
    run();
  });
  $("cc-range").addEventListener("input", function () {
    $("cc-num").value = this.value;
    run();
  });
  $("cc-in").addEventListener("input", run);
  $("cc-code").addEventListener("input", run);
  $("cc-peek").addEventListener("click", function () {
    var show = $("cc-code").type === "password";
    $("cc-code").type = show ? "text" : "password";
    this.textContent = show ? "Hide" : "Show";
    this.setAttribute("aria-pressed", show ? "true" : "false");
    note();
  });
  $("cc-swap").addEventListener("click", function () {
    $("cc-in").value = $("cc-out").value;
    state.mode = state.mode === "enc" ? "dec" : "enc";
    press("[data-mode]", "data-mode", state.mode);
    labels();
    run();
  });
  $("cc-copy").addEventListener("click", function () {
    var b = this;
    var txt = $("cc-out").value;
    var done = function () {
      b.textContent = "Copied";
      setTimeout(function () {
        b.textContent = "Copy";
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () {});
    else {
      $("cc-out").select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {}
    }
  });

  labels();
  run();
})();
