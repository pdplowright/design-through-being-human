// Lets Philip edit the text in the preview. Remove this file and its script tag before the page goes live.
(function () {
  if (!/^(deploy-preview-|localhost)/.test(location.hostname) && location.protocol !== "file:") return;
  var KEY = "teaching-edits-1";
  var items = Array.prototype.slice.call(document.querySelectorAll("main h1, main h2, main p, main li, main th, main td, main figcaption"))
    .filter(function (e) { return !e.querySelector("p, li, h2") && !e.closest("[hidden]"); });
  var was = items.map(function (e) { return e.innerHTML; });

  var css = document.createElement("style");
  css.textContent = "[contenteditable]{cursor:text;border-radius:2px}[contenteditable]:hover{box-shadow:0 0 0 4px rgba(255,123,0,.35)}[contenteditable]:focus{outline:2px solid #ff7b00;outline-offset:4px;box-shadow:none}[contenteditable]:empty{min-height:1.4em;min-width:3em;background:rgba(255,123,0,.2)}[data-changed]{background:rgba(255,123,0,.18)}" +
    ".editbar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:8px var(--side);background:#ff7b00;color:#0a0a0a;font-size:.9375rem}.editbar p{flex:1 1 260px;font-weight:700}.editbar button,.editbox button{padding:8px 14px;border:2px solid #0a0a0a;background:#fff;color:#0a0a0a;font:inherit;font-weight:700;cursor:pointer}.editbar button:disabled{opacity:.55;cursor:default}" +
    ".editbox{width:min(720px,92vw);border:2px solid #0a0a0a;padding:24px}.editbox::backdrop{background:rgba(0,0,0,.5)}.editbox textarea{width:100%;height:45vh;margin:14px 0;font:inherit;font-size:.9375rem;padding:12px}.editbox div{display:flex;gap:12px}";
  document.head.appendChild(css);

  var bar = document.createElement("div");
  bar.className = "editbar";
  bar.innerHTML = '<p role="status"></p><button type="button">Get my changes</button><button type="button">Undo all</button>';
  document.body.insertBefore(bar, document.body.firstChild);
  var status = bar.querySelector("p"), get = bar.querySelectorAll("button")[0], undo = bar.querySelectorAll("button")[1];

  var box = document.createElement("dialog");
  box.className = "editbox";
  box.innerHTML = '<p><strong>Copy this and paste it into the chat with Claude.</strong></p><textarea readonly aria-label="Your changes"></textarea><div><button type="button">Copy</button><button type="button">Close</button></div>';
  document.body.appendChild(box);
  var area = box.querySelector("textarea"), copy = box.querySelectorAll("button")[0], close = box.querySelectorAll("button")[1];

  function plain(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    d.querySelectorAll("br").forEach(function (b) { b.replaceWith("\n"); });
    d.querySelectorAll("em, i").forEach(function (e) { e.replaceWith("*" + e.textContent + "*"); });
    d.querySelectorAll("strong, b").forEach(function (e) { e.replaceWith("**" + e.textContent + "**"); });
    return d.textContent.replace(/\u00a0/g, " ").trim();
  }
  function changed() {
    return items.map(function (e, i) { return i; }).filter(function (i) { return plain(items[i].innerHTML) !== plain(was[i]); });
  }
  function refresh(save) {
    var list = changed();
    items.forEach(function (e, i) { e.toggleAttribute("data-changed", list.indexOf(i) > -1); });
    status.textContent = list.length ? list.length + (list.length === 1 ? " change" : " changes") + ", saved in this browser" : "Click any text to change it";
    get.disabled = undo.disabled = !list.length;
    if (save) try { localStorage.setItem(KEY, JSON.stringify(list.map(function (i) { return { was: was[i], n: i, now: items[i].innerHTML }; }))); } catch (e) { status.textContent = list.length + " changes, not saved. Copy them before you leave."; }
  }
  try {
    (JSON.parse(localStorage.getItem(KEY)) || []).forEach(function (s) { var n = was[s.n] === s.was ? s.n : was.indexOf(s.was); if (n > -1) items[n].innerHTML = s.now; });
  } catch (e) {}

  items.forEach(function (e) {
    e.setAttribute("contenteditable", "true");
    e.spellcheck = true;
    e.addEventListener("input", function () { refresh(true); });
    e.addEventListener("keydown", function (k) {
      if (k.key === "Enter") { k.preventDefault(); document.execCommand("insertLineBreak"); }
      if (k.key === "Escape") e.blur();
    });
    e.addEventListener("paste", function (p) {
      p.preventDefault();
      document.execCommand("insertText", false, p.clipboardData.getData("text/plain"));
    });
  });
  get.addEventListener("click", function () {
    area.value = "Changes to the Teaching page\n\n" + changed().map(function (i) {
      var s = items[i].closest(".idea"), h = s && s.querySelector("h2"), n = h ? plain(was[items.indexOf(h)]) : "Top of the page";
      return "[" + n + "]\nWas: " + plain(was[i]) + "\nNow: " + (plain(items[i].innerHTML) || "(removed)");
    }).join("\n\n");
    copy.textContent = "Copy";
    box.showModal();
    area.select();
  });
  copy.addEventListener("click", function () {
    area.select();
    (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).then(function () { copy.textContent = "Copied"; }, function () { copy.textContent = document.execCommand("copy") ? "Copied" : "Press Ctrl or Cmd + C"; });
  });
  close.addEventListener("click", function () { box.close(); });
  undo.addEventListener("click", function () {
    if (!confirm("Put all the text back to how it was?")) return;
    items.forEach(function (e, i) { e.innerHTML = was[i]; });
    refresh(true);
  });
  refresh(false);
})();
