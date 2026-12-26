/* La web siempre abre desde arriba. Solo va directo a una sección si se llega desde el menú de otra página. */
history.scrollRestoration = "manual";
{ const id = new URLSearchParams(location.search).get("tour"); if (TOURS.some(t => t.id === id)) location.replace(`tour/${id}/`); }
/* Al volver de un tour, el carrusel reaparece en la misma tarjeta y con los mismos filtros */
const previo = (() => { try {
  const v = JSON.parse(sessionStorage.getItem("carrusel")); sessionStorage.removeItem("carrusel");
  const atras = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  return v && (atras || document.referrer.startsWith(location.origin) && document.referrer.includes("/tour/") && location.hash === "#tours") ? v : null;
} catch { return null; } })();
const llegada = (() => {
  const h = location.hash, tipo = performance.getEntriesByType("navigation")[0]?.type;
  const interna = tipo === "navigate" && document.referrer.startsWith(location.origin + "/");
  if (h) try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  if (previo) return "#tours";
  return interna && /^#[\w-]+$/.test(h) && h !== "#inicio" ? h : "";
})();
const calmado = matchMedia("(prefers-reduced-motion: reduce)").matches;
const movil = matchMedia("(max-width: 860px)").matches;
/* ---------- Ruta: del mar al nevado ---------- */
const N = PARADAS.length;
$("#fotos").innerHTML = PARADAS.map((p, i) => `<img ${i ? "data-src" : "src"}="img/${p.img}${movil ? "-m" : ""}.webp" alt="">`).join("");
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
if (!calmado) { lenis = new Lenis(); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
dibujar(); pintar(0);
const st = ScrollTrigger.create({ trigger: ".ruta", start: "top top", end: "bottom bottom", onUpdate: s => pintar(s.progress), onRefresh: s => { dibujar(); pintar(s.progress); } });
const irA = y => lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y);
saltos.forEach((b, i) => b.onclick = () => irA(st.start + (st.end - st.start) * i / (N - 1)));
ScrollTrigger.create({ trigger: ".tours", start: "top bottom", end: "max", onUpdate: barra, onToggle: barra, onRefresh: barra });

function barra() { const y = $(".tours").getBoundingClientRect().top; $(".barra").classList.toggle("solida", y <= 70 + $("#perfil").clientHeight); $(".wsp").classList.toggle("sube", y > innerHeight - 40); $(".wsp").classList.toggle("espera", scrollY < innerHeight * .6); }
barra(); addEventListener("scroll", barra, { passive: true });
/* ---------- Saltos del menú: una cortina tapa el cambio y se aparece directo en la sección ---------- */
const alInicio = y => { lenis?.resize(); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); ScrollTrigger.update(); };
function colocar(h) {
  const d = document.querySelector(h); if (!d) return;
  alInicio(h === "#inicio" ? 0 : Math.max(0, d.getBoundingClientRect().top + scrollY - (h === "#tours" ? 80 : $(".barra").offsetHeight)));
  d.tabIndex = -1; d.focus({ preventScroll: true });
}
const saltar = h => viajar(() => colocar(h));
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || a.getAttribute("href").length < 2) return;
  e.preventDefault(); saltar(a.getAttribute("href"));
});

/* ---------- Entrada: solo espera la primera foto; las demás bajan después, sin frenar a nadie ---------- */
(async () => {
  const c = $("#carga"), via = $(".via");
  let visto = false; try { visto = !!sessionStorage.getItem("visto"); sessionStorage.setItem("visto", "1"); } catch {}
  const resto = async () => { for (const f of fotos.slice(1)) { f.src = f.dataset.src; await f.decode().catch(() => {}); } };
  lenis?.stop(); requestAnimationFrame(() => via.style.setProperty("--p", 1));
  if (llegada) {
    await Promise.race([document.fonts.ready, espera(500)]);
    medirCarril(); colocar(llegada);
    if (previo) irTarjeta(puntos[Math.max(0, [...carril.children].findIndex(x => x.firstChild.dataset.tour === previo.id))], true);
  } else {
    await Promise.all([Promise.race([fotos[0].decode().catch(() => {}), espera(1800)]), espera(calmado || visto ? 0 : 450)]);
    alInicio(0);
    if (!calmado) { document.body.classList.add("entra"); setTimeout(() => document.body.classList.remove("entra"), 1900); }
  }
  lenis?.start(); c.classList.add(llegada || visto ? "ya" : "fin"); setTimeout(() => c.remove(), 650); resto();
})();

