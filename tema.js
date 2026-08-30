//=============================================================================
// El modelo del tema: que se puede cambiar, y como se aplica al editor.
//
// POR QUE ESTO FUNCIONA
//   Maker Studio pinta su interfaz con VARIABLES CSS (--bg-primary, --accent,
//   --border...). No hace falta reescribir sus estilos: basta con darles otro
//   valor y todo lo que las usa cambia solo, incluidos los demas mods.
//
// COMO SE APLICAN, Y POR QUE ASI
//   Con `document.documentElement.style.setProperty`, o sea como estilo EN LINEA
//   sobre la raiz. Un estilo en linea gana a cualquier regla de hoja pase lo que
//   pase con el orden de carga o la especificidad. Inyectar una hoja `:root{}`
//   funcionaria "casi siempre", que en la practica significa que un dia el editor
//   recarga su CSS y el tema se cae sin explicacion.
//
//   Solo van por hoja de estilos las esquinas y la densidad, que no son
//   variables y hay que pisar reglas escritas a mano.
//=============================================================================
import { legibleSobre, aclarar, oscurecer, aHsl, deHsl, contraste, esColor } from "./color.js";

// Las variables de tema que usa Maker Studio, con nombre entendible y en el
// orden en que tiene sentido editarlas.
export const CAMPOS = [
  { v: "--bg-primary",    nombre: "Fondo principal",  grupo: "Fondos" },
  { v: "--bg-secondary",  nombre: "Fondo de paneles", grupo: "Fondos" },
  { v: "--bg-tertiary",   nombre: "Fondo hundido",    grupo: "Fondos" },
  { v: "--bg-hover",      nombre: "Al pasar por encima", grupo: "Fondos" },
  { v: "--input-bg",      nombre: "Fondo de cajas",   grupo: "Fondos" },
  { v: "--text-primary",  nombre: "Texto",            grupo: "Texto" },
  { v: "--text-secondary", nombre: "Texto suave",     grupo: "Texto" },
  { v: "--text-tertiary", nombre: "Texto apagado",    grupo: "Texto" },
  { v: "--border",        nombre: "Bordes",           grupo: "Texto" },
  { v: "--accent",        nombre: "Resalte",          grupo: "Resalte" },
  { v: "--accent-hover",  nombre: "Resalte encima",   grupo: "Resalte" },
  { v: "--accent-muted",  nombre: "Resalte apagado",  grupo: "Resalte" },
  { v: "--accent-text",   nombre: "Texto sobre resalte", grupo: "Resalte" }
];

// --danger y --warning se dejan SIEMPRE como estan, a proposito: son señales de
// peligro y de aviso, y recolorearlas se carga su significado.
export const VARIABLES = CAMPOS.map((c) => c.v);

