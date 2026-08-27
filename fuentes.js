//=============================================================================
// Las fuentes: las del sistema, las del propio juego y las que cargues tu desde
// el ordenador.
//
// COMO SE CARGA UNA FUENTE DE FUERA
//   Con la API FontFace del navegador: se leen los bytes del .ttf, se registra
//   la familia y ya se puede usar en CSS. No es un invento, es el mismo camino
//   que usa el Editor de Interfaces para pintar con la fuente del juego
//   (tools/makerstudio-uibuilder/graficos.js), asi que esta probado en este
//   editor.
//
//   De DONDE salen los bytes, dos vias:
//     - de tu ordenador: un <input type="file">, que en el editor abre el
//       dialogo de Windows de toda la vida.
//     - de la carpeta Fonts/ del juego: leyendo el fichero con la orden que el
//       editor expone por Tauri.
//
// POR QUE SE GUARDAN EN BASE64
//   Una fuente cargada con FontFace vive solo mientras el editor este abierto.
//   Para que siga puesta al volver a abrirlo hay que guardar los BYTES, y en el
//   almacen solo caben cadenas. Se avisa si la fuente es muy gorda, porque ahi
//   el limite lo pone el editor y no nosotros.
//=============================================================================

// Solo fuentes que Windows trae de serie, mas las genericas. Poner una lista
// bonita de Google Fonts no valdria: el editor no las puede descargar y saldria
// todo con la de por defecto sin decir por que.
export const DEL_SISTEMA = [
  { id: "editor",   nombre: "La del editor", css: null },
  { id: "segoe",    nombre: "Segoe UI",      css: '"Segoe UI", system-ui, sans-serif' },
  { id: "verdana",  nombre: "Verdana",       css: 'Verdana, Geneva, sans-serif' },
  { id: "tahoma",   nombre: "Tahoma",        css: 'Tahoma, Verdana, sans-serif' },
  { id: "calibri",  nombre: "Calibri",       css: 'Calibri, "Segoe UI", sans-serif' },
  { id: "georgia",  nombre: "Georgia",       css: 'Georgia, "Times New Roman", serif' },
  { id: "consolas", nombre: "Consolas",      css: 'Consolas, "Courier New", monospace' }
];

// Mas de esto y guardarla en el almacen del editor empieza a ser abusivo. Una
// .ttf normal anda por los 100-300 KB.
const TOPE_BYTES = 3 * 1024 * 1024;

const CLAVE = "fuentes";
const PREFIJO = "tema-propia-";

let _invoke = null;
let _raiz = "";

export function configurar(ctx) {
  _invoke = window.__TAURI__?.core?.invoke || null;
  try { _raiz = (ctx.editor?.gameRoot?.() || "").replace(/\\/g, "/"); } catch { _raiz = ""; }
  return { tauri: !!_invoke, raiz: _raiz };
}

//-----------------------------------------------------------------------------
// Registrar una familia a partir de sus bytes.
//-----------------------------------------------------------------------------
// Devuelve null si fue bien, o el motivo del fallo. Antes devolvia true/false y
// se tragaba la excepcion: con eso, cuando algo iba mal el usuario veia un error
// generico y no habia forma de saber si era el fichero, la API o el editor.
async function registrar(nombreFamilia, bytes) {
  if (typeof FontFace === "undefined") return "este editor no tiene la API FontFace";
  try {
    const buf = bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes;
    const cara = new FontFace(nombreFamilia, buf);
    await cara.load();
    document.fonts.add(cara);
    return null;
  } catch (e) { return String(e?.message || e); }
}

const aBase64 = (bytes) => {
  let s = "";
  // De 8 KB en 8 KB: pasarle 300.000 argumentos de golpe a fromCharCode revienta
  // la pila.
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
};

const deBase64 = (b64) => {
  const cruda = atob(b64);
  const bytes = new Uint8Array(cruda.length);
  for (let i = 0; i < cruda.length; i++) bytes[i] = cruda.charCodeAt(i);
  return bytes;
};

