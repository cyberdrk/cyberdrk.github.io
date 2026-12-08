---
layout: v7project
title: Caesar Cipher
permalink: /projects/caesar-cipher/
description: Type a message, pick a shift or a code word, and get the coded text. Paste it back with the same shift or code word to get the original.
nav: false
---

## Try It

<div class="md-form" id="cc-app">
  <div class="md-step">
    <h3>1. Encode or Decode</h3>
    <div class="md-chips" role="group" aria-label="Mode">
      <button type="button" class="md-chip" data-mode="enc" aria-pressed="true">Encode</button>
      <button type="button" class="md-chip" data-mode="dec" aria-pressed="false">Decode</button>
    </div>
  </div>
  <div class="md-step">
    <h3>2. Text</h3>
    <label class="md-group" for="cc-in" id="cc-in-label">Message to encode</label>
    <textarea class="md-input cc-text" id="cc-in" rows="4" spellcheck="false" placeholder="Type or paste text here">Meet me at the Gateway at 7.</textarea>
  </div>
  <div class="md-step">
    <h3>3. Key</h3>
    <div class="md-chips" role="group" aria-label="Key type">
      <button type="button" class="md-chip" data-key="num" aria-pressed="true">Shift by a number</button>
      <button type="button" class="md-chip" data-key="code" aria-pressed="false">Use a code word</button>
    </div>
    <div id="cc-num-box" class="cc-row">
      <label class="md-group" for="cc-num">Shift</label>
      <input class="md-input cc-num" id="cc-num" type="number" min="1" max="25" step="1" value="3" inputmode="numeric" />
      <input class="cc-range" id="cc-range" type="range" min="1" max="25" step="1" value="3" aria-label="Shift" />
    </div>
    <div id="cc-code-box" class="cc-row" hidden>
      <label class="md-group" for="cc-code">Code word</label>
      <input class="md-input" id="cc-code" type="password" autocomplete="off" spellcheck="false" placeholder="Any word or phrase" />
      <button type="button" class="md-btn" id="cc-peek" aria-pressed="false">Show</button>
    </div>
    <p class="md-status" id="cc-key-note" role="status" aria-live="polite"></p>
  </div>
  <div class="md-step">
    <h3>4. Result</h3>
    <label class="md-group" for="cc-out" id="cc-out-label">Coded text</label>
    <textarea class="md-input cc-text" id="cc-out" rows="4" readonly></textarea>
    <div class="md-actions" style="margin-top: 10px">
      <button type="button" class="md-btn primary" id="cc-copy">Copy</button>
      <button type="button" class="md-btn" id="cc-swap">Swap: use the result as input</button>
    </div>
  </div>
</div>

<noscript><p>This tool needs JavaScript.</p></noscript>

## How It Works

1. **Letters move along the alphabet.** With a shift of 3, A becomes D, B becomes E and Z wraps round to C. Capitals stay capitals.
2. **Digits move too.** With a shift of 3, 7 becomes 0 and 1 becomes 4. Digits wrap round after 9, so they move by the shift divided by 10, keeping the remainder.
3. **Everything else stays.** Spaces, punctuation and emoji are left as they are.
4. **A code word becomes a number.** The page adds up the character codes of the code word (A is 65, a is 97, 1 is 49 and so on). Letters shift by that total divided by 26, keeping the remainder. Digits shift by the total divided by 10, keeping the remainder. "Mumbai", for example, adds up to 603, so letters shift by 5 and digits by 3.
5. **Decoding runs the same shift backwards.** Paste the coded text, choose Decode, and enter the same number or code word.

Everything runs in your browser. Nothing you type is sent anywhere or saved. Share the code word with the person decoding, but not alongside the message.

A Caesar cipher is a puzzle. It is not encryption: anyone can break it by trying all 25 shifts. Do not use it for passwords or private data.

<script defer src="{{ '/assets/js/caesar-demo.js' | relative_url | bust_file_cache }}"></script>
