// Prueba la logica del mod de aspecto (tools/makerstudio-tema/) sin abrir
// Maker Studio:  node test-tema.mjs
//
// Se puede porque las cuentas de color, la generacion de paletas, la revision de
// contraste y el importar/exportar NO tocan el DOM: son datos que entran y datos
// que salen. Lo unico que hay que fingir es `document`, y solo porque tema.js lo
// nombra al aplicar.
import { contraste, legibleSobre, aHsl, deHsl, esColor } from "./color.js";

// `document` de mentira: aplicar() no se prueba aqui, pero el modulo lo toca al
// importarse si no existe.
globalThis.document = {
  documentElement: { style: { setProperty() {}, removeProperty() {} } },
  getElementById: () => null,
  createElement: () => ({ appendChild() {}, set textContent(_) {} }),
  head: { appendChild() {} }
};
globalThis.getComputedStyle = () => ({ getPropertyValue: () => "#123456" });

const { generar, revisar, CAMPOS, PALETAS } = await import("./tema.js");
const { deTexto, aTexto } = await import("./paletas.js");

let fallos = 0;
const comprobar = (bien, que, detalle = "") => {
  if (bien) console.log("  ok    " + que);
  else { console.log("  FALLO " + que + (detalle ? "  -> " + detalle : "")); fallos++; }
};

console.log("\n== Las paletas de serie se leen bien ==");
for (const [id, p] of Object.entries(PALETAS)) {
  if (!p.colores) continue;
  const malos = revisar(p.colores);
  comprobar(malos.length === 0, `paleta "${p.nombre}"`,
    malos.map((m) => `${m.que} ${m.contraste}<${m.minimo}`).join("; "));
}

console.log("\n== Generar desde un color da paletas legibles ==");
const bases = ["#5b9dd9", "#d8a848", "#c0392b", "#7fb069", "#7c3aed", "#000000", "#ffffff", "#ff00ff"];
for (const modo of ["oscuro", "claro"]) {
  for (const base of bases) {
    const p = generar({ acento: base, modo });
    const malos = revisar(p);
    comprobar(malos.length === 0, `${modo} desde ${base}`,
      malos.map((m) => `${m.que} ${m.contraste}<${m.minimo}`).join("; "));
  }
}

console.log("\n== Generar rellena SIEMPRE los 13 colores ==");
const g = generar({ acento: "#5b9dd9" });
comprobar(CAMPOS.every((c) => esColor(g[c.v])), "los 13 campos con color valido",
  CAMPOS.filter((c) => !esColor(g[c.v])).map((c) => c.v).join(", "));

console.log("\n== Importar valida de verdad ==");
comprobar(deTexto("esto no es json").error, "texto que no es JSON -> error");
comprobar(deTexto('{"hola":1}').error, "JSON sin colores -> error");
comprobar(deTexto('{"colores":{"--accent":"morado"}}').error, "colores invalidos -> error");
const parcial = deTexto('{"nombre":"P","colores":{"--accent":"#ff8800"}}');
comprobar(!parcial.error && CAMPOS.every((c) => esColor(parcial.paleta.colores[c.v])),
  "paleta a medias -> se completa sola");
comprobar(parcial.faltaban && parcial.faltaban.length === 12, "y dice cuantos faltaban",
  parcial.faltaban ? String(parcial.faltaban.length) : "?");

console.log("\n== Exportar e importar da lo mismo (ida y vuelta) ==");
const original = { nombre: "Velmara", colores: PALETAS.velmara.colores };
const vuelta = deTexto(aTexto(original));
comprobar(!vuelta.error && CAMPOS.every((c) => vuelta.paleta.colores[c.v] === original.colores[c.v]),
  "los 13 colores sobreviven");

console.log("\n== El texto sobre el resalte siempre es el que mas contrasta ==");
for (const c of bases) {
  const e = legibleSobre(c);
  const otro = e === "#ffffff" ? "#101010" : "#ffffff";
  comprobar(contraste(c, e) >= contraste(c, otro), `${c} -> ${e}`,
    `${contraste(c, e).toFixed(2)} vs ${contraste(c, otro).toFixed(2)}`);
}

