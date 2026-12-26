/* Crea las páginas a partir de js/config.js, js/datos.js, js/fichas.js y js/creditos.js.
   Uso: node generar.mjs
   Siempre actualiza la web local. La carpeta publicar/ solo se crea si config.js está completo. */
import { createHash } from "node:crypto"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)); process.chdir(AQUI);
const leer = f => fs.readFileSync(f, "utf8");
/* Cada css y js lleva una marca de su contenido: si cambia, el navegador no usa la copia guardada de antes. */
const marcas = {}, marcaDe = f => marcas[f] ??= createHash("sha1").update(leer(f)).digest("hex").slice(0, 8);
const conMarca = s => s.replace(/((?:href|src)="[^"?]*?)((?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, a, f) => `${a}${f}?v=${marcaDe(f)}"`);
const escribir = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, f.endsWith(".html") ? conMarca(s) : s); };
const { TESTIMONIOS, CONFIG: C, TOURS, PARADAS, MESES, FICHAS, CREDITOS, fichaHTML, dias } =
  new Function(["config", "datos", "fichas", "creditos", "ficha"].map(f => leer(`js/${f}.js`)).join("\n") + "\nreturn {TESTIMONIOS,CONFIG,TOURS,PARADAS,MESES,FICHAS,CREDITOS,fichaHTML,dias}")();
const e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const dominio = C.dominio.trim().replace(/\/+$/, "");
const base = dominio ? new URL(dominio).pathname.replace(/\/*$/, "/") : "/";
const falta = (v, n) => v ? e(v) : `<mark>[Por completar: ${n}]</mark>`;

/* ---------- Revisión ---------- */
const errores = [], avisos = [], pendientes = [];
const ids = new Set();
for (const t of TOURS) {
  const f = FICHAS[t.id];
  if (!/^[a-z0-9-]+$/.test(t.id)) errores.push(`${t.n}: el id "${t.id}" solo puede tener minúsculas, números y guiones`);
  if (ids.has(t.id)) errores.push(`El id "${t.id}" está repetido en datos.js`); ids.add(t.id);
  if (!f) { errores.push(`${t.n}: no tiene ficha en fichas.js`); continue; }
  if (!(t.p > 0)) errores.push(`${t.n}: el precio no es válido`);
  if (!t.i) avisos.push(`${t.n}: no tiene foto`);
  else {
    for (const s of ["", "-m"]) if (!fs.existsSync(`img/${t.i}${s}.webp`)) errores.push(`${t.n}: falta img/${t.i}${s}.webp`);
    if (!CREDITOS.some(c => c.k === t.i)) avisos.push(`${t.n}: la foto no tiene crédito en creditos.js`);
  }
  if (f.falta) avisos.push(`${t.n}: ficha incompleta`);
}
for (const p of PARADAS) if (!ids.has(p.id)) errores.push(`La parada ${p.nombre} usa un tour que no existe`);
for (const m of MESES) if (!TOURS.some(t => t.n === m[2])) errores.push(`El mes de ${m[0]} usa un tour que no existe: ${m[2]}`);
for (const v of TESTIMONIOS) if (!ids.has(v.id)) errores.push(`El testimonio de ${v.n} usa un tour que no existe`);
if (!C.demo && TESTIMONIOS.some(v => v.ejemplo)) pendientes.push("TESTIMONIOS en js/datos.js: cambiar los de ejemplo por opiniones reales, o dejar la lista vacía");
if (!C.demo && !C.permisoMarca) pendientes.push("permisoMarca: confirmar el permiso para usar el nombre y el WhatsApp");
for (const [k, n] of Object.entries({ dominio: "dirección de la web", correo: "correo de contacto", razonSocial: "razón social", ruc: "RUC", direccion: "dirección del negocio", web3forms: "clave para recibir los formularios", reserva: "regla de reserva y pago", cancelacion: "regla de cancelación", reprogramacion: "regla de cambio de fecha", agenciaCancela: "regla si cancela la agencia" })) if (!C[k] && !(C.demo && k !== "dominio")) pendientes.push(`${k}: ${n}`);
if (dominio && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[\w-]+)*$/i.test(dominio)) errores.push('dominio: debe ser como "https://www.tudominio.pe"');
if (C.ruc && !/^\d{11}$/.test(C.ruc)) errores.push("ruc: debe tener 11 dígitos");
if (C.ga4 && !/^G-[A-Z0-9]+$/.test(C.ga4)) errores.push('ga4: debe empezar con "G-"');
if (!C.demo && !/^\d{9,15}$/.test(C.whatsapp)) errores.push("whatsapp: solo números, con código de país");
if (errores.length) { console.error("No se generó nada. Corrige esto:\n- " + errores.join("\n- ")); process.exit(1); }

