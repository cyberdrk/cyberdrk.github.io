// Market Data Downloader: pick tickers and fields, then download Excel in the browser
// or copy a pandas + yfinance script for Google Colab.
(function () {
  var app = document.getElementById("md-app");
  if (!app) return;

  var PRESETS = [
    ["RELIANCE.NS", "Reliance (NSE)"],
    ["TCS.NS", "TCS (NSE)"],
    ["HDFCBANK.NS", "HDFC Bank (NSE)"],
    ["^NSEI", "Nifty 50"],
    ["^BSESN", "Sensex"],
    ["GC=F", "Gold"],
    ["CL=F", "Crude oil"],
    ["USDINR=X", "USD / INR"],
    ["^GSPC", "S&P 500"],
  ];
  var GROUPS = [
    [
      "Price history",
      [
        ["Open", "Open"],
        ["High", "High"],
        ["Low", "Low"],
        ["Close", "Close"],
        ["Adj Close", "Adj close"],
        ["Volume", "Volume"],
      ],
    ],
    [
      "Valuation",
      [
        ["marketCap", "Market cap"],
        ["enterpriseValue", "Enterprise value"],
        ["trailingPE", "P/E (trailing)"],
        ["forwardPE", "P/E (forward)"],
        ["priceToBook", "Price to book"],
        ["enterpriseToEbitda", "EV / EBITDA"],
      ],
    ],
    [
      "Financials",
      [
        ["totalRevenue", "Revenue"],
        ["ebitda", "EBITDA"],
        ["profitMargins", "Profit margin"],
        ["returnOnEquity", "Return on equity"],
        ["debtToEquity", "Debt to equity"],
        ["freeCashflow", "Free cash flow"],
      ],
    ],
    [
      "Other",
      [
        ["dividendYield", "Dividend yield"],
        ["beta", "Beta"],
        ["sector", "Sector"],
        ["industry", "Industry"],
        ["fiftyTwoWeekHigh", "52-week high"],
        ["fiftyTwoWeekLow", "52-week low"],
      ],
    ],
  ];
  var PRICE = ["Open", "High", "Low", "Close", "Adj Close", "Volume"];
  var PERIODS = [
    ["1mo", "1 month"],
    ["6mo", "6 months"],
    ["1y", "1 year"],
    ["5y", "5 years"],
    ["10y", "10 years"],
    ["max", "Max"],
  ];
  var INTERVALS = [
    ["1d", "Daily"],
    ["1wk", "Weekly"],
    ["1mo", "Monthly"],
  ];
  // Yahoo Finance sends no CORS headers, so the browser reaches it through public relays.
  // Each relay is tried against both Yahoo hosts at once and the first good answer wins.
  // "wrap" relays return {contents: "<the JSON as text>"}.
  var RELAYS = [
    {
      name: "allorigins",
      wrap: true,
      url: function (u) {
        return "https://api.allorigins.win/get?url=" + encodeURIComponent(u);
      },
    },
    {
      name: "codetabs",
      url: function (u) {
        return "https://api.codetabs.com/v1/proxy/?quest=" + encodeURIComponent(u);
      },
    },
    {
      name: "corsproxy",
      url: function (u) {
        return "https://corsproxy.io/?url=" + encodeURIComponent(u);
      },
    },
    {
      name: "allorigins-raw",
      url: function (u) {
        return "https://api.allorigins.win/raw?url=" + encodeURIComponent(u);
      },
    },
    {
      name: "cors.lol",
      url: function (u) {
        return "https://api.cors.lol/?url=" + encodeURIComponent(u);
      },
    },
    {
      name: "thingproxy",
      url: function (u) {
        return "https://thingproxy.freeboard.io/fetch/" + u;
      },
    },
  ];
  var HOSTS = ["https://query1.finance.yahoo.com", "https://query2.finance.yahoo.com"];

  var state = {
    tickers: ["RELIANCE.NS", "^NSEI"],
    extra: [],
    fields: ["Open", "High", "Low", "Close", "Volume", "enterpriseValue", "ebitda", "trailingPE"],
    period: "5y",
    interval: "1d",
  };

  var $ = function (id) {
    return document.getElementById(id);
  };

  function chip(label, pressed, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "md-chip";
    b.textContent = label;
    b.setAttribute("aria-pressed", pressed ? "true" : "false");
    b.addEventListener("click", onClick);
    return b;
  }
  function toggle(list, v) {
    var i = list.indexOf(v);
    if (i >= 0) list.splice(i, 1);
    else list.push(v);
  }

  function render() {
    var tk = $("md-tickers");
    tk.innerHTML = "";
    PRESETS.concat(
      state.extra.map(function (x) {
        return [x, x];
      })
    ).forEach(function (p) {
      tk.appendChild(
        chip(p[1], state.tickers.indexOf(p[0]) >= 0, function () {
          toggle(state.tickers, p[0]);
          render();
        })
      );
    });
    var fd = $("md-fields");
    fd.innerHTML = "";
    GROUPS.forEach(function (g) {
      var h = document.createElement("p");
      h.className = "md-group";
      h.textContent = g[0];
      fd.appendChild(h);
      var row = document.createElement("div");
      row.className = "md-chips";
      g[1].forEach(function (f) {
        row.appendChild(
          chip(f[1], state.fields.indexOf(f[0]) >= 0, function () {
            toggle(state.fields, f[0]);
            render();
          })
        );
      });
      fd.appendChild(row);
    });
    var pr = $("md-period");
    pr.innerHTML = "";
    PERIODS.forEach(function (p) {
      pr.appendChild(
        chip(p[1], state.period === p[0], function () {
          state.period = p[0];
          render();
        })
      );
    });
    var iv = $("md-interval");
    iv.innerHTML = "";
    INTERVALS.forEach(function (p) {
      iv.appendChild(
        chip(p[1], state.interval === p[0], function () {
          state.interval = p[0];
          render();
        })
      );
    });
    $("md-script").textContent = script();
    $("md-run").disabled = !state.tickers.length;
  }

  function py(list) {
    return (
      "[" +
      list
        .map(function (x) {
          return JSON.stringify(x);
        })
        .join(", ") +
      "]"
    );
  }
  function script() {
    var price = state.fields.filter(function (f) {
      return PRICE.indexOf(f) >= 0;
    });
    var info = state.fields.filter(function (f) {
      return PRICE.indexOf(f) < 0;
    });
    return [
      "# Market data downloader, generated on cyberdrk.github.io",
      "# In Google Colab, first run: !pip install -q yfinance openpyxl",
      "import pandas as pd",
      "import yfinance as yf",
      "",
      "TICKERS = " + py(state.tickers),
      "PRICE_FIELDS = " + py(price),
      "INFO_FIELDS = " + py(info),
      'PERIOD = "' + state.period + '"',
      'INTERVAL = "' + state.interval + '"',
      'OUT = "market_data.xlsx"',
      "",
      'with pd.ExcelWriter(OUT, engine="openpyxl") as xl:',
      "    for t in TICKERS:",
      "        hist = yf.Ticker(t).history(period=PERIOD, interval=INTERVAL, auto_adjust=False)",
      "        cols = [c for c in PRICE_FIELDS if c in hist.columns]",
      "        if hist.empty or not cols:",
      "            continue",
      "        h = hist[cols].copy()",
      "        if h.index.tz is not None:",
      "            h.index = h.index.tz_localize(None)",
      '        h.to_excel(xl, sheet_name=t.replace("^", "")[:31])',
      "    if INFO_FIELDS:",
      "        rows = []",
      "        for t in TICKERS:",
      "            info = yf.Ticker(t).info",
      '            rows.append({"Ticker": t, **{f: info.get(f) for f in INFO_FIELDS}})',
      '        pd.DataFrame(rows).to_excel(xl, sheet_name="Fundamentals", index=False)',
      "",
      "try:",
      "    from google.colab import files",
      "    files.download(OUT)",
      "except ImportError:",
      '    print("Saved", OUT)',
      "",
    ].join("\n");
  }

  function status(msg, err) {
    var s = $("md-status");
    s.textContent = msg;
    s.className = err ? "md-status err" : "md-status";
  }

  function withTimeout(p, ms) {
    return Promise.race([
      p,
      new Promise(function (_, rej) {
        setTimeout(function () {
          rej(new Error("timeout"));
        }, ms);
      }),
    ]);
  }
  function anyOf(promises) {
    return new Promise(function (res, rej) {
      var left = promises.length;
      if (!left) rej(new Error("none"));
      promises.forEach(function (p) {
        p.then(res, function () {
          if (--left === 0) rej(new Error("All relays failed"));
        });
      });
    });
  }
  function tryRelay(relay, url) {
    return withTimeout(fetch(relay.url(url), { credentials: "omit", cache: "no-store" }), 12000)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (txt) {
        var j = JSON.parse(txt);
        if (relay.wrap) j = JSON.parse(j.contents);
        if (!j || !j.chart || !j.chart.result || !j.chart.result[0] || !j.chart.result[0].timestamp) throw new Error("No data");
        return { j: j, relay: relay.name };
      });
  }
  var lastGood = null;
  try {
    lastGood = localStorage.getItem("md-relay");
  } catch (e) {}
  // path is the part after the host, for example /v8/finance/chart/TCS.NS?range=1y
  function fetchJSON(path) {
    var order = RELAYS.slice().sort(function (a, b) {
      return (b.name === lastGood) - (a.name === lastGood);
    });
    // First wave: the two relays most likely to work, on both hosts. Then everything else.
    var first = order.slice(0, 2);
    var rest = order.slice(2);
    var wave = function (rs) {
      var ps = [];
      rs.forEach(function (r) {
        HOSTS.forEach(function (h) {
          ps.push(tryRelay(r, h + path));
        });
      });
      return anyOf(ps);
    };
    return wave(first)
      .catch(function () {
        return wave(rest);
      })
      .then(function (hit) {
        lastGood = hit.relay;
        try {
          localStorage.setItem("md-relay", hit.relay);
        } catch (e) {}
        return hit.j;
      });
  }

  var xlsxReady = null;
  function loadXLSX() {
    if (window.XLSX) return Promise.resolve();
    if (xlsxReady) return xlsxReady;
    xlsxReady = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = res;
      s.onerror = function () {
        xlsxReady = null;
        rej(new Error("Could not load the Excel library"));
      };
      document.head.appendChild(s);
    });
    return xlsxReady;
  }

  function sheetName(t, used) {
    var n = t.replace(/[\^\\\/\?\*\[\]:]/g, "").slice(0, 31) || "Sheet";
    var base = n,
      k = 2;
    while (used[n]) n = base.slice(0, 28) + " " + k++;
    used[n] = true;
    return n;
  }

  function rowsFrom(j, price) {
    var r = j.chart.result[0];
    var ts = r.timestamp || [];
    var q = (r.indicators && r.indicators.quote && r.indicators.quote[0]) || {};
    var adj = r.indicators && r.indicators.adjclose && r.indicators.adjclose[0] ? r.indicators.adjclose[0].adjclose : null;
    var map = { Open: q.open, High: q.high, Low: q.low, Close: q.close, Volume: q.volume, "Adj Close": adj };
    var head = ["Date"].concat(price);
    var rows = [head];
    for (var i = 0; i < ts.length; i++) {
      var d = new Date(ts[i] * 1000);
      var row = [d.toISOString().slice(0, 10)];
      var any = false;
      price.forEach(function (f) {
        var v = map[f] ? map[f][i] : null;
        if (v !== null && v !== undefined) any = true;
        row.push(v === undefined ? null : v);
      });
      if (any) rows.push(row);
    }
    return { rows: rows, meta: r.meta || {} };
  }

  function preview(t, rows) {
    var box = $("md-preview");
    box.innerHTML = "";
    if (rows.length < 2) return;
    var cap = document.createElement("p");
    cap.className = "md-group";
    cap.textContent = "Last 5 rows of the " + t + " sheet";
    var table = document.createElement("table");
    var show = [rows[0]].concat(rows.slice(-5));
    show.forEach(function (r, i) {
      var tr = document.createElement("tr");
      r.forEach(function (c, k) {
        var cell = document.createElement(i === 0 ? "th" : "td");
        if (i > 0 && k > 0) {
          cell.className = "num";
          cell.textContent = c === null ? "" : rows[0][k] === "Volume" ? Math.round(c).toLocaleString("en-IN") : Number(c).toFixed(2);
        } else cell.textContent = c;
        tr.appendChild(cell);
      });
      table.appendChild(tr);
    });
    box.appendChild(cap);
    box.appendChild(table);
  }

  function run() {
    var price = state.fields.filter(function (f) {
      return PRICE.indexOf(f) >= 0;
    });
    if (!price.length) price = ["Close"];
    var tickers = state.tickers.slice();
    var btn = $("md-run");
    btn.disabled = true;
    status("Loading the Excel library…");
    var results = [];
    var failed = [];
    loadXLSX()
      .then(function () {
        var chain = Promise.resolve();
        tickers.forEach(function (t, n) {
          chain = chain.then(function () {
            status("Fetching " + t + " (" + (n + 1) + " of " + tickers.length + ")…");
            var url =
              "/v8/finance/chart/" + encodeURIComponent(t) + "?range=" + state.period + "&interval=" + state.interval + "&includeAdjustedClose=true";
            return fetchJSON(url)
              .then(function (j) {
                results.push({ t: t, d: rowsFrom(j, price) });
              })
              .catch(function () {
                failed.push(t);
              });
          });
        });
        return chain;
      })
      .then(function () {
        if (!results.length) {
          openScript();
          throw new Error(
            "None of the " +
              RELAYS.length +
              " public relays answered just now, so the browser could not reach Yahoo Finance. The Python script below gets the same data in Google Colab, for every ticker and field."
          );
        }
        var wb = XLSX.utils.book_new();
        var used = {};
        results.forEach(function (r) {
          XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(r.d.rows), sheetName(r.t, used));
        });
        var fund = [["Ticker", "Name", "Currency", "Exchange", "Last price", "52-week high", "52-week low"]];
        results.forEach(function (r) {
          var m = r.d.meta;
          fund.push([
            r.t,
            m.longName || m.shortName || "",
            m.currency || "",
            m.fullExchangeName || m.exchangeName || "",
            m.regularMarketPrice || null,
            m.fiftyTwoWeekHigh || null,
            m.fiftyTwoWeekLow || null,
          ]);
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(fund), sheetName("Fundamentals", used));
        XLSX.writeFile(wb, "market_data.xlsx");
        preview(results[0].t, results[0].d.rows);
        var msg =
          "Downloaded market_data.xlsx with " + results.length + " ticker sheet" + (results.length > 1 ? "s" : "") + " and a Fundamentals sheet.";
        if (failed.length) msg += " No data for " + failed.join(", ") + ".";
        var extraInfo = state.fields.filter(function (f) {
          return PRICE.indexOf(f) < 0 && ["fiftyTwoWeekHigh", "fiftyTwoWeekLow"].indexOf(f) < 0;
        });
        if (extraInfo.length) msg += " Valuation and financial fields need the Python script.";
        status(msg, false);
      })
      .catch(function (e) {
        status(e.message, true);
      })
      .then(function () {
        btn.disabled = !state.tickers.length;
      });
  }

  $("md-add").addEventListener("click", addTicker);
  $("md-new").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTicker();
    }
  });
  function addTicker() {
    var v = $("md-new").value.trim().toUpperCase();
    if (!/^[A-Z0-9.^=\-]{1,20}$/.test(v)) {
      status("Use a Yahoo Finance symbol: letters, numbers and . ^ = - only.", true);
      return;
    }
    if (
      state.extra.indexOf(v) < 0 &&
      !PRESETS.some(function (p) {
        return p[0] === v;
      })
    )
      state.extra.push(v);
    if (state.tickers.indexOf(v) < 0) state.tickers.push(v);
    $("md-new").value = "";
    status("");
    render();
  }
  $("md-run").addEventListener("click", run);
  $("md-show").addEventListener("click", function () {
    var c = $("md-code");
    c.hidden = !c.hidden;
    this.textContent = c.hidden ? "Show the Python script" : "Hide the Python script";
  });
  function openScript() {
    $("md-code").hidden = false;
    $("md-show").textContent = "Hide the Python script";
  }
  $("md-copy").addEventListener("click", function () {
    var b = this;
    var done = function () {
      b.textContent = "Copied";
      setTimeout(function () {
        b.textContent = "Copy";
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(script()).then(done, function () {});
  });

  render();
})();