/* ---------- Tours ---------- */
const fil = { d: previo?.d || 0 };
const grupo = (id, ops, k) => { $(id).innerHTML = ops.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${fil[k] == v}">${t}</button>`).join("");
  $(id).onclick = e => { const b = e.target.closest("button"); if (!b) return; fil[k] = +b.dataset.v;
    [...$(id).children].forEach(x => x.setAttribute("aria-pressed", x === b)); listar(); }; };
grupo("#fDur", [[0, "Todas"], [1, "Full day"], [2, "2 días"]], "d");
/* Carrusel: en pantallas grandes la sección se queda fija y las tarjetas avanzan al bajar.
   En celular, pantallas bajas o con movimiento reducido, se desliza con el dedo. */
const grande = matchMedia("(min-width: 861px) and (min-height: 600px) and (min-aspect-ratio: 11/10) and (prefers-reduced-motion: no-preference)");
const seccion = $(".tours"), ventana = $("#ventana"), carril = $("#carril");
let tope = 0, avance = 0, puntos = [0];
const dos = n => String(n).padStart(2, "0");
function listar() {
  const r = TOURS.filter(t => !fil.d || t.d === fil.d);
  $("#cuenta").textContent = r.length ? `${r.length} ${r.length === 1 ? "tour" : "tours"}` : "No hay tours con esa duración. Prueba otra.";
  $("#cTot").textContent = dos(r.length); $(".avance").hidden = !r.length;
  carril.innerHTML = r.map(t => `<li><a href="tour/${t.id}/" data-tour="${t.id}">${t.i ? `<img src="img/${t.i}-m.webp" alt="" loading="lazy">` : ""}<em>${t.c[0]}</em><strong>${t.n}</strong><span>${dias(t.d)}</span><b>S/ ${t.p} <small>por persona</small></b><i aria-hidden="true">↗</i></a></li>`).join("");
  ventana.scrollLeft = 0; medirCarril(); ScrollTrigger.refresh();
  const y = seccion.getBoundingClientRect().top + scrollY; if (grande.matches && scrollY > y) alInicio(y);
  mover();
}
function medirCarril() {
  seccion.classList.toggle("libre", !grande.matches);
  tope = Math.max(0, carril.scrollWidth - ventana.clientWidth);
  const li = [...carril.children]; puntos = li.map(x => tope ? Math.min(1, (x.offsetLeft - li[0].offsetLeft) / tope) : 0);
  seccion.style.height = grande.matches ? `${innerHeight + tope * .6}px` : "";
  if (!grande.matches) carril.style.transform = "";
}
function mover() {
  if (grande.matches) {
    const largo = seccion.offsetHeight - innerHeight;
    avance = largo > 0 ? lim(-seccion.getBoundingClientRect().top / largo) : 0;
    carril.style.transform = `translate3d(${-avance * tope}px,0,0)`;
  } else avance = tope ? lim(ventana.scrollLeft / tope) : 0;
  const n = carril.children.length;
  $("#cNum").textContent = dos(Math.round(avance * (n - 1)) + 1); $("#cBarra").style.transform = `scaleX(${tope ? Math.max(.04, avance) : 1})`;
  $("#antes").disabled = avance <= .001; $("#luego").disabled = !tope || avance >= .999;
}
function irTarjeta(p, ya) {
  if (grande.matches) (ya ? alInicio : irA)(seccion.getBoundingClientRect().top + scrollY + p * (seccion.offsetHeight - innerHeight));
  else ventana.scrollTo({ left: p * tope, behavior: ya || calmado ? "instant" : "smooth" });
}
$("#luego").onclick = () => irTarjeta(puntos.find(p => p > avance + .005) ?? 1);
$("#antes").onclick = () => irTarjeta(puntos.findLast(p => p < avance - .005) ?? 0);
ventana.addEventListener("scroll", mover, { passive: true }); addEventListener("scroll", mover, { passive: true });
ScrollTrigger.addEventListener("refreshInit", medirCarril); ScrollTrigger.addEventListener("refresh", mover);
/* Con el teclado, la tarjeta enfocada siempre queda a la vista */
carril.addEventListener("focusin", e => { if (grande.matches && e.target.matches(":focus-visible")) irTarjeta(puntos[[...carril.children].indexOf(e.target.closest("li"))]); });
/* Las fotos se cargan poco antes de llegar, para que ninguna aparezca vacía al avanzar */
new IntersectionObserver((v, o) => { if (!v[0].isIntersecting || !grande.matches) return; carril.querySelectorAll("img").forEach(i => i.loading = "eager"); }, { rootMargin: "100% 0px" }).observe(seccion);
listar();
carril.addEventListener("click", e => { const c = e.target.closest("[data-tour]"); if (c) try { sessionStorage.setItem("carrusel", JSON.stringify({ id: c.dataset.tour, d: fil.d })); } catch {} });

