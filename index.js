//=============================================================================
// Aspecto de Maker Studio: punto de entrada del mod.
//
// Cambia como se VE el editor (colores, fuente, esquinas, tamaño) sin tocar nada
// de lo que hace. Se apoya en que Maker Studio pinta su interfaz con variables
// CSS: dandoles otro valor cambia todo a la vez, incluidos los demas mods.
//
// El tema se aplica al ARRANCAR el editor, no solo al abrir la ventana: si
// hubiera que abrirla cada vez, no seria un tema, seria una demo.
//=============================================================================

import { PanelTema } from "./panel.js";
import { aplicar, quitar, diagnostico, POR_DEFECTO, PALETAS, migrar } from "./tema.js";
import { Almacen } from "./paletas.js";
import { Fuentes, cssDe, configurar } from "./fuentes.js";

let _dialogo = null;
let _panel = null;

const ICONO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6.2"/><path d="M8 1.8a6.2 6.2 0 0 1 0 12.4 3.1 3.1 0 0 1 0-6.2 3.1 3.1 0 0 0 0-6.2z" fill="currentColor" stroke="none"/></svg>`;

function abrir(ctx) {
  if (_dialogo) return;
  _dialogo = ctx.ui.showCustomDialog({
    title: "Aspecto de Maker Studio",
    width: "660px",
    height: "720px",
    render(cuerpo) {
      _panel = new PanelTema(ctx, cuerpo);
      return () => { _panel?.destruir(); _panel = null; _dialogo = null; };
    }
  });
}

export async function activate(ctx) {
  configurar(ctx);

  // Se restaura lo que hubiera elegido, antes de nada.
  //
  // OJO: ctx.storage es ASINCRONO. Tratarlo como sincrono fue el fallo que hizo
  // que ni las fuentes ni las paletas propias se aplicaran nunca.
  try {
    const guardado = await ctx.storage?.get("ajuste", null);
    if (guardado) {
      const ajuste = migrar({ ...POR_DEFECTO, ...guardado });

      // Las fuentes propias hay que volver a registrarlas en cada arranque:
      // FontFace vive en la pagina, no en el disco, asi que al cerrar el editor
      // se pierden. Los bytes si estan guardados.
      const fuentes = new Fuentes(ctx);
      await fuentes.cargar();
      await fuentes.registrarGuardadas();

      // La paleta puede ser una propia, que vive en el almacen y no en PALETAS.
      const almacen = new Almacen(ctx);
      await almacen.cargar();
      const propia = PALETAS[ajuste.paleta] ? null : almacen.buscar(ajuste.paleta);
      const d = aplicar(ajuste, propia ? propia.colores : null, cssDe(ajuste.fuente, fuentes));

      // Si el editor deja de exponer sus variables, el tema se queda a medias y
      // el sintoma seria "los colores se han vuelto locos". Mejor decirlo.
      if (!d.sirve) {
        ctx.ui?.showToast?.({ message: "Aspecto: este editor ya no expone sus colores como variables CSS; solo se aplican fuente, esquinas y tamaño." });
      }
    }
  } catch { /* si no hay memoria, se arranca con el aspecto de siempre */ }

  ctx.menu.registerMenuItem({
    menu: "Mods",
    label: "Aspecto de Maker Studio...",
    icon: ICONO,
    handler: () => abrir(ctx)
  });
}

export function deactivate() {
  // Al desactivar el mod el editor tiene que quedar como estaba. Si no, quitarlo
  // dejaria los colores puestos y no habria forma de volver atras sin
  // reinstalarlo.
  quitar();
  if (_panel) { _panel.destruir(); _panel = null; }
  if (_dialogo) { _dialogo.close(); _dialogo = null; }
}

export { diagnostico };
