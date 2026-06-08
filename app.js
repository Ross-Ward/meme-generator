/* FOUNDRY-BUILT · Meme Generator — Foundry Tools (web surface).
   Native Canvas. Top/bottom captions, classic outlined Impact style, live preview,
   download PNG. Image stays on your device. */
(function () {
  "use strict";
  const { el, dropzone, download, readFile } = RW;
  const app = document.getElementById("app");
  let img = null;

  function render() {
    const dz = el("div.rw-drop", { id: "drop" }, "Drop an image here, or click to choose.");
    dropzone(dz, async files => {
      const url = await readFile(files[0], "url"); const im = new Image();
      await new Promise(r => { im.onload = r; im.src = url; }); img = im; draw();
    }, { accept: "image/*" });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-grid.cols-2", { style: { marginTop: "1rem" } },
        field("Top text", input("top", "TOP TEXT")),
        field("Bottom text", input("bot", "BOTTOM TEXT"))),
      el("div.rw-row", null,
        el("label.rw-label", { style: { margin: 0 } }, "Font size:"),
        el("input", { id: "fs", type: "range", min: "20", max: "120", value: "56", style: { width: "160px" }, oninput: draw }),
        el("label", { style: { display: "flex", gap: ".4rem", alignItems: "center", fontWeight: "600" } },
          el("input", { id: "caps", type: "checkbox", checked: "", onchange: draw }), "UPPERCASE")),
      el("div", { id: "wrap", style: { textAlign: "center", margin: "1rem 0" } }),
      el("div.rw-row", { style: { justifyContent: "center" } },
        el("button.rw-btn", { onclick: save }, "Download PNG"))));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    draw();
  }
  function field(l, c) { return el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, l), c); }
  function input(id, ph) { return el("input", { id, type: "text", placeholder: ph, oninput: draw }); }

  function draw() {
    const wrap = document.getElementById("wrap");
    if (!img) { wrap.replaceChildren(el("p.rw-note", null, "Add an image to start.")); return; }
    const cv = document.createElement("canvas");
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const fs = +document.getElementById("fs").value * (cv.width / 500);
    const caps = document.getElementById("caps").checked;
    ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = "center"; ctx.lineJoin = "round";
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; ctx.lineWidth = fs / 12;
    const t = v => caps ? v.toUpperCase() : v;
    const label = (txt, y, baseline) => {
      if (!txt) return; ctx.textBaseline = baseline;
      wrapText(ctx, t(txt), cv.width / 2, y, cv.width * 0.92, fs * 1.05, baseline === "top");
    };
    label(document.getElementById("top").value, fs * 0.3, "top");
    label(document.getElementById("bot").value, cv.height - fs * 0.3, "bottom");
    cv.style.maxWidth = "100%"; cv.style.height = "auto";
    cv.style.border = "1px solid var(--rw-line)"; cv.style.borderRadius = "8px";
    wrap.replaceChildren(cv);
  }

  function wrapText(ctx, text, x, y, maxW, lh, fromTop) {
    const words = text.split(/\s+/); const lines = []; let line = "";
    for (const w of words) { const test = line ? line + " " + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
    if (line) lines.push(line);
    lines.forEach((ln, i) => {
      const yy = fromTop ? y + i * lh : y - (lines.length - 1 - i) * lh;
      ctx.strokeText(ln, x, yy); ctx.fillText(ln, x, yy);
    });
  }

  function save() {
    const cv = document.querySelector("#wrap canvas");
    if (cv) cv.toBlob(b => download(b, "meme.png"), "image/png");
  }

  render();
})();