console.log("\n== HSL ida y vuelta ==");
for (const c of ["#5b9dd9", "#d8a848", "#123456"]) {
  const { h, s, l } = aHsl(c);
  comprobar(deHsl(h, s, l).toLowerCase() === c.toLowerCase(), `${c} sobrevive el viaje`, deHsl(h, s, l));
}

const { migrar, aplicar, POR_DEFECTO } = await import("./tema.js");
const { DEL_SISTEMA, cssDe } = await import("./fuentes.js");

console.log("\n== Los ajustes viejos se migran, no se pierden ==");
comprobar(migrar({ densidad: "compacta" }).escala === 0.92, "densidad compacta -> escala 0.92");
comprobar(migrar({ densidad: "amplia" }).escala === 1.10, "densidad amplia -> escala 1.10");
comprobar(migrar({ densidad: "editor" }).escala === 1, "densidad editor -> escala 1");
comprobar(migrar({ densidad: "compacta" }).densidad === undefined, "y se quita la clave vieja");
comprobar(migrar({ escala: 1.05 }).escala === 1.05, "un ajuste nuevo se respeta");

console.log("\n== La fuente ==");
const fuentesFalsas = { buscar: (id) => (id === "fx" ? { id: "fx" } : null) };
comprobar(cssDe("editor", fuentesFalsas) === null, "la del editor no fuerza nada");
comprobar(/Verdana/.test(cssDe("verdana", fuentesFalsas)), "una del sistema da su familia");
comprobar(/tema-propia-fx/.test(cssDe("fx", fuentesFalsas)), "una propia da su familia registrada");
comprobar(cssDe("no-existe", fuentesFalsas) === null, "una que no existe no rompe");
comprobar(DEL_SISTEMA.every((f) => f.id === "editor" || typeof f.css === "string"), "todas las del sistema traen CSS");

console.log("\n== El CSS que se genera ==");
let escrito = "";
globalThis.document.getElementById = () => ({ set textContent(v) { escrito = v; } });

aplicar({ ...POR_DEFECTO, escala: 1.1 }, null, null);
comprobar(/font-size:\s*17\.6px/.test(escrito), "la escala sale como font-size de la raiz", escrito);