/* ---------- Piezas comunes ---------- */
const ICONO = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23EEE2CB'/%3E%3Cpath d='M3 25 12 10l5 7 4-5 8 13z' fill='%231B4532'/%3E%3C/svg%3E">`;
const cabeza = ({ r, titulo, desc, ruta, img = "huaguruncho", datos, noindex }) => { const oculta = noindex || C.demo;
  const url = dominio + "/" + ruta, foto = fs.existsSync(`img/og/${img}.jpg`) ? `img/og/${img}.jpg` : `img/${img}.webp`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(desc)}">
${oculta ? '<meta name="robots" content="noindex">\n' : ""}<meta name="theme-color" content="#EEE2CB">
<meta property="og:type" content="website"><meta property="og:locale" content="es_PE"><meta property="og:site_name" content="${e(C.marca)}">
<meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}">
${dominio && !noindex ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${dominio}/${foto}">\n<meta name="twitter:card" content="summary_large_image">\n` : ""}${C.searchConsole && !ruta ? `<meta name="google-site-verification" content="${e(C.searchConsole)}">\n` : ""}${ICONO}
<link rel="preload" href="${r}fonts/dela.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}fonts/instrument.woff2" as="font" type="font/woff2" crossorigin>
${!ruta ? `<link rel="preload" as="image" href="img/${PARADAS[0].img}.webp" media="(min-width: 860.1px)" fetchpriority="high"><link rel="preload" as="image" href="img/${PARADAS[0].img}-m.webp" media="(max-width: 860px)" fetchpriority="high">\n` : ""}<link rel="stylesheet" href="${r}css/estilos.css">
${datos && dominio && !C.demo ? `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script>\n` : ""}</head>`;
};
const barra = (r, inicio) => { const h = inicio ? "" : r || "./"; return `<header class="barra${inicio ? "" : " solida"}">
  <a class="marca" href="${inicio ? "#inicio" : h}">${e(C.marca)}</a>${C.demo ? '<a class="sello" href="#demo">Demo</a>' : ""}
  <nav aria-label="Principal">
    <a href="${h}#tours">Tours</a><a href="${h}#cuando">Cuándo ir</a><a href="${h}#nosotros">Nosotros</a><a class="boton iman" href="${r}contacto/">Contacto <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>
  </nav>
</header>`; };
const telefono = C.demo ? "Tu número de WhatsApp" : "+" + C.whatsapp.replace(/^51(\d{3})(\d{3})(\d{3})$/, "51 $1 $2 $3");
const enlaceTel = C.demo ? telefono : `<a href="tel:+${C.whatsapp}">${telefono}</a>`;
const redes = Object.entries(C.redes).filter(x => x[1]);
const pie = (r, inicio) => `<footer>
  ${C.demo ? '<p class="demo" id="demo"><b>Web de demostración.</b> La marca, los precios, las fechas y los datos de contacto son de ejemplo. No se venden tours ni se reciben reservas aquí.</p>' : ""}
  <div class="pie">
    <p>${C.horario.map(e).join("<br>")}</p>
    <p>${enlaceTel}<br>${C.correo ? `<a href="mailto:${e(C.correo)}">${e(C.correo)}</a><br>` : ""}${e(C.ciudad)}</p>
    ${redes.length ? `<p>${redes.map(([n, u]) => `<a href="${e(u)}">${e(n)}</a>`).join("<br>")}</p>` : ""}
    <p><a href="${r}contacto/">Contacto</a><br><a href="${r}condiciones/">Condiciones de viaje</a><br><a href="${r}privacidad/">Privacidad</a><br><a href="${r}libro-de-reclamaciones/">Libro de Reclamaciones</a><button type="button" class="enlace" data-cookies hidden>Configurar cookies</button></p>
    ${inicio ? '<details><summary>Créditos de las fotos</summary><ul id="creditos"></ul></details>' : ""}
  </div>
  ${C.razonSocial ? `<p class="empresa">${e(C.razonSocial)}${C.ruc ? `, RUC ${e(C.ruc)}` : ""}${C.registroTurismo ? `, registro turístico ${e(C.registroTurismo)}` : ""}</p>` : ""}
  <p class="gigante" aria-hidden="true">${e(C.marca)}</p>
  <a class="wsp" aria-label="Escribir por WhatsApp" data-wa="Hola, quisiera información sobre sus tours." href="${C.demo ? "#demo" : `https://wa.me/${C.whatsapp}`}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-3 .78.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.25-.12-1.460-.72-1.690-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.700 6.700 0 0 1-3.350-2.930c-.25-.43.25-.4.72-1.340.08-.16.04-.3-.02-.42l-.76-1.830c-.2-.48-.4-.42-.56-.42h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.070s.89 2.400 1.010 2.570c.12.16 1.750 2.670 4.240 3.740 1.570.68 2.190.74 2.980.62.48-.07 1.460-.6 1.670-1.170.2-.58.2-1.070.14-1.180-.06-.1-.22-.16-.47-.29z"/></svg></i><span>Escríbenos por WhatsApp</span></a>
</footer>`;
/* Cortina con la combi: la misma de la portada, para pasar de una página a otra */
const TELON = `<div class="telon" id="telon" aria-hidden="true"><div><p class="marca">${e(C.marca)}</p><div class="via"><svg viewBox="0 0 92 58">${leer("index.html").match(/<g id="combiDibujo">[\s\S]*?<\/g>\s*<\/svg>|<g id="combiDibujo">[\s\S]*?(?=<\/svg>)/)[0].replace(/<\/svg>$/, "")}</svg></div></div></div>`;
const pagina = ({ r, cuerpo, tour: idTour, ...m }) => `<!DOCTYPE html>
<html lang="es-PE">
${cabeza({ r, ...m })}
<body${idTour ? ` data-pagina="${idTour}"` : ""}>
<a class="saltar" href="#contenido">Ir al contenido</a>
${barra(r)}
<main id="contenido" class="interna">
${cuerpo}
</main>
${pie(r)}
${TELON}
<script src="${r}js/config.js"></script>${idTour ? `<script src="${r}js/datos.js"></script><script src="${r}js/fichas.js"></script><script src="${r}js/ficha.js"></script>` : ""}<script src="${r}js/comun.js"></script>
</body>
</html>
`;
const reserva = (t, r) => `<form id="reserva" novalidate>
      <p class="precio" id="fPrecio"><b>S/ ${t.p}</b> por persona</p>
      <label>Fecha del viaje<select name="fecha" id="fecha"></select></label>
      <label><span id="puntoTxt"></span><select name="punto" id="punto"></select></label>
      <div class="cant"><span id="lv">Viajeros</span><button type="button" data-n="-1" aria-label="Quitar un viajero">−</button><output id="viajeros" aria-labelledby="lv">2</output><button type="button" data-n="1" aria-label="Agregar un viajero">+</button></div>
      <label>Tu nombre<input name="nombre" autocomplete="given-name" aria-describedby="err"></label>
      <p id="err" class="err" role="alert"></p>
      <p class="total">Total estimado <b id="total"></b></p>
      <button class="boton">Reservar por WhatsApp</button>
      <p class="nota">Se abrirá WhatsApp con tu pedido escrito. Nada se cobra aquí.</p>
      <a class="volver" href="${r}#tours">Elegir otro tour</a>
    </form>`;
const rutas = [""];

/* ---------- Portada ---------- */
const agencia = { "@type": "TravelAgency", name: C.marca, url: dominio + "/", telephone: "+" + C.whatsapp, ...(C.correo && { email: C.correo }), ...(C.direccion && { address: { "@type": "PostalAddress", streetAddress: C.direccion, addressCountry: "PE" } }), sameAs: Object.values(C.redes).filter(Boolean) };
escribir("index.html", leer("index.html")
  .replace(/<head>[\s\S]*?<\/head>/, () => cabeza({ r: "", ruta: "", titulo: `${C.marca} | Tours grupales por el Perú desde Lima`, desc: "Full days, campamentos y viajes de varios días por el Perú, con salida en grupo desde Lima.", datos: { "@context": "https://schema.org", ...agencia } }))
  .replace(/<p class="marca">.*?<\/p>/g, () => `<p class="marca">${e(C.marca)}</p>`)
  .replace(/<header class="barra[\s\S]*?<\/header>/, () => barra("", true))
  .replace(/<footer>[\s\S]*?<\/footer>/, () => pie("", true)));

/* ---------- Una página por tour ---------- */
fs.rmSync("tour", { recursive: true, force: true });
for (const t of TOURS) {
  const f = FICHAS[t.id], r = "../../", ruta = `tour/${t.id}/`, c = CREDITOS.find(c => c.k === t.i); rutas.push(ruta);
  const otros = TOURS.filter(o => o.id !== t.id && o.n !== t.n).map(o => [o, (o.d === t.d) + o.c.filter(x => t.c.includes(x)).length]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  escribir(ruta + "index.html", pagina({ r, ruta, tour: t.id, img: t.i, titulo: `${t.n}: ${dias(t.d).toLowerCase()} desde Lima, S/ ${t.p} | ${C.marca}`, desc: f.r,
    datos: { "@context": "https://schema.org", "@type": "TouristTrip", name: t.n, description: f.r, ...(t.i && { image: `${dominio}/img/og/${t.i}.jpg` }), provider: agencia, ...(f.salida !== "evento" && { offers: { "@type": "Offer", price: t.p, priceCurrency: "PEN", url: `${dominio}/${ruta}` } }) },
    cuerpo: `<section class="detalle"><a class="regreso" href="${r}#tours">← Todos los tours</a>
  <div class="portada${t.i ? "" : " sinfoto"}"${t.i ? ` style="background-image:url(${r}img/${t.i}-m.webp)"` : ""}>${t.i ? `<img src="${r}img/${t.i}.webp" srcset="${r}img/${t.i}-m.webp 900w, ${r}img/${t.i}.webp 1920w" sizes="(max-width: 860px) 60vw, 100vw" fetchpriority="high" alt="${e(t.ref ? `Foto referencial: ${t.ref}` : t.n)}">` : ""}<h1>${t.n}</h1>${t.ref ? `<p id="fRef">Foto referencial: ${t.ref}</p>` : ""}</div>
  <div class="cuerpo">
    <div>${fichaHTML(t, f)}${c ? `<p class="nota credito">Foto: <a href="${e(c.page)}">${e(c.t.replace(/\.\w+$/, ""))}</a>, ${e(c.by)}, ${c.licUrl ? `<a href="${e(c.licUrl)}">${e(c.lic)}</a>` : "dominio público"}. Recortada y comprimida.</p>` : ""}</div>
    ${reserva(t, r)}
  </div>
</section>
<section class="otros"><h2>También te puede gustar</h2><ul>${otros.map(o => `<li><a href="../${o.id}/">${o.i ? `<img src="${r}img/${o.i}-m.webp" alt="" loading="lazy" width="900" height="600">` : ""}<strong>${o.n}</strong><span>${dias(o.d)}, S/ ${o.p}</span></a></li>`).join("")}</ul></section>` }));
}

/* ---------- Contacto, condiciones, privacidad y reclamaciones ---------- */
const texto = (ruta, titulo, desc, cuerpo, extra) => { rutas.push(ruta); escribir(ruta + "index.html", pagina({ r: "../", ruta, titulo: `${titulo} | ${C.marca}`, desc, cuerpo, ...extra })); };
const empresa = `${falta(C.razonSocial, "razón social")}, RUC ${falta(C.ruc, "RUC")}, con domicilio en ${falta(C.direccion, "dirección")}`;
const correo = C.correo ? `<a href="mailto:${e(C.correo)}">${e(C.correo)}</a>` : falta("", "correo");
const acepto = `<label class="check"><input type="checkbox" name="acepto" required><span>He leído la <a href="../privacidad/">política de privacidad</a> y acepto que usen mis datos para responderme.</span></label><input type="checkbox" name="botcheck" class="trampa" tabindex="-1" autocomplete="off" aria-hidden="true">`;
const pagLibro = C.demo || !C.web3forms;
const ejemplo = C.demo ? '<p class="aviso"><b>Texto de ejemplo.</b> Se adapta a las reglas y los datos de cada agencia.</p>' : "";

texto("contacto/", "Contacto", "Escríbenos por WhatsApp, por teléfono o con el formulario para resolver dudas sobre un tour.", `<div class="cuerpo pagina">
  <div><h1>Hablemos de tu viaje</h1>
    <p class="intro">Por WhatsApp solemos coordinar las reservas. Si prefieres, déjanos tu consulta en el formulario.</p>
    <dl class="datos"><dt>WhatsApp y teléfono</dt><dd>${enlaceTel}</dd>${C.correo ? `<dt>Correo</dt><dd>${correo}</dd>` : ""}<dt>Horario</dt><dd>${C.horario.map(e).join("<br>")}</dd><dt>Ciudad</dt><dd>${e(C.ciudad)}</dd></dl></div>
  <form data-envio="contacto">
    <label>Tu nombre<input name="Nombre" autocomplete="name" required maxlength="80"></label>
    <label>Tu correo<input name="Correo" type="email" autocomplete="email" required maxlength="120"></label>
    <label>¿En qué te ayudamos?<textarea name="Mensaje" rows="5" required maxlength="1500"></textarea></label>
    ${acepto}
    <p class="estado" role="status"></p>
    <button class="boton">${C.web3forms ? "Enviar consulta" : "Enviar por WhatsApp"}</button>
    ${C.web3forms ? "" : '<p class="nota">Se abrirá WhatsApp con tu consulta escrita.</p>'}
  </form>
</div>`);

texto("condiciones/", "Condiciones de viaje", "Cómo se reserva, qué pasa si cancelas o cambias de fecha y qué debes tener en cuenta antes de viajar.", `<article class="pagina texto"><h1>Condiciones de viaje</h1>${ejemplo}
<p>Estas condiciones se aplican a los tours de ${e(C.marca)}, servicio de ${empresa}.</p>
<h2>Precios</h2><p>Los precios están en soles y son por persona. Cada ficha indica qué incluye y qué no. El total del formulario es una estimación: el precio y el cupo quedan confirmados cuando te respondemos.</p>
<h2>Reserva y pago</h2><p>${falta(C.reserva, "cómo se separa el cupo y cuándo se paga el saldo")}</p><p>En esta web no se hacen pagos. Antes de pagar, confirma los datos de la cuenta por nuestros canales oficiales.</p>
<h2>Si cancelas</h2><p>${falta(C.cancelacion, "plazos y devolución si cancela el viajero")}</p>
<h2>Si cambias de fecha</h2><p>${falta(C.reprogramacion, "regla de cambio de fecha")}</p>
<h2>Si cancelamos nosotros</h2><p>${falta(C.agenciaCancela, "devolución o cambio de fecha si cancela la agencia")}</p>
<h2>Clima, vías y seguridad</h2><p>El guía puede cambiar la ruta o el horario si el clima, el estado de la carretera u otra causa de seguridad lo exige. Te avisaremos lo antes posible.</p>
<h2>Salud y edad</h2><p>Varios destinos superan los 3000 metros de altura o tienen caminata. Lee las restricciones de cada ficha, consulta con tu médico si tienes una condición de salud y avísanos antes de reservar.</p>
<h2>Fotos de la web</h2><p>Algunas fotos son referenciales y están señaladas en la ficha del tour.</p>
<h2>Reclamos</h2><p>Puedes escribirnos a ${correo} o usar el <a href="../libro-de-reclamaciones/">Libro de Reclamaciones</a>. Nada de lo indicado aquí limita los derechos que la ley te reconoce como consumidor.</p></article>`);

texto("privacidad/", "Política de privacidad", "Qué datos pedimos en esta web, para qué los usamos y cómo puedes pedir que los corrijamos o eliminemos.", `<article class="pagina texto"><h1>Política de privacidad</h1>${ejemplo}
<p>El responsable de tus datos es ${empresa}. Para cualquier consulta sobre ellos, escribe a ${correo}.</p>
<h2>Qué datos usamos y para qué</h2><ul>
<li><b>Reserva por WhatsApp:</b> tu nombre, tour, fecha, punto de embarque y número de viajeros. La web no los guarda: solo escribe el mensaje, y tú decides si lo envías.</li>
<li><b>Contacto:</b> tu nombre, correo y consulta, para responderte.</li>
<li><b>Libro de Reclamaciones:</b> los datos de la hoja de reclamación, para atender tu caso y cumplir la ley.</li>
${C.ga4 ? "<li><b>Estadísticas:</b> páginas y tours vistos, solo si aceptas las cookies.</li>" : ""}</ul>
<p>No vendemos tus datos ni los usamos para enviarte publicidad sin tu permiso.</p>
<h2>Quién más los recibe</h2><p>Para funcionar, la web usa WhatsApp${C.web3forms ? ", Web3Forms, que nos entrega los formularios por correo," : ""}${C.ga4 ? " Google Analytics" : ""} y un servicio de alojamiento. Estos proveedores pueden procesar datos fuera del Perú.</p>
<h2>Cuánto tiempo los guardamos</h2><p>Los conservamos mientras atendemos tu consulta o viaje y, después, durante los plazos que exija la ley.</p>
<h2>Tus derechos</h2><p>Puedes pedir acceso a tus datos, su corrección o eliminación, y oponerte a su uso, escribiendo a ${correo}. Te pediremos acreditar tu identidad. Si no quedas conforme, puedes acudir a la Autoridad Nacional de Protección de Datos Personales. Nos rige la Ley 29733 y su reglamento, aprobado por el Decreto Supremo 016-2024-JUS.</p>
<h2 id="cookies">Cookies</h2>${C.ga4 ? `<p>Usamos cookies de Google Analytics (<code>_ga</code> y otras que empiezan igual) solo si las aceptas. Si no, la web funciona igual. Guardamos tu decisión en este navegador.</p><p><button type="button" class="boton" data-cookies hidden>Cambiar mi decisión</button></p>` : "<p>Esta web no usa cookies.</p>"}</article>`);

const aviso = C.demo ? `<p class="aviso"><b>Formulario de muestra.</b> Aquí no se reciben reclamos. En la web de una agencia, cada hoja llega a su correo.</p>` : pagLibro ? `<p class="aviso"><b>Formulario aún no habilitado.</b> Este libro todavía no recibe reclamos. Mientras tanto, comunícate al ${telefono}.</p>` : "";
texto("libro-de-reclamaciones/", "Libro de Reclamaciones", "Registra un reclamo o una queja sobre un servicio. Respondemos en un máximo de 15 días hábiles.", `<div class="pagina libro"><h1>Libro de Reclamaciones</h1>
<p>Hoja de reclamación virtual de ${empresa}. Al enviarla verás una copia para guardar o imprimir.</p>${aviso}
<form data-envio="reclamo"><fieldset${pagLibro ? " disabled" : ""}>
  <h2>1. Tus datos</h2>
  <label>Nombre y apellidos<input name="Nombre" autocomplete="name" required maxlength="120"></label>
  <label>DNI o carné de extranjería<input name="Documento" required maxlength="20"></label>
  <label>Domicilio<input name="Domicilio" autocomplete="street-address" required maxlength="200"></label>
  <label>Teléfono<input name="Teléfono" type="tel" autocomplete="tel" required maxlength="20"></label>
  <label>Correo<input name="Correo" type="email" autocomplete="email" required maxlength="120"></label>
  <label>Padre, madre o apoderado, si eres menor de edad<input name="Apoderado" maxlength="120"></label>
  <h2>2. Lo que contrataste</h2>
  <label>Tipo<select name="Bien contratado"><option>Servicio</option><option>Producto</option></select></label>
  <label>Monto reclamado en soles, si corresponde<input name="Monto" inputmode="decimal" maxlength="12"></label>
  <label class="ancho">Descripción, por ejemplo el tour y la fecha<input name="Descripción" required maxlength="200"></label>
  <h2>3. Tu reclamo o queja</h2>
  <label class="ancho">Tipo<select name="Tipo"><option value="Reclamo">Reclamo: no estoy conforme con el servicio o producto</option><option value="Queja">Queja: no estoy conforme con la atención</option></select></label>
  <label class="ancho">Qué pasó<textarea name="Detalle" rows="5" required maxlength="3000"></textarea></label>
  <label class="ancho">Qué solución pides<textarea name="Pedido" rows="3" required maxlength="1500"></textarea></label>
  <div class="ancho">${acepto}</div>
  <p class="estado ancho" role="status"></p>
  <button class="boton">Enviar hoja de reclamación</button>
</fieldset></form>
<p>Presentar un reclamo aquí no te impide acudir a otras vías de solución de controversias ni es requisito para denunciar ante el Indecopi. El proveedor debe responder en un plazo máximo de 15 días hábiles, que no se puede prorrogar.</p></div>`);

escribir("404.html", pagina({ r: base, ruta: "404.html", noindex: true, titulo: `Página no encontrada | ${C.marca}`, desc: "Esta página no existe.", cuerpo: `<div class="pagina texto"><h1>Aquí no hay camino</h1><p>La página que buscas no existe o cambió de dirección.</p><p><a class="boton" href="${base}#tours">Ver los tours</a></p></div>` }));

/* ---------- Buscadores ---------- */
escribir("robots.txt", `User-agent: *\nAllow: /\n${dominio && !C.demo ? `\nSitemap: ${dominio}/sitemap.xml\n` : ""}`);
if (dominio && !C.demo) escribir("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map(r => `<url><loc>${dominio}/${r}</loc></url>`).join("\n")}\n</urlset>\n`);
else fs.rmSync("sitemap.xml", { force: true });