export const PALETAS = {
  "editor": {
    nombre: "El de siempre",
    descripcion: "Quita los colores del mod y deja los del editor.",
    colores: null
  },
  "velmara": {
    nombre: "Velmara",
    descripcion: "Los azules y el laton del juego.",
    colores: {
      "--bg-primary": "#0e1826", "--bg-secondary": "#152234", "--bg-tertiary": "#1d2d44",
      "--bg-hover": "#23364f", "--input-bg": "#0a1220",
      "--text-primary": "#e8e4d8", "--text-secondary": "#a8b4c4", "--text-tertiary": "#6d7f96",
      "--border": "#2a3d57",
      "--accent": "#d8a848", "--accent-hover": "#e8bc60", "--accent-muted": "#5a4520", "--accent-text": "#1a1206"
    }
  },
  "pergamino": {
    nombre: "Pergamino",
    descripcion: "Claro y calido, para trabajar de dia.",
    colores: {
      "--bg-primary": "#f4ecdc", "--bg-secondary": "#e9dcc4", "--bg-tertiary": "#dccdb0",
      "--bg-hover": "#d4c2a0", "--input-bg": "#fdf8ee",
      "--text-primary": "#33291c", "--text-secondary": "#6b5a42", "--text-tertiary": "#93826a",
      "--border": "#c4b090",
      "--accent": "#a05e28", "--accent-hover": "#bd7238", "--accent-muted": "#e0c8a8", "--accent-text": "#fdf8ee"
    }
  },
  "carbon": {
    nombre: "Carbon",
    descripcion: "Gris neutro, sin color que distraiga del mapa.",
    colores: {
      "--bg-primary": "#1c1c1e", "--bg-secondary": "#252528", "--bg-tertiary": "#303034",
      "--bg-hover": "#3a3a3f", "--input-bg": "#141416",
      "--text-primary": "#e6e6e8", "--text-secondary": "#a0a0a6", "--text-tertiary": "#6e6e76",
      "--border": "#414147",
      "--accent": "#5b9dd9", "--accent-hover": "#74b0e6", "--accent-muted": "#25415a", "--accent-text": "#0c1620"
    }
  },
  "bosque": {
    nombre: "Bosque",
    descripcion: "Verdes apagados, descansa la vista en sesiones largas.",
    colores: {
      "--bg-primary": "#131a15", "--bg-secondary": "#1b241d", "--bg-tertiary": "#243026",
      "--bg-hover": "#2d3b30", "--input-bg": "#0e130f",
      "--text-primary": "#dfe6dc", "--text-secondary": "#a2b0a0", "--text-tertiary": "#6f7d6e",
      "--border": "#354738",
      "--accent": "#7fb069", "--accent-hover": "#98c483", "--accent-muted": "#324528", "--accent-text": "#0d1409"
    }
  },
  "contraste": {
    nombre: "Alto contraste",
    descripcion: "Bordes y letra muy marcados; util con poca vista o mala pantalla.",
    colores: {
      "--bg-primary": "#000000", "--bg-secondary": "#101010", "--bg-tertiary": "#1c1c1c",
      "--bg-hover": "#2c2c2c", "--input-bg": "#000000",
      "--text-primary": "#ffffff", "--text-secondary": "#e0e0e0", "--text-tertiary": "#b0b0b0",
      "--border": "#8a8a8a",
      "--accent": "#ffd400", "--accent-hover": "#ffe450", "--accent-muted": "#5a4c00", "--accent-text": "#000000"
    }
  },
  "nova": {
    nombre: "Nova",
    descripcion: "Violeta medianoche con resalte magenta neon. La mas vistosa de las cinco.",
    // Fondos en HSL (h=265 violeta, s=46) subiendo solo la luminosidad, para que
    // las cinco capas de fondo se lean como UNA escala y no como colores
    // sueltos. El resalte es a mano (un magenta que no sale de ese tono girando
    // la rueda de color, si no acercandolo) y el resto de --accent-* se deriva
    // de el con las mismas funciones que usa "Generar desde un color".
    //
    // Contraste medido, no a ojo (ver tools/test-tema.mjs): el borde se probo
    // en L=30 (1.66, justo raspando el minimo de 1.6) y se subio a L=36 (2.00)
    // para que quede con margen de verdad.
    colores: {
      "--bg-primary": "#130b1e", "--bg-secondary": "#1f1230", "--bg-tertiary": "#2a1943",
      "--bg-hover": "#392159", "--input-bg": "#0e0816",
      "--text-primary": "#efeef2", "--text-secondary": "#bbb3c6", "--text-tertiary": "#827396",
      "--border": "#553286",
      "--accent": "#ff4fd8", "--accent-hover": "#ff6fdf", "--accent-muted": "#662056", "--accent-text": "#101010"
    }
  }
};

export const ESQUINAS = {
  "editor":   { nombre: "Como estaban", radio: null },
  "cuadrada": { nombre: "Cuadradas",    radio: "0px" },
  "suave":    { nombre: "Suaves",       radio: "4px" },
  "redonda":  { nombre: "Redondas",     radio: "9px" }
};

// La escala va por numero y no por tres botones: asi se puede afinar, y "un
// pelin mas grande" es una peticion muy razonable que con presets no se atiende.
export const ESCALA_MIN = 0.85;
export const ESCALA_MAX = 1.20;

export const BORDES = {
  "editor": { nombre: "Como estaban", ancho: null },
  "finos":  { nombre: "Finos",        ancho: "1px" },
  "marcados": { nombre: "Marcados",   ancho: "2px" }
};

export const POR_DEFECTO = {
  paleta: "editor", esquinas: "editor", escala: 1, fuente: "editor",
  bordes: "editor", sombras: true, animaciones: true
};

