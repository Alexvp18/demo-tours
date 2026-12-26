const calmado = matchMedia("(prefers-reduced-motion: reduce)").matches;
const movil = matchMedia("(max-width: 860px)").matches;
/* ---------- Ruta: del mar al nevado ---------- */
const N = PARADAS.length;
$("#fotos").innerHTML = PARADAS.map(p => `<img src="img/${p.img}${movil ? "-m" : ""}.webp" alt="">`).join("");
$("#textos").innerHTML = PARADAS.map((p, i) => { const h = i ? "h2" : "h1";
  return `<article><${h}>${p.titulo || p.nombre}</${h}><p>${p.texto}</p><div class="fila"><a class="boton" href="tour/${p.id}/" data-tour="${p.id}">Ver ${tour(p.id).n}</a><span>${dias(tour(p.id).d)} por S/ ${tour(p.id).p}</span></div></article>`; }).join("");
$("#saltos").innerHTML = PARADAS.map(p => `<button type="button">${p.nombre}</button>`).join("");
const fotos = [...document.querySelectorAll("#fotos img")], textos = [...document.querySelectorAll("#textos article")],
      saltos = [...document.querySelectorAll("#saltos button")], nubes = [...document.querySelectorAll(".nubes img")];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const xs = PARADAS.map((_, i) => .1 + i * .8 / (N - 1));