/* ---------- Meses ---------- */
let giro = 0;
$("#meses").innerHTML = MESES.map((m, i) => `<button type="button" aria-label="${m[0]}">${m[0].slice(0, 3)}</button>`).join("");
const bm = [...$("#meses").children];
function mes(i) { const m = MESES[i]; let d = (-i * 30 - giro) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; giro += d;
  $("#meses").style.transform = `rotate(${giro}deg)`;
  bm.forEach((b, k) => { b.style.transform = `rotate(${k * 30}deg) translateY(-41cqw) rotate(${-k * 30 - giro}deg)`; b.setAttribute("aria-pressed", k === i); });
  $("#mesN").textContent = m[0]; $("#mesT").textContent = m[1]; const mt = TOURS.find(t => t.n === m[2]); $("#mesB").textContent = `Ver ${m[2]}`; $("#mesB").href = `tour/${mt.id}/`; $("#mesB").dataset.tour = mt.id; $("#mesI").src = `img/${m[3]}-m.webp`; }
bm.forEach((b, i) => b.onclick = () => mes(i)); mes(hoy.getMonth());

/* ---------- Testimonios ---------- */
{
  const lista = $("#voces");
  if (!TESTIMONIOS.length) $(".voces").hidden = true;
  $("#vNota").textContent = TESTIMONIOS.some(v => v.ejemplo) ? "Testimonios de ejemplo. Aquí irán las opiniones reales de tus viajeros." : "";
  lista.innerHTML = TESTIMONIOS.map(v => { const t = tour(v.id); return `<li><figure><img src="img/${t.i}-m.webp" alt="" loading="lazy" width="900" height="600"><blockquote>${v.t}</blockquote><figcaption><b>${v.n}</b><a href="tour/${t.id}/" data-tour="${t.id}">${t.n}</a></figcaption></figure></li>`; }).join("");
  const li = [...lista.children]; let cual = 0;
  const centro = x => x.offsetLeft - lista.offsetLeft + x.offsetWidth / 2 - lista.clientWidth / 2;
  const marcar = () => { cual = li.reduce((m, x, i) => Math.abs(centro(x) - lista.scrollLeft) < Math.abs(centro(li[m]) - lista.scrollLeft) ? i : m, 0); li.forEach((x, i) => x.classList.toggle("activa", i === cual)); };
  const ir = (i, ya) => lista.scrollTo({ left: centro(li[(i + li.length) % li.length]), behavior: ya || calmado ? "instant" : "smooth" });
  if (li.length) {
    $("#vAntes").onclick = () => ir(cual - 1); $("#vLuego").onclick = () => ir(cual + 1);
    lista.addEventListener("scroll", marcar, { passive: true });
    lista.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); ir(cual + (e.key === "ArrowRight" ? 1 : -1)); } });
    new ResizeObserver(() => ir(cual, true)).observe(lista); ir(1, true); marcar();
  }
}

$("#creditos").innerHTML = CREDITOS.map(c => `<li><a href="${c.page}">${c.t.replace(/\.\w+$/, "")}</a>, ${c.by}, ${c.licUrl ? `<a href="${c.licUrl}">${c.lic}</a>` : "dominio público"}</li>`).join("") + "<li>Fotos de Wikimedia Commons, recortadas y comprimidas.</li>";

