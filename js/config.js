/* DATOS DEL NEGOCIO. Es el único archivo que debes completar antes de publicar.
   Después de cambiarlo, ejecuta:  node generar.mjs
   Todo lo que escribas aquí es visible para cualquiera en la web: no pongas contraseñas. */
const CONFIG = {
  demo: true,                  // true: web de muestra, no abre WhatsApp ni recibe formularios
  demoContacto: "",             // en la muestra: enlace para quien quiera comprar la web

  marca: "Combi Andina",
  permisoMarca: false,          // true cuando tengas permiso para usar este nombre y este WhatsApp
  dominio: "https://alexvp18.github.io/demo-tours",
  whatsapp: "",      // código de país y número, sin espacios
  correo: "correo@example.com",                   // ejemplo: "hola@tudominio.pe"

  razonSocial: "Razón social de tu agencia",
  ruc: "00000000000",
  direccion: "Dirección de tu agencia",
  registroTurismo: "",          // registro de la agencia de viajes, si corresponde

  web3forms: "",                // clave de web3forms.com: hace llegar los formularios a tu correo
  ga4: "",                      // ID de Google Analytics, ejemplo: "G-XXXXXXXXXX"
  searchConsole: "",            // código de verificación de Google Search Console

  // Condiciones de venta. Escribe la regla real de cada caso.
  reserva: "El cupo se separa con el 50 % del precio y el saldo se paga hasta un día antes del viaje.",                  // cómo se separa el cupo y cuándo se paga el saldo
  cancelacion: "Si avisas con 7 días o más de anticipación, se devuelve lo pagado. Con menos tiempo, se descuentan los gastos ya hechos.",              // si el viajero cancela: con cuánta anticipación y qué se devuelve
  reprogramacion: "Puedes cambiar la fecha una vez sin costo si avisas con 3 días de anticipación.",           // si el viajero cambia de fecha
  agenciaCancela: "Si la agencia cancela la salida, eliges entre otra fecha o la devolución completa.",           // si cancela la agencia: devolución o cambio de fecha

  horario: ["Lunes a viernes, 9:00 a 20:00", "Sábados, 9:00 a 14:00"],
  ciudad: "Lima, Perú",
  redes: {}
};
