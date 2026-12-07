---
layout: v7project
title: Market Data Downloader
permalink: /projects/market-data-downloader/
description: Pick tickers and data points, then download an Excel file here or copy a Python script for Google Colab.
nav: false
---

At Nixa Asset Management I built a pandas tool that pulls listed-company and market data from Yahoo Finance into Excel. Peer benchmarking no longer meant copying numbers by hand. This public version lets you choose any tickers and data points.

- **Built:** for the investments team at Nixa Asset Management in 2025, and rebuilt as a public tool in 2026.
- **What it replaced:** pulling prices and peer metrics by hand for every deal.
- **Built with:** Python, pandas, yfinance and openpyxl. The version on this page uses JavaScript and SheetJS.
- **Output:** one Excel sheet per ticker, plus a Fundamentals sheet.
- **Code:** [Yfinance-data-fetcher on GitHub](https://github.com/cyberdrk/Yfinance-data-fetcher)

## Try It

<div class="md-form" id="md-app">
  <div class="md-step">
    <h3>1. Tickers</h3>
    <div class="md-chips" id="md-tickers"></div>
    <div class="md-add">
      <label class="md-group" for="md-new" style="flex-basis: 100%; margin: 0">Add any Yahoo Finance symbol</label>
      <input class="md-input" id="md-new" type="text" placeholder="For example INFY.NS or AAPL" autocomplete="off" spellcheck="false" maxlength="20" />
      <button type="button" class="md-btn" id="md-add">Add</button>
    </div>
  </div>
  <div class="md-step">
    <h3>2. Data Points</h3>
    <div id="md-fields"></div>
  </div>
  <div class="md-step">
    <h3>3. Period and Frequency</h3>
    <p class="md-group">Period</p>
    <div class="md-chips" id="md-period"></div>
    <p class="md-group">Frequency</p>
    <div class="md-chips" id="md-interval"></div>
  </div>
  <div class="md-step">
    <h3>4. Get the Data</h3>
    <div class="md-actions">
      <button type="button" class="md-btn primary" id="md-run">Download Excel</button>
      <button type="button" class="md-btn" id="md-show">Show the Python script</button>
    </div>
    <p class="md-status" id="md-status" role="status" aria-live="polite"></p>
    <div class="md-preview" id="md-preview"></div>
    <div class="md-code" id="md-code" hidden>
      <button type="button" class="md-btn" id="md-copy">Copy</button>
      <pre><code id="md-script"></code></pre>
    </div>
  </div>
</div>

<noscript><p>The tool needs JavaScript. The Python script is on <a href="https://github.com/cyberdrk/Yfinance-data-fetcher">GitHub</a>.</p></noscript>

## How It Works

1. **Pick the tickers.** Use any symbol Yahoo Finance knows. NSE stocks end in `.NS` and BSE stocks in `.BO`. Indices start with `^` (`^NSEI` is the Nifty 50). Commodities end in `=F` (`GC=F` is gold), and currencies end in `=X`.
2. **Pick the data points.** Choose daily, weekly or monthly price history, plus fundamentals such as enterprise value, EBITDA, P/E and margins.
3. **Download here.** The page fetches price history in your browser and builds the Excel file. Yahoo Finance does not accept requests straight from a web page, so the page goes through a free public relay. Fundamentals other than price, currency and 52-week range need the Python script.
4. **Or run the script.** The page writes a pandas and yfinance script for exactly what you picked. In Google Colab, run `!pip install -q yfinance openpyxl` in the first cell, paste the script into the next cell and run it. It downloads `market_data.xlsx`.

Yahoo Finance data through yfinance is unofficial and meant for personal research. Some fields are missing for some tickers, especially indices and commodities.

<script defer src="{{ '/assets/js/market-data-demo.js' | relative_url | bust_file_cache }}"></script>
