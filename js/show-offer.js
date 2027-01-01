/* Fills the offer section from offer.js. Kept apart from main.js so a bad offer cannot stop the page. */
(() => {
  const box = document.querySelector("#offers");
  const ownComputer = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  const MONTHS = "january february march april may june july august september october november december".split(" ");

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const note = text => { if (ownComputer) { box.append(el("p", "o-note", text + " Only you see this note, on your own computer.")); box.hidden = false; } };

  function readDay(text) {
    const m = /^(\d{1,2})\s+([a-z]{3,})\s+(\d{4})$/i.exec(text);
    const month = m ? MONTHS.findIndex(x => x.startsWith(m[2].toLowerCase())) : -1;
    if (month < 0) return null;
    const day = +m[1], year = +m[3], end = new Date(year, month, day, 23, 59, 59);
    if (end.getMonth() !== month || !day) return null;
    const name = MONTHS[month][0].toUpperCase() + MONTHS[month].slice(1);
    const monthEnds = new Date(year, month + 1, 0).getDate() === day;
    return { end, label: monthEnds ? `${name} ${year}` : `${day} ${name} ${year}` };
  }

  function photo(src, alt) {
    const pic = el("div", "n-pic"), img = el("img");
    const drop = () => { pic.remove(); box.classList.add("plain"); };
    img.alt = alt; img.loading = "lazy"; img.decoding = "async"; img.width = 1400; img.height = 1200;
    img.onerror = () => { drop(); note("The offer photo did not load. Check the photo line in offer.js."); };
    if (src.startsWith("https://images.unsplash.com/")) {
      const at = w => `${src.split("?")[0]}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 6 / 7)}&q=75`;
      img.sizes = "(min-width:960px) 58vw, 100vw";
      img.srcset = [480, 800, 1200, 1800].map(w => `${at(w)} ${w}w`).join(", ");
      img.src = at(1400);
    } else img.src = src;
    pic.append(img);
    return pic;
  }

  function render() {
    const o = window.OFFER;
    if (!o) return note("The offer is hidden because offer.js has a typing mistake. Look for a missing quote mark or comma.");
    const get = k => String(o[k] ?? "").trim();
    if (get("show").toLowerCase() === "no") return note("The offer is hidden because show is set to \"no\" in offer.js.");
    for (const k of ["title", "price", "button", "whatsappMessage"]) if (!get(k)) return note(`The offer is hidden because ${k} is empty in offer.js.`);

    const last = get("lastDay"), day = last && readDay(last);
    if (last && !day) return note(`The offer is hidden because lastDay "${last}" is not a date. Write it like "31 March 2027".`);
    if (day && new Date() > day.end) return note(`The offer is hidden because it ended on ${last}.`);

    const body = el("div", "n-body"), price = el("p", "price"), list = el("dl");
    price.append(el("strong", "", get("price")), " " + get("priceNote"));
    const rows = [].concat(o.details ?? []).map(String).filter(x => x.trim()).map(x => {
      const i = x.indexOf(":");
      return i < 0 ? [x.trim(), ""] : [x.slice(0, i).trim(), x.slice(i + 1).trim()];
    });
    if (day) rows.push(["Valid till", day.label]);
    for (const [name, value] of rows) { const r = el("div"); r.append(el("dt", "", name), el("dd", "", value)); list.append(r); }

    const btn = el("a", "btn", get("button"));
    btn.href = "https://wa.me/919830445462?text=" + encodeURIComponent(get("whatsappMessage"));
    btn.target = "_blank"; btn.rel = "noopener";

    body.append(el("h2", "", get("title")), price);
    if (get("description")) body.append(el("p", "", get("description")));
    if (rows.length) body.append(list);
    body.append(btn);

    if (get("photo")) box.append(photo(get("photo"), get("photoDescription"))); else box.classList.add("plain");
    box.append(body);
    box.hidden = false;
  }
  render();
})();