// Los ajustes viejos guardaban la densidad como tres presets. Se traducen en vez
// de ignorarlos: quien ya tenia el editor compacto no tiene por que perderlo al
// actualizar el mod.
export function migrar(ajuste) {
  const a = { ...ajuste };
  if (a.densidad !== undefined) {
    a.escala = { compacta: 0.92, amplia: 1.10 }[a.densidad] || 1;
    delete a.densidad;
  }
  return a;
}

const ID_HOJA = "soysandi-tema-hoja";

//-----------------------------------------------------------------------------
// GENERAR UNA PALETA ENTERA DESDE UN SOLO COLOR.
//
// Es lo que hace que crear una paleta propia no sea rellenar trece colores a
// mano y que encima quede mal. Se elige el resalte y si es clara u oscura, y los
// fondos y los textos salen de ahi: mismo tono, saturacion baja y una escala de
// luminosidad ordenada. Asi la paleta es coherente por construccion.
//-----------------------------------------------------------------------------
export function generar({ acento = "#5b9dd9", modo = "oscuro", tinte = 0.35 } = {}) {
  const hsl = aHsl(acento) || { h: 210, s: 60, l: 60 };
  const h = hsl.h;
  const s = Math.min(hsl.s * tinte, 30);   // los fondos van tintados, no chillones

  const escalaOscura = { bgp: 8, bgs: 12, bgt: 17, bgh: 22, inp: 5, bor: 27, txp: 92, txs: 68, txt: 47 };
  const escalaClara  = { bgp: 96, bgs: 91, bgt: 85, bgh: 80, inp: 99, bor: 74, txp: 15, txs: 35, txt: 52 };
  const e = (modo === "claro") ? escalaClara : escalaOscura;

  return {
    "--bg-primary": deHsl(h, s, e.bgp),
    "--bg-secondary": deHsl(h, s, e.bgs),
    "--bg-tertiary": deHsl(h, s, e.bgt),
    "--bg-hover": deHsl(h, s, e.bgh),
    "--input-bg": deHsl(h, s, e.inp),
    "--text-primary": deHsl(h, Math.min(s, 12), e.txp),
    "--text-secondary": deHsl(h, Math.min(s, 12), e.txs),
    "--text-tertiary": deHsl(h, Math.min(s, 12), e.txt),
    "--border": deHsl(h, s, e.bor),
    "--accent": acento,
    "--accent-hover": (modo === "claro") ? oscurecer(acento, 0.15) : aclarar(acento, 0.18),
    "--accent-muted": (modo === "claro") ? aclarar(acento, 0.72) : oscurecer(acento, 0.62),
    "--accent-text": legibleSobre(acento)
  };
}

//-----------------------------------------------------------------------------
// REVISAR UNA PALETA. Avisa de lo que no se va a poder leer.
//
// Existe porque el fallo tipico de hacerse un tema no es que quede feo, es que
// quede ILEGIBLE en un sitio concreto que no miras hasta que te hace falta. Un
// numero de contraste lo dice sin discutir.
//-----------------------------------------------------------------------------
const PAREJAS = [
  ["--text-primary", "--bg-primary", "Texto sobre el fondo", 4.5],
  ["--text-secondary", "--bg-secondary", "Texto suave sobre los paneles", 4.5],
  ["--text-tertiary", "--bg-primary", "Texto apagado sobre el fondo", 3],
  ["--text-primary", "--input-bg", "Texto dentro de las cajas", 4.5],
  ["--accent-text", "--accent", "Texto sobre el resalte", 4.5],
  ["--border", "--bg-primary", "Bordes sobre el fondo", 1.6]
];

export function revisar(colores) {
  if (!colores) return [];
  const avisos = [];
  for (const [a, b, que, minimo] of PAREJAS) {
    if (!colores[a] || !colores[b]) continue;
    const c = contraste(colores[a], colores[b]);
    if (c < minimo) {
      avisos.push({
        que, contraste: Math.round(c * 10) / 10, minimo,
        grave: c < minimo * 0.7
      });
    }
  }
  return avisos;
}

//-----------------------------------------------------------------------------
export function diagnostico() {
  const calculado = getComputedStyle(document.documentElement);
  const encontradas = VARIABLES.filter((v) => calculado.getPropertyValue(v).trim() !== "");
  return { encontradas, total: VARIABLES.length, sirve: encontradas.length > 0 };
}