const altEn = pos => { const i = Math.min(N - 2, Math.floor(pos)); return PARADAS[i].alt + (PARADAS[i + 1].alt - PARADAS[i].alt) * suave(0, 1, pos - i); };
let W = 0, H = 0, prog = 0;
const suelo = u => { // u: 0..1 a lo ancho; devuelve y en px
  const pos = lim((u - .1) / .8 * (N - 1), 0, N - 1);
  const base = altEn(pos) / 5364, rugoso = (Math.sin(u * 41) * .018 + Math.sin(u * 97) * .009) * suave(.12, .3, u);
  return H * (.70 - base * .46 - rugoso);
};
function dibujar() {
  W = $("#perfil").clientWidth; H = $("#perfil").clientHeight;
  $("#cerro").setAttribute("viewBox", `0 0 ${W} ${H}`);
  let d = `M0 ${H}`; for (let i = 0; i <= 160; i++) d += `L${(i / 160 * W).toFixed(1)} ${suelo(i / 160).toFixed(1)}`;
  $("#cerroPath").setAttribute("d", d + `L${W} ${H}Z`);
  saltos.forEach((b, i) => b.style.left = xs[i] * 100 + "%");
}
function pintar(p) {
  prog = p; const pos = p * (N - 1), act = Math.round(pos);
  fotos.forEach((f, i) => { const d = pos - i;
    f.style.opacity = i === 0 ? 1 : suave(-.58, -.42, d);
    f.style.visibility = d > -.6 && d < .62 ? "visible" : "hidden";
    if (!calmado) f.style.transform = `scale(${1.02 + lim(d + .6, 0, 1.2) * .3})`; });
  textos.forEach((t, i) => { const o = 1 - suave(.2, .36, Math.abs(pos - i));
    t.style.opacity = o; t.style.visibility = o > .01 ? "visible" : "hidden";
    if (!calmado) t.style.transform = `translateY(${(i - pos) * 90}px)`; });
  const f = pos - Math.floor(pos), n = pos >= N - 1 ? 0 : suave(.22, .48, f) * (1 - suave(.52, .78, f));
  nubes.forEach((c, i) => { c.style.opacity = n; c.style.transform = `translate(${(i % 2 ? 1 : -1) * (f - .5) * 55}vw,0) scale(${1 + f * .7})`; });
  saltos.forEach((b, i) => i === act ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
  $("#altNum").textContent = Math.round(altEn(pos)).toLocaleString("es-PE");
  const u = .1 + p * .8, c = $("#combi"), cw = c.clientWidth, e = cw / 2 / W;
  const y1 = suelo(u - e), y2 = suelo(u + e), ang = Math.atan2(y2 - y1, cw) * 180 / Math.PI;
  c.style.transform = `translate(${u * W - cw / 2}px,${(y1 + y2) / 2 - c.clientHeight + 1}px) rotate(${ang}deg)`;
}
gsap.registerPlugin(ScrollTrigger);
let lenis;
if (!calmado) { lenis = new Lenis({ anchors: { offset: -70 } }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
dibujar(); pintar(0);
const st = ScrollTrigger.create({ trigger: ".ruta", start: "top top", end: "bottom bottom", onUpdate: s => pintar(s.progress), onRefresh: s => { dibujar(); pintar(s.progress); } });
const irA = y => lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y);
saltos.forEach((b, i) => b.onclick = () => irA(st.start + (st.end - st.start) * i / (N - 1)));
ScrollTrigger.create({ trigger: ".tours", start: "top bottom", end: "max", onUpdate: barra, onToggle: barra, onRefresh: barra });

function barra() { $(".barra").classList.toggle("solida", $(".tours").getBoundingClientRect().top <= 70 + $("#perfil").clientHeight); }
/* ---------- Carga ---------- */
(async () => {
  const tope = new Promise(r => setTimeout(r, 4000)); let n = 0;
  const cargadas = Promise.all(fotos.map(f => f.decode().catch(() => {}).then(() => $("#cargaNum").textContent = Math.round(++n / N * 5364))));
  await Promise.race([cargadas, tope]);
  $("#carga").classList.add("fin"); setTimeout(() => $("#carga").remove(), 900);
})();

/* ---------- Tours ---------- */
const fil = { d: 0, c: "" }; let todo = false;
const grupo = (id, ops, k) => { $(id).innerHTML = ops.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${fil[k] == v}">${t}</button>`).join("");
  $(id).onclick = e => { const b = e.target.closest("button"); if (!b) return; fil[k] = k === "d" ? +b.dataset.v : b.dataset.v; todo = false;
    [...$(id).children].forEach(x => x.setAttribute("aria-pressed", x === b)); listar(); }; };
grupo("#fDur", [[0, "Todas"], [1, "Full day"], [2, "2 días"], [3, "3 días"], [4, "4 días"]], "d");
grupo("#fCat", [["", "Todos"], ["Trekking", "Trekking"], ["Vivencial", "Vivencial"], ["City tour", "City tour"], ["Festival", "Festival"]], "c");
const ver = t => { if (!t?.i) return; $("#visorImg").src = `img/${t.i}-m.webp`; $("#visorTxt").textContent = t.n; };
function listar() {
  const r = TOURS.filter(t => (!fil.d || t.d === fil.d) && (!fil.c || t.c.includes(fil.c))), v = todo ? r : r.slice(0, 10);
  $("#cuenta").textContent = r.length ? `${r.length} ${r.length === 1 ? "tour" : "tours"}` : "No hay tours con esa combinación. Prueba otra duración u otro tipo.";
  $("#lista").innerHTML = v.map(t => `<li><a href="tour/${t.id}/" data-tour="${t.id}"${t.id === actual?.id ? ' aria-current="true"' : ""}>${t.i ? `<img src="img/${t.i}-m.webp" alt="" loading="lazy">` : "<i></i>"}<strong>${t.n}</strong><b>S/ ${t.p}</b><span>${dias(t.d)}. ${t.c.join(", ")}</span></a></li>`).join("");
  $("#mas").hidden = v.length === r.length; $("#mas").style.display = v.length === r.length ? "none" : ""; $("#mas").textContent = `Ver los ${r.length} tours`;
  ver(v.find(t => t.i)); ScrollTrigger.refresh();
}
$("#mas").onclick = () => { const n = $("#lista").children.length; todo = true; listar(); $("#lista").children[n]?.firstChild.focus({ preventScroll: true }); };
["mouseover", "focusin"].forEach(ev => $("#lista").addEventListener(ev, e => { const a = e.target.closest("a"); if (a) ver(tour(a.dataset.tour)); }));
listar();

/* ---------- Ficha del tour elegido ---------- */
function mostrar(id, mover) {
  const t = tour(id), f = FICHAS[id]; if (!t || !f) return;
  $("#fTitulo").textContent = t.n; $("#fPortada").classList.toggle("sinfoto", !t.i);
  if (t.i) $("#fImg").src = `img/${t.i}${movil ? "-m" : ""}.webp`; else $("#fImg").removeAttribute("src");
  $("#fRef").textContent = t.ref ? `Foto referencial: ${t.ref}` : "";
  $("#fDatos").innerHTML = fichaHTML(t, f);
  $("#fPagina").href = `tour/${id}/`;
  cargarReserva(t);
  document.querySelectorAll("#lista a").forEach(a => a.dataset.tour === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  ScrollTrigger.refresh();
  if (mover) { medir("view_item", { tour: id }); history.replaceState(null, "", `?tour=${id}`); lenis?.resize(); $("#fTitulo").focus({ preventScroll: true }); irA($("#ficha").getBoundingClientRect().top + scrollY - 60); }
}
document.addEventListener("click", e => { const a = e.target.closest("[data-tour]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); mostrar(a.dataset.tour, true); });
const pedido = new URLSearchParams(location.search).get("tour");
mostrar(tour(pedido) ? pedido : "huaguruncho");
if (tour(pedido)) addEventListener("load", () => mostrar(pedido, true));

/* ---------- Meses ---------- */
let giro = 0;
$("#meses").innerHTML = MESES.map((m, i) => `<button type="button" aria-label="${m[0]}">${m[0].slice(0, 3)}</button>`).join("");
const bm = [...$("#meses").children];
function mes(i) { const m = MESES[i]; let d = (-i * 30 - giro) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; giro += d;
  $("#meses").style.transform = `rotate(${giro}deg)`;
  bm.forEach((b, k) => { b.style.transform = `rotate(${k * 30}deg) translateY(-41cqw) rotate(${-k * 30 - giro}deg)`; b.setAttribute("aria-pressed", k === i); });
  $("#mesN").textContent = m[0]; $("#mesT").textContent = m[1]; const mt = TOURS.find(t => t.n === m[2]); $("#mesB").textContent = `Ver ${m[2]}`; $("#mesB").href = `tour/${mt.id}/`; $("#mesB").dataset.tour = mt.id; $("#mesI").src = `img/${m[3]}-m.webp`; }
bm.forEach((b, i) => b.onclick = () => mes(i)); mes(hoy.getMonth());

$("#creditos").innerHTML = CREDITOS.map(c => `<li><a href="${c.page}">${c.t.replace(/\.\w+$/, "")}</a>, ${c.by}, ${c.licUrl ? `<a href="${c.licUrl}">${c.lic}</a>` : "dominio público"}</li>`).join("") + "<li>Fotos de Wikimedia Commons, recortadas y comprimidas.</li>";