//-----------------------------------------------------------------------------
// Las fuentes que ha cargado el usuario, guardadas entre sesiones.
//-----------------------------------------------------------------------------
// OJO: ctx.storage es ASINCRONO. Ver la nota larga en paletas.js: usarlo como
// sincrono fue lo que hacia que una fuente cargada no se aplicara nunca.
export class Fuentes {
  constructor(ctx) { this.ctx = ctx; this._lista = []; }

  async cargar() {
    try {
      const g = await this.ctx.storage?.get(CLAVE, null);
      this._lista = Array.isArray(g) ? g : [];
    } catch { this._lista = []; }
    return this._lista;
  }

  todas() { return this._lista; }

  escribir(lista) {
    this._lista = lista;
    try { Promise.resolve(this.ctx.storage?.set(CLAVE, lista)).catch(() => {}); } catch { return false; }
    return true;
  }

  buscar(id) { return this.todas().find((f) => f.id === id) || null; }

  familiaDe(id) { return PREFIJO + id; }

  // Registra en el navegador todas las guardadas. Se llama al arrancar, porque
  // FontFace no sobrevive a cerrar el editor.
  async registrarGuardadas() {
    let n = 0;
    for (const f of this.todas()) {
      if (!f.datos) continue;
      if (!await registrar(this.familiaDe(f.id), deBase64(f.datos))) n++;
    }
    return n;
  }

  //---------------------------------------------------------------------------
  // Añade una fuente desde un File (el que da <input type="file">).
  //---------------------------------------------------------------------------
  async anadirDesdeFichero(file) {
    if (!file) return { error: "No has elegido ningun fichero." };
    if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) {
      return { error: "Tiene que ser un .ttf, .otf o .woff. Ese no lo es." };
    }
    if (file.size > TOPE_BYTES) {
      return { error: `Esa fuente ocupa ${(file.size / 1048576).toFixed(1)} MB y el tope son 3 MB.` };
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    return this.anadirBytes(file.name.replace(/\.[^.]+$/, ""), bytes);
  }

  //---------------------------------------------------------------------------
  // ELEGIR UNA FUENTE CON EL DIALOGO DEL PROPIO EDITOR.
  //
  // Un <input type="file"> es lo natural en una pagina, pero esto no es una
  // pagina: es un WebView de Tauri, y ahi el selector de ficheros del navegador
  // puede no estar conectado con el sistema. Cuando pasa, el evento `change`
  // llega con la lista de ficheros VACIA y lo unico que se ve es un error raro.
  //
  // Asi que primero se prueba el dialogo de Tauri, que es el que el editor usa
  // para sus propias cosas, y el <input> se queda de reserva.
  //---------------------------------------------------------------------------
  async elegirDelOrdenador() {
    const dialogo = window.__TAURI__?.dialog?.open;
    if (!dialogo) return { sinDialogo: true };
    let ruta;
    try {
      ruta = await dialogo({
        multiple: false,
        title: "Elige una fuente",
        filters: [{ name: "Fuentes", extensions: ["ttf", "otf", "woff", "woff2"] }]
      });
    } catch (e) { return { error: "El dialogo de ficheros fallo: " + (e?.message || e) }; }
    if (!ruta) return { cancelado: true };
    if (Array.isArray(ruta)) ruta = ruta[0];

    if (!_invoke) return { error: "Elegiste el fichero pero no puedo leerlo: el editor no expone la orden de lectura." };
    try {
      const crudo = await _invoke("read_binary_file", { path: String(ruta).replace(/\\/g, "/") });
      if (!crudo || !crudo.length) return { error: `El fichero esta vacio o no se pudo leer: ${ruta}` };
      const bytes = new Uint8Array(crudo);
      if (bytes.length > TOPE_BYTES) {
        return { error: `Esa fuente ocupa ${(bytes.length / 1048576).toFixed(1)} MB y el tope son 3 MB.` };
      }
      const nombre = String(ruta).split(/[\\/]/).pop().replace(/\.[^.]+$/, "");
      return this.anadirBytes(nombre, bytes);
    } catch (e) { return { error: "No pude leer el fichero: " + (e?.message || e) }; }
  }