// Los colores que tiene el editor AHORA MISMO, para poder partir de ellos al
// crear una paleta propia en vez de de un gris inventado.
export function coloresActuales() {
  const calculado = getComputedStyle(document.documentElement);
  const fuera = {};
  for (const v of VARIABLES) {
    const valor = calculado.getPropertyValue(v).trim();
    fuera[v] = esColor(valor) ? valor : "#808080";
  }
  return fuera;
}

//-----------------------------------------------------------------------------
// LA HOJA DE ESTILOS HAY QUE METERLA EN CADA SHADOW ROOT, NO SOLO EN document.head.
//
// Aqui esta el motivo de que la fuente "se aplicara" y no cambiara nada, ni
// cargandola del disco ni cogiendo una del juego:
//
//   - Los COLORES van como estilo en linea sobre la raiz. Las variables CSS son
//     propiedades heredadas y ATRAVIESAN el limite del shadow DOM, asi que
//     funcionaban desde el primer dia.
//   - La fuente, las esquinas y el tamaño van por hoja de estilos. Y una regla
//     de document.head NO entra en un shadow root.
//
// Maker Studio monta parte de su interfaz en shadow DOM, asi que la hoja se
// quedaba fuera. Se ve exactamente como "no funciona" mientras los colores si
// van, que es lo que despisto.
//
// La solucion es poner una copia de la hoja DENTRO de cada shadow root, y estar
// atento a los que aparezcan despues (el editor crea trozos de interfaz sobre la
// marcha). El MutationObserver es lo que hace que un panel abierto luego tambien
// salga con el tema puesto.
//-----------------------------------------------------------------------------
let _observador = null;
let _ultimoCss = "";

function raicesConSombra(desde = document) {
  const fuera = [];
  const paseo = (nodo) => {
    if (!nodo) return;
    if (nodo.shadowRoot) { fuera.push(nodo.shadowRoot); paseo(nodo.shadowRoot); }
    const hijos = nodo.children || [];
    for (const h of hijos) paseo(h);
  };
  paseo(desde.documentElement || desde);
  return fuera;
}

// Los ELEMENTOS que tienen un shadow DOM colgando. En ellos si se puede poner
// un estilo en linea, aunque su sombra sea cerrada y no se pueda mirar dentro.
function anfitrionesDeSombra(desde = document) {
  const fuera = [];
  const paseo = (nodo) => {
    if (!nodo) return;
    if (nodo.shadowRoot) { fuera.push(nodo); paseo(nodo.shadowRoot); }
    for (const h of (nodo.children || [])) paseo(h);
  };
  paseo(desde.documentElement || desde);
  return fuera;
}

function ponerEn(raiz, css) {
  // document usa head; un shadow root no tiene head, se cuelga de el directamente.
  const donde = raiz === document ? document.head : raiz;
  if (!donde) return;
  let h = (raiz === document ? document.getElementById(ID_HOJA)
                             : raiz.querySelector("#" + ID_HOJA));
  if (!h) {
    h = document.createElement("style");
    h.id = ID_HOJA;
    donde.appendChild(h);
  }
  if (h.textContent !== css) h.textContent = css;
}

function escribirHoja(css) {
  _ultimoCss = css;
  ponerEn(document, css);
  for (const r of raicesConSombra()) ponerEn(r, css);

  // Los shadow roots que nazcan mas tarde tambien necesitan su copia.
  if (!_observador && typeof MutationObserver !== "undefined") {
    _observador = new MutationObserver((cambios) => {
      if (!_ultimoCss) return;
      let nuevos = false;
      for (const c of cambios) for (const n of c.addedNodes || []) {
        if (n.nodeType === 1 && (n.shadowRoot || (n.children && n.children.length))) { nuevos = true; break; }
      }
      if (nuevos) for (const r of raicesConSombra()) ponerEn(r, _ultimoCss);
    });
    _observador.observe(document.documentElement, { childList: true, subtree: true });
  }
}

function limpiarHojas() {
  _ultimoCss = "";
  _observador?.disconnect();
  _observador = null;
  document.getElementById(ID_HOJA)?.remove();
  for (const r of raicesConSombra()) r.querySelector("#" + ID_HOJA)?.remove();
}

