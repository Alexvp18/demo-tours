/* Arma el texto de la ficha de un tour. Lo usan la portada, las páginas de cada tour y generar.mjs. */
const dias = d => d === 1 ? "Full day" : `${d} días, ${d - 1} ${d === 2 ? "noche" : "noches"}`;
const filas = s => s ? s.split("|") : [];
const horario = s => `<ol class="horas">${filas(s).map(x => { const [h, ...t] = x.split("="); return `<li><b>${h}</b><span>${t.join("=")}</span></li>`; }).join("")}</ol>`;
const bloque = (t, s, vacio, abierto) => `<details${abierto ? " open" : ""}><summary>${t}</summary>${s ? `<ul>${filas(s).map(x => `<li>${x}</li>`).join("")}</ul>` : `<p>${vacio}</p>`}</details>`;
function fichaHTML(t, f) {
  const confirmar = "Por confirmar con la agencia.";
  return `<p class="intro">${f.r}</p>`
    + (f.falta ? `<p class="aviso"><b>Ficha en preparación.</b> Confirma por WhatsApp los horarios y las indicaciones que faltan antes de reservar.</p>` : "")
    + `<dl class="datos"><dt>Duración</dt><dd>${dias(t.d)}</dd><dt>Tipo</dt><dd>${t.c.join(", ")}</dd><dt>Salidas</dt><dd>${f.s}</dd>${f.t ? `<dt>Trayecto</dt><dd>${f.t}</dd>` : ""}<dt>Retorno</dt><dd>${f.turno ? "Al terminar el turno" : f.v || confirmar}</dd></dl>`
    + `<h3>${f.turno ? "Horarios" : f.ant ? "Embarque, la noche anterior" : "Embarque"}</h3>${f.e ? horario(f.e) : `<p class="intro">${confirmar}</p>`}`
    + (f.lug ? `<h3>Qué visitarás</h3><ul class="lugares">${filas(f.lug).map(x => `<li>${x}</li>`).join("")}</ul>` : "")
    + (f.d || []).map(([n, h]) => `<h3>${n}</h3>${horario(h)}`).join("")
    + bloque("Qué incluye", f.i, confirmar, true) + bloque("Qué no incluye", f.n, confirmar, true)
    + bloque("Qué llevar", f.l, confirmar) + bloque("Restricciones", f.x, "No hay restricciones publicadas. Si tienes una condición de salud, consulta antes de reservar.")
    + (f.o ? bloque("Opcionales e indicaciones", f.o) : "");
}
