//=============================================================================
// Las paletas que se hace uno mismo: guardarlas, listarlas, borrarlas y
// pasarselas a otro.
//
// Van en ctx.storage, que el editor conserva entre sesiones. Todo lo que toca
// el almacen pasa por aqui para que el resto del mod no tenga que saber si hay
// memoria o no: si el editor no la expone, esto devuelve listas vacias y el mod
// sigue funcionando, solo que sin recordar nada.
//=============================================================================
import { CAMPOS, generar } from "./tema.js";
import { esColor } from "./color.js";

const CLAVE = "paletas";

// OJO: ctx.storage.get y ctx.storage.set son ASINCRONOS, devuelven una promesa.
//
// Este fue EL fallo de fondo del mod: los usaba como si fueran sincronos, asi
// que `todas()` devolvia una promesa, `Array.isArray` daba false y salia [].
// Consecuencia: ninguna paleta propia ni ninguna fuente se encontraba nunca, y
// las fuentes "se cargaban" pero luego cssDe() no las localizaba y no se
// aplicaba nada. Las paletas de serie si iban, porque estan en el codigo y no
// pasan por el almacen -- por eso parecia que unas cosas funcionaban y otras no.
//
// La lista se guarda EN MEMORIA y el almacen es solo para que sobreviva a
// cerrar el editor. Asi todo lo demas puede seguir siendo sincrono.
export class Almacen {
  constructor(ctx) { this.ctx = ctx; this._lista = []; this._cargado = false; }

  async cargar() {
    try {
      const guardado = await this.ctx.storage?.get(CLAVE, null);
      this._lista = Array.isArray(guardado) ? guardado : [];
    } catch { this._lista = []; }
    this._cargado = true;
    return this._lista;
  }

  todas() { return this._lista; }

  escribir(lista) {
    this._lista = lista;
    // Se escribe sin esperar: si el almacen falla, el mod sigue funcionando en
    // esta sesion, que es mejor que no funcionar.
    try { Promise.resolve(this.ctx.storage?.set(CLAVE, lista)).catch(() => {}); } catch { return false; }
    return true;
  }

  buscar(id) { return this.todas().find((p) => p.id === id) || null; }

  // Ids propios con prefijo para que nunca choquen con los de las paletas de
  // serie, aunque alguien llame a la suya "velmara".
  nuevoId() { return "mia-" + Math.random().toString(36).slice(2, 9); }

  crear(nombre, colores) {
    const lista = this.todas();
    const p = { id: this.nuevoId(), nombre: nombre || "Mi paleta", colores };
    lista.push(p);
    this.escribir(lista);
    return p;
  }

  guardar(p) {
    const lista = this.todas();
    const i = lista.findIndex((x) => x.id === p.id);
    if (i < 0) lista.push(p); else lista[i] = p;
    this.escribir(lista);
    return p;
  }

  duplicar(id) {
    const p = this.buscar(id);
    if (!p) return null;
    return this.crear(p.nombre + " (copia)", { ...p.colores });
  }

  borrar(id) { this.escribir(this.todas().filter((p) => p.id !== id)); }
}

//-----------------------------------------------------------------------------
// Pasar una paleta a texto y volver. Sirve para compartirla: se copia, se pega
// en un mensaje y el otro la importa.
//
// Se valida al importar en vez de confiar: un texto pegado a medias o de otra
// version metia colores invalidos y el editor se quedaba con medio tema puesto,
// que es peor que no importar nada.
//-----------------------------------------------------------------------------
export function aTexto(p) {
  return JSON.stringify({ tema: "maker-studio", version: 1, nombre: p.nombre, colores: p.colores }, null, 2);
}

export function deTexto(texto) {
  let d;
  try { d = JSON.parse(texto); }
  catch { return { error: "Eso no es una paleta: el texto no es JSON valido." }; }

  if (!d || typeof d !== "object" || !d.colores || typeof d.colores !== "object") {
    return { error: "Eso no es una paleta: le falta la lista de colores." };
  }

  const colores = {};
  const faltan = [];
  for (const campo of CAMPOS) {
    const c = d.colores[campo.v];
    if (esColor(c)) colores[campo.v] = c;
    else faltan.push(campo.nombre);
  }
  if (Object.keys(colores).length === 0) {
    return { error: "Eso no es una paleta: ninguno de los colores es valido." };
  }
  // Lo que falte se rellena generando desde el resalte, para que la paleta
  // importada quede completa y no a medias.
  if (faltan.length) {
    const base = generar({ acento: colores["--accent"] || "#5b9dd9" });
    for (const campo of CAMPOS) if (!colores[campo.v]) colores[campo.v] = base[campo.v];
  }
  return {
    paleta: { nombre: String(d.nombre || "Paleta importada").slice(0, 40), colores },
    faltaban: faltan
  };
}