  //---------------------------------------------------------------------------
  // Añade una de la carpeta Fonts/ del juego.
  //---------------------------------------------------------------------------
  // Se prueban VARIAS vias porque no todas las versiones del editor exponen las
  // mismas, y el error dice cual fallo: la primera version solo probaba una y
  // cuando no estaba el mensaje era "no pude leerla", que no ayuda nada.
  async anadirDelJuego(fichero) {
    const intentos = [];
    const ruta = _raiz ? `${_raiz}/Fonts/${fichero}` : null;

    // 1. La orden de Tauri, que es la que usa el Editor de Interfaces.
    if (_invoke && ruta) {
      try {
        const crudo = await _invoke("read_binary_file", { path: ruta });
        if (crudo && crudo.length) return this.anadirBytes(fichero.replace(/\.[^.]+$/, ""), new Uint8Array(crudo));
        intentos.push("read_binary_file no devolvio nada");
      } catch (e) { intentos.push("read_binary_file: " + (e?.message || e)); }
    } else {
      intentos.push(!_invoke ? "el editor no expone Tauri" : "no se cual es la carpeta del juego");
    }

    // 2. Convertir la ruta a una URL que el propio webview sepa pedir.
    const convertir = window.__TAURI__?.core?.convertFileSrc;
    if (convertir && ruta) {
      try {
        const r = await fetch(convertir(ruta));
        if (r.ok) {
          const bytes = new Uint8Array(await r.arrayBuffer());
          if (bytes.length) return this.anadirBytes(fichero.replace(/\.[^.]+$/, ""), bytes);
        }
        intentos.push("convertFileSrc: respuesta " + r.status);
      } catch (e) { intentos.push("convertFileSrc: " + (e?.message || e)); }
    }

    // 3. Pedirsela al editor como fichero del proyecto.
    try {
      const datos = await this.ctx.fs?.readProjectFile?.(`Fonts/${fichero}`, { binary: true });
      if (datos) {
        const bytes = datos instanceof Uint8Array ? datos
          : (Array.isArray(datos) ? new Uint8Array(datos) : null);
        if (bytes && bytes.length) return this.anadirBytes(fichero.replace(/\.[^.]+$/, ""), bytes);
      }
      intentos.push("readProjectFile no dio bytes");
    } catch (e) { intentos.push("readProjectFile: " + (e?.message || e)); }

    return {
      error: `No pude leer Fonts/${fichero}. Probe: ${intentos.join(" | ")}`,
      detalle: intentos
    };
  }

  async anadirBytes(nombre, bytes) {
    const id = "f" + Math.random().toString(36).slice(2, 9);
    const fallo = await registrar(this.familiaDe(id), bytes);
    if (fallo) return { error: "El editor no pudo cargar esa fuente: " + fallo };
    const lista = this.todas();
    lista.push({ id, nombre: nombre.slice(0, 40), datos: aBase64(bytes), bytes: bytes.length });
    if (!this.escribir(lista)) {
      // Se ha registrado y funciona, pero no se va a acordar. Mejor decirlo que
      // dejar que el usuario lo descubra al reabrir el editor.
      return { fuente: { id, nombre }, aviso: "La fuente funciona, pero el editor no me deja guardarla: se perdera al cerrar." };
    }
    return { fuente: { id, nombre } };
  }

  borrar(id) { this.escribir(this.todas().filter((f) => f.id !== id)); }
}

//-----------------------------------------------------------------------------
// Que fuentes tiene el juego en su carpeta Fonts/.
//-----------------------------------------------------------------------------
export async function lasDelJuego(ctx) {
  try {
    const lista = await ctx.fs?.listProjectDir?.("Fonts");
    if (!Array.isArray(lista)) return [];
    return lista
      .map((x) => (typeof x === "string" ? x : (x?.name || x?.path || "")))
      .filter((n) => /\.(ttf|otf)$/i.test(n))
      .map((n) => n.split(/[\\/]/).pop());
  } catch { return []; }
}

//-----------------------------------------------------------------------------
// El CSS de la familia elegida, sea del sistema o propia.
//-----------------------------------------------------------------------------
export function cssDe(idFuente, fuentes) {
  const sistema = DEL_SISTEMA.find((f) => f.id === idFuente);
  if (sistema) return sistema.css;
  const propia = fuentes.buscar(idFuente);
  return propia ? `"${PREFIJO}${propia.id}", "Segoe UI", sans-serif` : null;
}