//-----------------------------------------------------------------------------
// Aplica un ajuste. `colores` puede venir dado (paleta propia) o salir del id.
//-----------------------------------------------------------------------------
export function aplicar(ajuste, coloresPropios = null, cssFuente = null) {
  const a = { ...POR_DEFECTO, ...(ajuste || {}) };
  const raiz = document.documentElement;

  for (const v of VARIABLES) raiz.style.removeProperty(v);

  const colores = coloresPropios || (PALETAS[a.paleta] && PALETAS[a.paleta].colores);
  if (colores) for (const [v, color] of Object.entries(colores)) {
    if (esColor(color)) raiz.style.setProperty(v, color);
  }
  if (a.acento && esColor(a.acento)) {
    // El acento a mano manda sobre el de la paleta: es el color que la gente
    // quiere tocar y no tiene sentido obligar a editar la paleta entera.
    raiz.style.setProperty("--accent", a.acento);
    raiz.style.setProperty("--accent-hover", aclarar(a.acento, 0.18));
    raiz.style.setProperty("--accent-muted", oscurecer(a.acento, 0.62));
    raiz.style.setProperty("--accent-text", legibleSobre(a.acento));
  }

  const reglas = [];
  const esquina = ESQUINAS[a.esquinas];
  if (esquina && esquina.radio !== null) {
    // Hace falta !important y un selector amplio porque el editor trae los radios
    // escritos a mano. Se dejan fuera los redondos de verdad (avatares,
    // interruptores): ahi un radio fijo los deforma.
    reglas.push(`*:not([class*="avatar"]):not([class*="switch"]):not([class*="toggle"]):not([class*="pill"]):not([class*="badge"]):not([class*="round"]) { border-radius: ${esquina.radio} !important; }`);
  }
  const escala = Number(a.escala) || 1;
  if (Math.abs(escala - 1) > 0.001) {
    // Se toca el tamaño de letra de la raiz y no los paddings uno a uno: casi
    // todo el editor mide en em/rem, asi que respira o se aprieta solo.
    const e = Math.max(ESCALA_MIN, Math.min(ESCALA_MAX, escala));
    reglas.push(`:root { font-size: ${(16 * e).toFixed(1)}px !important; }`);
  }
  if (cssFuente) {
    // POR QUE NO BASTA CON PONERLO EN body Y DEJAR QUE HEREDE.
    //
    // Fue el primer intento y NO FUNCIONABA: la fuente no cambiaba ni cargandola
    // del disco ni cogiendo una del juego. La herencia se corta en cuanto un
    // contenedor de por medio declara su propia font-family, y el editor lo
    // hace. O sea que la regla se aplicaba a body y no bajaba a ningun sitio.
    //
    // Asi que se marcan TODOS los descendientes, pero dejando fuera a los
    // iconos: muchos editores los dibujan con una FUENTE de iconos, y pisarles
    // la familia los convierte en cuadraditos. Se excluyen por nombre de clase
    // (con la marca `i`, que hace la comparacion sin distinguir mayusculas) y
    // los <svg>, que no se pintan con fuentes.
    const noIconos =
      ':not([class*="icon" i]):not([class*="codicon" i]):not([class*="material" i])' +
      ':not([class*="glyph" i]):not([class*="fa-" i]):not(i):not(svg):not(svg *)';
    reglas.push(
      `body, body ${noIconos} { font-family: ${cssFuente} !important; }`,
      // Donde el monoespaciado es a proposito (codigo, rutas) se respeta.
      `code, pre, kbd, samp { font-family: Consolas, "Courier New", monospace !important; }`
    );
  }
  const borde = BORDES[a.bordes];
  if (borde && borde.ancho !== null) {
    reglas.push(`*:not(hr) { border-width: ${borde.ancho}; }`);
  }
  if (a.sombras === false) reglas.push(`* { box-shadow: none !important; text-shadow: none !important; }`);
  // Quitar las animaciones ayuda en equipos lentos y a quien le marean.
  if (a.animaciones === false) {
    reglas.push(`*, *::before, *::after { transition: none !important; animation: none !important; }`);
  }
  escribirHoja(reglas.join("\n"));

  // Y ADEMAS la fuente en linea, y con `important`.
  //
  // font-family es una propiedad heredada y la herencia SI atraviesa el shadow
  // DOM (tambien los cerrados, donde no se puede meter una hoja). Pero la
  // herencia se CORTA en cuanto un elemento de por medio declara la suya, asi
  // que no basta con ponerla en la raiz: se pone tambien en el cuerpo y en cada
  // anfitrion de shadow DOM, que son los sitios donde un editor suele fijarla.
  //
  // Con prioridad `important` porque una regla del editor puede llevarla, y un
  // estilo en linea normal perderia contra ella.
  const anfitriones = [raiz, document.body, ...anfitrionesDeSombra()];
  for (const el of anfitriones) {
    // Un anfitrion puede ser cualquier elemento del editor, y no todos tienen
    // un `style` manejable (un <svg>, por ejemplo, o algo ya destruido).
    if (!el || !el.style || typeof el.style.setProperty !== "function") continue;
    if (cssFuente) el.style.setProperty("font-family", cssFuente, "important");
    else el.style.removeProperty("font-family");
  }

  return diagnostico();
}