/* ---------- Carpeta para subir al hosting ---------- */
fs.rmSync("publicar", { recursive: true, force: true });
if (!pendientes.length && !C.demo) {
  for (const x of ["index.html", "404.html", "robots.txt", "sitemap.xml", "css", "fonts", "img", "js", "tour", "contacto", "condiciones", "privacidad", "libro-de-reclamaciones"]) fs.cpSync(x, `publicar/${x}`, { recursive: true });
  const seg = { "Content-Security-Policy": "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; connect-src 'self' https://api.web3forms.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
    "Strict-Transport-Security": "max-age=31536000", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "camera=(), microphone=(), geolocation=()" };
  escribir("publicar/_headers", `/*\n${Object.entries(seg).map(([k, v]) => `  ${k}: ${v}`).join("\n")}\n/img/*\n  Cache-Control: public, max-age=2592000\n/fonts/*\n  Cache-Control: public, max-age=31536000\n`);
  escribir("publicar/.htaccess", `ErrorDocument 404 /404.html\nOptions -Indexes\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteCond %{HTTPS} !=on\nRewriteCond %{HTTP:X-Forwarded-Proto} !https\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\n</IfModule>\n<IfModule mod_headers.c>\n${Object.entries(seg).map(([k, v]) => `Header always set ${k} "${v}"`).join("\n")}\n<FilesMatch "\\.(webp|jpg|woff2)$">\nHeader set Cache-Control "public, max-age=2592000"\n</FilesMatch>\n</IfModule>\n`);
}

console.log(`Web actualizada: ${TOURS.length} tours, ${rutas.length} páginas.`);
if (avisos.length) console.log("\nConviene revisar:\n- " + avisos.join("\n- "));
if (pendientes.length) console.log("\nAún no se puede publicar. Falta completar en js/config.js:\n- " + pendientes.join("\n- "));
else console.log(C.demo ? "\nDemostración lista para subir a GitHub." : "\nLista para publicar: sube el contenido de la carpeta publicar/ a tu hosting.");
if (!C.demo && (!C.ga4 || !C.searchConsole)) console.log(`\nOpcional: ${[!C.ga4 && "ga4", !C.searchConsole && "searchConsole"].filter(Boolean).join(" y ")}.`);
