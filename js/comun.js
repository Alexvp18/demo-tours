/* Funciones compartidas por todas las páginas: WhatsApp, reserva, formularios, cookies y medición. */
const $ = s => document.querySelector(s);
const RAIZ = new URL("../", document.currentScript.src).href;
const wa = t => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
const abrirWA = t => CONFIG.demo ? muestra(t) : open(wa(t), "_blank", "noopener");
document.querySelectorAll("[data-wa]").forEach(a => {
  if (CONFIG.demo) a.onclick = e => { e.preventDefault(); muestra(a.dataset.wa); };
  else { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; }
});
/* En la web de muestra se enseña el mensaje en lugar de enviarlo */
function muestra(t) {
  const d = document.createElement("dialog"); d.className = "muestra"; d.setAttribute("aria-labelledby", "mTit");
  d.innerHTML = `<h2 id="mTit">Este mensaje llegaría a tu WhatsApp</h2><p class="burbuja"></p><p>Es una demostración: no se envió nada. En la web de tu agencia, el cliente lo mandaría directo a tu número.</p><div><button type="button" class="boton">Seguir viendo</button></div>`;
  d.querySelector(".burbuja").textContent = t;
  if (CONFIG.demoContacto) { const a = document.createElement("a"); a.className = "boton rojo"; a.href = CONFIG.demoContacto; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Quiero una web así"; d.querySelector("div").append(a); }
  d.querySelector("button").onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}

/* ---------- Cortina con la combi: tapa la pantalla mientras se cambia de sección o de página ---------- */
const espera = ms => new Promise(r => setTimeout(r, ms));
const sinAnimar = matchMedia("(prefers-reduced-motion: reduce)");
let viajando = false;
/* Dentro de la portada: tapa, cambia y destapa en unas 7 décimas de segundo */
async function viajar(cambio) {
  if (viajando) return; if (sinAnimar.matches) return cambio();
  viajando = true; const t = $("#telon");
  t.classList.add("tapa"); await espera(210);
  cambio(); await espera(230);
  t.classList.add("abre"); await espera(300);
  t.classList.remove("tapa", "abre"); viajando = false;
}
/* Hacia otra página: se empieza a cargar enseguida; la combi solo acompaña lo que tarde de verdad */
function partir(url) {
  if (!sinAnimar.matches) $("#telon").classList.add("tapa");
  setTimeout(() => location.href = url, sinAnimar.matches ? 0 : 120);
}
/* Al acercar el mouse o el dedo a un enlace, su página se adelanta */
const adelantadas = new Set();
["pointerover", "touchstart", "focusin"].forEach(ev => document.addEventListener(ev, e => {
  const a = e.target.closest?.("a[href]"); if (!a || a.origin !== location.origin || a.pathname === location.pathname || adelantadas.has(a.pathname) || navigator.connection?.saveData) return;
  adelantadas.add(a.pathname); const l = document.createElement("link"); l.rel = "prefetch"; l.href = a.origin + a.pathname; document.head.append(l);
}, { passive: true }));
document.addEventListener("click", e => {
  const a = e.target.closest('.barra nav a[href$="contacto/"], [data-tour], .otros a');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.pathname === location.pathname) return;
  e.preventDefault(); partir(a.href);
});
/* Botones que siguen un poco al cursor */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !sinAnimar.matches) document.querySelectorAll(".iman, form .boton").forEach(b => {
  b.classList.add("iman");
  b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(), [x, y] = (b.style.translate || "0 0").split(" ").map(parseFloat);
    b.classList.add("tira"); b.style.translate = `${((e.clientX - r.left + x - r.width / 2) * .2).toFixed(1)}px ${((e.clientY - r.top + (y || 0) - r.height / 2) * .3).toFixed(1)}px`; });
  b.addEventListener("pointerleave", () => { b.classList.remove("tira"); b.style.translate = ""; });
});
/* Al volver con el botón Atrás, la página puede aparecer tal como quedó: se quita la cortina */
addEventListener("pageshow", e => { if (e.persisted) { $("#telon")?.classList.remove("tapa", "abre"); viajando = false; } });

/* ---------- Medición: solo con Google Analytics configurado y permiso del visitante ---------- */
const memoria = { get: () => { try { return localStorage.getItem("cookies"); } catch { return null; } }, set: v => { try { localStorage.setItem("cookies", v); } catch {} } };
let midiendo = false;
const medir = (evento, datos) => { if (midiendo) gtag("event", evento, datos); };
function activarMedicion() {
  if (midiendo || !CONFIG.ga4) return; midiendo = true;
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date()); gtag("config", CONFIG.ga4);
  const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.ga4}`; document.head.append(s);
}
function borrarCookies() {
  document.cookie.split("; ").map(c => c.split("=")[0]).filter(n => n.startsWith("_ga")).forEach(n =>
    ["", location.hostname, "." + location.hostname.replace(/^www\./, "")].forEach(d => document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`));
}
function pedirCookies() {
  if ($(".galletas")) return;
  const d = document.createElement("section"); d.className = "galletas"; d.setAttribute("aria-label", "Cookies");
  d.innerHTML = `<p>¿Nos dejas usar cookies de Google Analytics para saber qué tours interesan más? La web funciona igual si no aceptas. <a href="${RAIZ}privacidad/#cookies">Más información</a></p><div><button type="button" class="boton" data-r="no">Rechazar</button><button type="button" class="boton" data-r="si">Aceptar</button></div>`;
  d.onclick = e => { const r = e.target.dataset.r; if (!r) return; const antes = memoria.get(); memoria.set(r); d.remove();
    if (r === "si") activarMedicion(); else { borrarCookies(); if (antes === "si") location.reload(); } };
  document.body.append(d);
}
if (CONFIG.ga4) {
  const r = memoria.get(); if (r === "si") activarMedicion(); else if (r !== "no") pedirCookies();
  document.querySelectorAll("[data-cookies]").forEach(b => { b.hidden = false; b.onclick = pedirCookies; });
}