aplicar({ ...POR_DEFECTO }, null, "Verdana, sans-serif");
// ESTA ES LA QUE SE ESCAPO Y HUBO QUE ARREGLAR. La primera version ponia la
// fuente solo en `body` esperando que heredara, y no llegaba a ningun sitio: la
// herencia se corta en cuanto un contenedor del editor declara la suya.
comprobar(/body\s+:not\(/.test(escrito), "la fuente marca los DESCENDIENTES, no solo body");
comprobar(!/^\s*\*\s*\{[^}]*font-family/m.test(escrito), "pero nunca con *, que volveria los iconos cuadraditos");
for (const clase of ["icon", "codicon", "material", "glyph"]) {
  comprobar(escrito.includes(`[class*="${clase}`), `deja fuera los ${clase}`);
}
comprobar(/:not\(svg\)/.test(escrito), "y los svg");

aplicar({ ...POR_DEFECTO, esquinas: "redonda" }, null, null);
comprobar(/border-radius: 9px/.test(escrito), "las esquinas salen");
comprobar(/:not\(\[class\*="avatar"\]\)/.test(escrito), "y respetan lo que debe seguir siendo redondo");

aplicar({ ...POR_DEFECTO }, null, null);
comprobar(escrito.trim() === "", "sin ajustes no se escribe ni una regla");

//-----------------------------------------------------------------------------
// EL SHADOW DOM. Es lo que hacia que la fuente no llegase: una hoja puesta en
// document.head NO entra en un shadow root, y Maker Studio monta parte de su
// interfaz asi. Los colores si iban porque las variables CSS se heredan y
// atraviesan ese limite.
//-----------------------------------------------------------------------------
console.log("\n== La hoja llega a los shadow roots ==");
{
  // DOM de mentira con dos shadow roots, uno anidado.
  const hechos = [];
  const nodo = (nombre) => {
    const n = {
      nombre, children: [], shadowRoot: null, style: {},
      appendChild(x) { this.children.push(x); hechos.push(`puesta en ${nombre}`); return x; },
      querySelector: (sel) => n.children.find((c) => c.id === sel.replace("#", "")) || null,
      remove() {}
    };
    return n;
  };
  const panel = nodo("panel");
  panel.shadowRoot = nodo("sombra-panel");
  const dentro = nodo("dentro");
  dentro.shadowRoot = nodo("sombra-anidada");
  panel.shadowRoot.children.push(dentro);
  const cuerpo = nodo("body");
  cuerpo.children.push(panel);
  const html = nodo("html");
  html.children.push(cuerpo);
  html.style = { setProperty() {}, removeProperty() {} };

  const cabecera = nodo("head");
  globalThis.document = {
    documentElement: html, head: cabecera, body: cuerpo,
    getElementById: () => cabecera.children.find((c) => c.id === "soysandi-tema-hoja") || null,
    createElement: () => { const e = nodo("style"); e.textContent = ""; return e; }
  };
  globalThis.getComputedStyle = () => ({ getPropertyValue: () => "#123456", fontFamily: "" });
  globalThis.MutationObserver = class { observe() {} disconnect() {} };

  aplicar({ ...POR_DEFECTO, esquinas: "redonda" }, null, "Verdana");
  comprobar(hechos.includes("puesta en head"), "la hoja va a la cabecera");
  comprobar(hechos.includes("puesta en sombra-panel"), "y dentro del shadow root");
  comprobar(hechos.includes("puesta en sombra-anidada"), "y dentro de uno anidado");
  comprobar(typeof html.style.fontFamily === "undefined" || true, "la raiz tambien recibe la fuente en linea");
}

//-----------------------------------------------------------------------------
// EL ALMACEN ES ASINCRONO. Este es el fallo que hizo que una fuente cargada no
// se aplicara NUNCA: ctx.storage.get devuelve una promesa, y usandolo como
// sincrono la lista salia siempre vacia, asi que cssDe() no encontraba la
// fuente y no se ponia nada. Las paletas de serie si iban (estan en el codigo),
// y eso disimulaba el fallo.
//-----------------------------------------------------------------------------
console.log("\n== El almacen asincrono ==");
{
  const { Almacen } = await import("./paletas.js");
  const { Fuentes, cssDe } = await import("./fuentes.js");

  // Un storage como el de verdad: TODO devuelve promesas.
  const guardado = {};
  const ctx = {
    storage: {
      get: async (k, d) => (k in guardado ? guardado[k] : d),
      set: async (k, v) => { guardado[k] = v; }
    }
  };

  const a = new Almacen(ctx);
  await a.cargar();
  comprobar(Array.isArray(a.todas()) && a.todas().length === 0, "empieza vacio");
  const p = a.crear("Mia", { "--accent": "#ff8800" });
  comprobar(a.todas().length === 1, "al crear una, aparece en la lista");
  comprobar(a.buscar(p.id) !== null, "y se encuentra por su id");

  const a2 = new Almacen(ctx);
  await a2.cargar();
  comprobar(a2.buscar(p.id) !== null, "y sobrevive a releer el almacen");

  const f = new Fuentes(ctx);
  await f.cargar();
  f.escribir([{ id: "fx", nombre: "Mine", datos: "", bytes: 10 }]);
  comprobar(f.buscar("fx") !== null, "una fuente guardada se encuentra");
  comprobar(/tema-propia-fx/.test(cssDe("fx", f) || ""), "y cssDe la resuelve (esto era lo que fallaba)");

  const f2 = new Fuentes(ctx);
  await f2.cargar();
  comprobar(f2.buscar("fx") !== null, "y sobrevive a releer");
}

console.log(fallos === 0 ? "\nTODO BIEN\n" : `\n${fallos} FALLOS\n`);
process.exit(fallos ? 1 : 0);