//-----------------------------------------------------------------------------
// ¿LA FUENTE HA LLEGADO DE VERDAD?
//
// No se da por hecho: se mete un elemento de prueba dentro del editor y se mira
// que font-family le calcula el navegador. Existe porque la primera version
// "aplicaba" la fuente sin que cambiara nada, y desde fuera eso se ve como
// "no funciona" sin ninguna pista de donde mirar.
//-----------------------------------------------------------------------------
export function comprobarFuente(cssFuente, dentroDe = null) {
  if (!cssFuente) return { pedida: null, aplicada: true };
  // La sonda va DENTRO del editor de verdad (el sitio que nos pasen), no suelta
  // en body: en body heredaria de la raiz y saldria bien siempre, aunque en la
  // interfaz real no estuviera llegando. Un comprobador que siempre dice que si
  // no comprueba nada.
  const padre = dentroDe || document.body;
  const sonda = document.createElement("span");
  sonda.textContent = "x";
  sonda.style.position = "absolute";
  sonda.style.left = "-9999px";
  padre.appendChild(sonda);
  const puesta = getComputedStyle(sonda).fontFamily || "";
  sonda.remove();
  // La primera familia de la lista es la que pedimos; basta con que salga.
  const primera = cssFuente.split(",")[0].replace(/["']/g, "").trim().toLowerCase();
  return { pedida: primera, obtenida: puesta, aplicada: puesta.toLowerCase().includes(primera) };
}

// Cuantos shadow roots hay y en cuantos hemos podido meter la hoja. Es el dato
// que explica por que algo no cambia, y sin el no hay forma de saberlo desde
// fuera.
export function diagnosticoHojas() {
  const raices = raicesConSombra();
  const conHoja = raices.filter((r) => r.querySelector("#" + ID_HOJA)).length;
  return { sombras: raices.length, conHoja, enCabecera: !!document.getElementById(ID_HOJA) };
}

//-----------------------------------------------------------------------------
// EL RASTRO DE LA FUENTE: de un elemento hacia arriba, que fuente tiene cada
// antepasado y donde se pierde la nuestra.
//
// Se escribe porque llevo dos diagnosticos equivocados sobre lo mismo (primero
// la cascada, luego el shadow DOM) y adivinar sale caro. Esto no adivina: dice
// que elemento corta la herencia, y con eso se arregla a la primera.
//-----------------------------------------------------------------------------
export function rastroFuente(desde) {
  if (!desde) return [];
  const pasos = [];
  let el = desde;
  let vueltas = 0;
  while (el && vueltas++ < 40) {
    if (el.nodeType === 1) {
      const cal = getComputedStyle(el);
      pasos.push({
        que: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") +
             (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""),
        fuente: (cal.fontFamily || "").split(",")[0].replace(/["']/g, "").trim(),
        enLinea: !!(el.style && el.style.fontFamily),
        sombra: !!el.shadowRoot
      });
    }
    // Al llegar al tope de un shadow root se salta a su anfitrion; si no, el
    // recorrido se pararia ahi y no se veria quien manda de verdad.
    if (el.parentElement) el = el.parentElement;
    else {
      const raiz = el.getRootNode ? el.getRootNode() : null;
      el = (raiz && raiz.host) ? raiz.host : null;
    }
  }
  return pasos;
}

export function quitar() {
  const raiz = document.documentElement;
  for (const v of VARIABLES) raiz.style.removeProperty(v);
  raiz.style.removeProperty("font-family");
  limpiarHojas();
}