/* ---------- Reserva ---------- */
const tour = id => TOURS.find(t => t.id === id);
const hoy = new Date(), fmt = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long" });
const DIAS = { finde: [0, 6], dom: [0], sab: [6], vie: [5], diario: [0, 1, 2, 3, 4, 5, 6] };
function fechas(s) {
  if (Array.isArray(s)) return s;
  if (s === "evento") return ["Próxima edición, por confirmar"];
  const r = []; for (let i = 2; r.length < 10; i++) { const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i); if (DIAS[s].includes(f.getDay())) r.push(fmt.format(f)); }
  return r;
}
let actual, viajeros = 2;
const total = () => { $("#viajeros").textContent = viajeros; $("#total").textContent = `S/ ${(viajeros * actual.p).toLocaleString("es-PE")}`; };
function cargarReserva(t) {
  const f = FICHAS[t.id]; actual = t;
  $("#fPrecio").innerHTML = `<b>S/ ${t.p}</b> por persona <s>S/&nbsp;${f.pa}</s>`;
  $("#fecha").innerHTML = fechas(f.salida).map(x => `<option>${x}</option>`).join("");
  $("#puntoTxt").textContent = f.turno ? "Horario" : "Punto de embarque";
  $("#punto").innerHTML = (f.e ? filas(f.e).map(x => { const [h, p] = x.split("="); return `${p}, ${h.toLowerCase()}`; }) : ["Por coordinar"]).map(x => `<option>${x}</option>`).join("");
  $("#err").textContent = ""; total();
}
if ($("#reserva")) {
  document.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { viajeros = Math.min(20, Math.max(1, viajeros + +b.dataset.n)); total(); });
  $("#reserva").onsubmit = e => { e.preventDefault(); const f = e.target, nom = f.nombre.value.trim(), d = FICHAS[actual.id];
    $("#err").textContent = nom ? "" : "Escribe tu nombre para armar la reserva."; f.nombre.setAttribute("aria-invalid", !nom); if (!nom) return f.nombre.focus();
    medir("generate_lead", { tour: actual.id, value: viajeros * actual.p, currency: "PEN" });
    abrirWA(`Hola, soy ${nom}. Quiero reservar ${actual.n} (${dias(actual.d)}).\nFecha: ${f.fecha.value}\n${d.turno ? "Horario" : d.ant ? "Embarque la noche anterior" : "Embarque"}: ${f.punto.value}\nViajeros: ${viajeros}\nTotal estimado: S/ ${viajeros * actual.p}`); };
  if (document.body.dataset.pagina) { cargarReserva(tour(document.body.dataset.pagina)); medir("view_item", { tour: actual.id }); }
}

/* ---------- Contacto y Libro de Reclamaciones ---------- */
document.querySelectorAll("form[data-envio]").forEach(f => f.onsubmit = async e => {
  e.preventDefault(); const est = f.querySelector(".estado"), b = f.querySelector("button.boton"), libro = f.dataset.envio === "reclamo";
  const campos = [...new FormData(f)].filter(([k]) => k !== "acepto" && k !== "botcheck").map(([k, v]) => [k, v.trim()]);
  est.textContent = "";
  if (CONFIG.demo || !CONFIG.web3forms) {
    if (libro) return;
    const c = Object.fromEntries(campos); abrirWA(`Hola, soy ${c.Nombre} (${c.Correo}).\n${c.Mensaje}`); return;
  }
  if (f.botcheck.checked) return;
  const ahora = new Date(), num = ahora.toISOString().replace(/\D/g, "").slice(0, 14), fecha = ahora.toLocaleString("es-PE", { dateStyle: "long", timeStyle: "short", timeZone: "America/Lima" });
  if (libro) campos.unshift(["Hoja de reclamación", num], ["Fecha", fecha]);
  b.disabled = true; est.textContent = "Enviando…";
  try {
    const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: CONFIG.web3forms, subject: libro ? `Libro de Reclamaciones: hoja ${num}` : "Consulta desde la web", from_name: CONFIG.marca, replyto: f.elements.Correo.value, ...Object.fromEntries(campos) }) });
    if (!r.ok || !(await r.json()).success) throw 0;
    medir(libro ? "reclamo_enviado" : "contacto_enviado");
    const d = document.createElement("div"); d.className = "copia"; d.tabIndex = -1;
    const h = document.createElement("h2"); h.textContent = libro ? "Reclamo registrado" : "Mensaje enviado"; d.append(h);
    const p = document.createElement("p"); p.textContent = libro ? "Guarda o imprime esta copia. Te responderemos en un máximo de 15 días hábiles." : "Te responderemos al correo que dejaste."; d.append(p);
    if (libro) { const dl = document.createElement("dl"); dl.className = "datos"; campos.filter(c => c[1]).forEach(([k, v]) => { const t = document.createElement("dt"), x = document.createElement("dd"); t.textContent = k; x.textContent = v; dl.append(t, x); });
      const i = document.createElement("button"); i.type = "button"; i.className = "boton"; i.textContent = "Imprimir o guardar en PDF"; i.onclick = () => print(); d.append(dl, i); }
    f.replaceWith(d); d.focus();
  } catch { b.disabled = false; est.textContent = "No se pudo enviar. Revisa tu conexión y vuelve a intentarlo; tus datos siguen en el formulario."; }
});
