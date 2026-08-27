//=============================================================================
// La ventana para elegir el aspecto, hacerse paletas y cargar fuentes.
//
// Todo se aplica AL MOMENTO, sin boton de aceptar: un tema no se puede juzgar
// leyendo el nombre de una paleta, hay que verlo puesto.
//
// Y ademas hay una MUESTRA en vivo arriba del todo. No es adorno: mirando el
// editor entero cuesta ver que ha cambiado, porque la mitad de la pantalla es
// el mapa. En la muestra estan juntas las cuatro cosas que de verdad importan
// (fondo, texto, un boton normal y uno resaltado) y se ven de un golpe.
//=============================================================================
import {
  CAMPOS, PALETAS, ESQUINAS, BORDES, POR_DEFECTO, ESCALA_MIN, ESCALA_MAX,
  aplicar, quitar, diagnostico, generar, revisar, coloresActuales, migrar, comprobarFuente, diagnosticoHojas, rastroFuente
} from "./tema.js";
import { Almacen, aTexto, deTexto } from "./paletas.js";
import { Fuentes, DEL_SISTEMA, lasDelJuego, cssDe, configurar } from "./fuentes.js";
import { esColor } from "./color.js";

const CSS = `
.tm-raiz { display:flex; flex-direction:column; height:100%; font-size:12px;
  color:var(--text-primary); overflow:hidden; box-sizing:border-box; }

/* ---- muestra en vivo ---- */
.tm-muestrario { padding:12px 16px; border-bottom:1px solid var(--border);
  background:var(--bg-primary); flex-shrink:0; }
.tm-demo { border:1px solid var(--border); border-radius:6px; overflow:hidden; }
.tm-demo-barra { display:flex; align-items:center; gap:8px; padding:6px 10px;
  background:var(--bg-secondary); border-bottom:1px solid var(--border); }
.tm-punto { width:9px; height:9px; border-radius:50%; background:var(--accent); flex-shrink:0; }
.tm-demo-cuerpo { display:flex; gap:10px; padding:10px; background:var(--bg-primary); align-items:center; flex-wrap:wrap; }
.tm-demo-texto { flex:1; min-width:130px; line-height:1.5; }
.tm-demo-texto small { color:var(--text-tertiary); }
.tm-demo-sec { color:var(--text-secondary); }

/* ---- pestañas ---- */
.tm-pestanas { display:flex; gap:2px; padding:8px 12px 0; border-bottom:1px solid var(--border); flex-shrink:0; }
.tm-pestanas button { padding:6px 14px; border:1px solid transparent; border-bottom:0;
  border-radius:5px 5px 0 0; background:none; color:var(--text-secondary);
  cursor:pointer; font:inherit; transition:background .12s, color .12s; }
.tm-pestanas button:hover { color:var(--text-primary); }
.tm-pestanas button[aria-selected="true"] { background:var(--bg-secondary);
  border-color:var(--border); color:var(--text-primary); font-weight:600; }

.tm-cuerpo { flex:1; overflow:auto; padding:14px 16px; display:flex; flex-direction:column; gap:15px; }
.tm-grupo { display:flex; flex-direction:column; gap:7px; }
.tm-titulo { font-weight:600; font-size:11px; text-transform:uppercase;
  letter-spacing:.6px; color:var(--text-secondary); }
.tm-ayuda { color:var(--text-tertiary); font-size:11px; line-height:1.4; }

/* ---- tarjetas de paleta ---- */
.tm-paletas { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:9px; }
.tm-paleta { position:relative; display:flex; flex-direction:column; gap:6px; padding:8px;
  border:1px solid var(--border); border-radius:6px; cursor:pointer;
  background:var(--bg-secondary); text-align:left; color:inherit; font:inherit;
  transition:transform .12s, border-color .12s, box-shadow .12s; }
.tm-paleta:hover { border-color:var(--accent); transform:translateY(-1px); }
.tm-paleta[aria-pressed="true"] { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent); }
.tm-paleta[aria-pressed="true"] .tm-tick { display:flex; }
.tm-tick { display:none; position:absolute; top:6px; right:6px; width:16px; height:16px;
  border-radius:50%; background:var(--accent); color:var(--accent-text,#fff);
  align-items:center; justify-content:center; font-size:10px; font-weight:700; }
.tm-paleta-nombre { font-weight:600; }
.tm-muestra { display:flex; height:26px; border-radius:4px; overflow:hidden;
  border:1px solid rgba(128,128,128,.3); }
.tm-muestra i { flex:1; }
.tm-muestra i.ancho { flex:2; }
.tm-acciones { display:flex; gap:4px; margin-top:2px; }
.tm-mini { padding:2px 7px; font-size:11px; border:1px solid var(--border); border-radius:3px;
  background:var(--bg-tertiary); color:var(--text-secondary); cursor:pointer; font-family:inherit; }
.tm-mini:hover { color:var(--text-primary); border-color:var(--accent); }

/* ---- controles ---- */
.tm-fila { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.tm-seg { display:flex; border:1px solid var(--border); border-radius:5px; overflow:hidden; }
.tm-seg button { padding:5px 12px; border:0; background:var(--bg-secondary);
  color:var(--text-primary); cursor:pointer; font:inherit; transition:background .12s; }
.tm-seg button + button { border-left:1px solid var(--border); }
.tm-seg button:hover { background:var(--bg-hover,var(--bg-tertiary)); }
.tm-seg button[aria-pressed="true"] { background:var(--accent); color:var(--accent-text,#fff); font-weight:600; }
.tm-rango { flex:1; min-width:140px; accent-color:var(--accent); }
.tm-valor { min-width:46px; text-align:right; color:var(--text-secondary); font-variant-numeric:tabular-nums; }
.tm-btn { padding:6px 12px; border:1px solid var(--border); border-radius:5px;
  background:var(--bg-secondary); color:var(--text-primary); cursor:pointer; font:inherit;
  transition:background .12s, border-color .12s; }
.tm-btn:hover { background:var(--bg-hover,var(--bg-tertiary)); border-color:var(--accent); }
.tm-btn-fuerte { background:var(--accent); color:var(--accent-text,#fff); border-color:var(--accent); font-weight:600; }
.tm-color { width:42px; height:26px; padding:0; border:1px solid var(--border);
  border-radius:5px; background:none; cursor:pointer; flex-shrink:0; }
.tm-entrada { flex:1; min-width:120px; padding:5px 8px; border:1px solid var(--border);
  border-radius:5px; background:var(--input-bg,var(--bg-primary)); color:var(--text-primary); font:inherit; }
.tm-texto { width:100%; min-height:140px; resize:vertical; font-family:monospace; font-size:11px;
  padding:8px; border:1px solid var(--border); border-radius:5px;
  background:var(--input-bg,var(--bg-primary)); color:var(--text-primary); box-sizing:border-box; }
.tm-campos { display:grid; grid-template-columns:repeat(auto-fill,minmax(215px,1fr)); gap:6px 12px; }
.tm-campo { display:flex; align-items:center; gap:8px; }
.tm-campo span { flex:1; color:var(--text-secondary); }
.tm-campo code { font-size:10px; color:var(--text-tertiary); }

/* ---- fuentes ---- */
.tm-fuentes { display:grid; grid-template-columns:repeat(auto-fill,minmax(160px,1fr)); gap:8px; }
.tm-fuente { position:relative; padding:9px 10px; border:1px solid var(--border); border-radius:6px;
  background:var(--bg-secondary); cursor:pointer; text-align:left; color:inherit;
  display:flex; flex-direction:column; gap:3px; transition:border-color .12s, transform .12s; }
.tm-fuente:hover { border-color:var(--accent); transform:translateY(-1px); }
.tm-fuente[aria-pressed="true"] { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent); }
.tm-fuente b { font-size:12px; font-weight:600; }
.tm-fuente em { font-style:normal; font-size:15px; line-height:1.3; }
.tm-fuente small { color:var(--text-tertiary); font-size:10px; }

.tm-aviso { padding:9px 11px; border-radius:6px; line-height:1.45;
  background:var(--bg-tertiary); border:1px solid var(--border); color:var(--text-secondary); }
.tm-aviso b { color:var(--text-primary); }
.tm-mal { border-color:var(--danger,#c04040); }
.tm-lista-avisos { margin:4px 0 0; padding-left:18px; line-height:1.5; }
.tm-pie { display:flex; gap:8px; align-items:center; padding:10px 16px;
  border-top:1px solid var(--border); flex-shrink:0; background:var(--bg-secondary); }
.tm-hueco { flex:1; }
`;

const h = (tag, props = {}, hijos = []) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") el.className = v;
    else if (k === "texto") el.textContent = v;
    else if (k === "estilo") Object.assign(el.style, v);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== null && v !== undefined) el.setAttribute(k, v);
  }
  for (const c of [].concat(hijos)) if (c) el.appendChild(c);
  return el;
};

const PESTANAS = [["aspecto", "Aspecto"], ["fuentes", "Fuentes"], ["paletas", "Mis paletas"], ["compartir", "Compartir"]];

export class PanelTema {
  constructor(ctx, host) {
    this.ctx = ctx;
    this.host = host;
    this.almacen = new Almacen(ctx);
    this.fuentes = new Fuentes(ctx);
    configurar(ctx);
    this.ajuste = { ...POR_DEFECTO };
    this.pestana = "aspecto";
    this.editando = null;
    this.delJuego = [];
    this.montar();
    // El almacen es asincrono, asi que la ventana se pinta primero con lo de
    // serie y se rellena cuando llega lo guardado. Un constructor no puede
    // esperar, y bloquear la apertura de la ventana por leer un ajuste seria
    // peor que un parpadeo.
    this.iniciar();
    lasDelJuego(ctx).then((l) => { this.delJuego = l; if (this.pestana === "fuentes") this.redibujar(); });
  }

  async iniciar() {
    await Promise.all([this.almacen.cargar(), this.fuentes.cargar()]);
    await this.fuentes.registrarGuardadas();
    this.ajuste = migrar({ ...POR_DEFECTO, ...(await this.leerAjuste() || {}) });
    this.aplicarYGuardar();
    this.redibujar();
  }

  async leerAjuste() { try { return await this.ctx.storage?.get("ajuste", null); } catch { return null; } }
  guardarAjuste() {
    try { Promise.resolve(this.ctx.storage?.set("ajuste", this.ajuste)).catch(() => {}); } catch { /* sin memoria */ }
  }

  coloresDe(id) {
    if (PALETAS[id]) return PALETAS[id].colores;
    const p = this.almacen.buscar(id);
    return p ? p.colores : null;
  }

  aplicarYGuardar() {
    const d = aplicar(this.ajuste, this.coloresDe(this.ajuste.paleta), cssDe(this.ajuste.fuente, this.fuentes));
    this.guardarAjuste();
    this.pintarAvisos(d);
  }

  //--- armazon ---------------------------------------------------------------
  montar() {
    this.host.appendChild(h("style", { texto: CSS }));
    const raiz = h("div", { class: "tm-raiz" });

    raiz.appendChild(h("div", { class: "tm-muestrario" }, [
      h("div", { class: "tm-demo" }, [
        h("div", { class: "tm-demo-barra" }, [
          h("span", { class: "tm-punto" }),
          h("b", { texto: "Asi se va a ver" }),
          h("span", { class: "tm-hueco" }),
          h("span", { class: "tm-demo-sec", texto: "Mapa 48" })
        ]),
        h("div", { class: "tm-demo-cuerpo" }, [
          h("div", { class: "tm-demo-texto" }, [
            h("div", { texto: "Texto normal del editor" }),
            h("small", { texto: "Y el texto apagado, el de las pistas." })
          ]),
          h("input", { class: "tm-entrada", type: "text", value: "una caja de texto" }),
          h("button", { class: "tm-btn", texto: "Normal" }),
          h("button", { class: "tm-btn tm-btn-fuerte", texto: "Resaltado" })
        ])
      ])
    ]));

    this.pestanas = h("div", { class: "tm-pestanas" });
    for (const [id, etiqueta] of PESTANAS) {
      this.pestanas.appendChild(h("button", {
        texto: etiqueta, "data-id": id, "aria-selected": String(id === this.pestana),
        onclick: () => { this.pestana = id; this.editando = null; this.redibujar(); }
      }));
    }
    raiz.appendChild(this.pestanas);

    this.cuerpo = h("div", { class: "tm-cuerpo" });
    raiz.appendChild(this.cuerpo);

    raiz.appendChild(h("div", { class: "tm-pie" }, [
      h("span", { class: "tm-hueco" }),
      h("button", {
        class: "tm-btn", texto: "Dejarlo como estaba",
        onclick: () => {
          this.ajuste = { ...POR_DEFECTO };
          quitar();
          this.guardarAjuste();
          this.redibujar();
          this.ctx.ui?.showToast?.({ message: "Aspecto original restaurado." });
        }
      })
    ]));

    this.host.appendChild(raiz);
    this.redibujar();
  }

  redibujar() {
    for (const b of this.pestanas.children) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-id") === this.pestana));
    }
    this.cuerpo.textContent = "";
    if (this.editando) this.vistaEditor();
    else if (this.pestana === "aspecto") this.vistaAspecto();
    else if (this.pestana === "fuentes") this.vistaFuentes();
    else if (this.pestana === "paletas") this.vistaPaletas();
    else this.vistaCompartir();
  }

  //--- pestaña: aspecto ------------------------------------------------------
  vistaAspecto() {
    const rejilla = h("div", { class: "tm-paletas" });
    const todas = [
      ...Object.entries(PALETAS).map(([id, p]) => ({ id, ...p })),
      ...this.almacen.todas().map((p) => ({ id: p.id, nombre: p.nombre, descripcion: "Paleta tuya.", colores: p.colores }))
    ];
    for (const p of todas) rejilla.appendChild(this.tarjeta(p));
    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Colores" }), rejilla
    ]));

    const color = h("input", { type: "color", class: "tm-color", value: this.ajuste.acento || "#d8a848" });
    color.addEventListener("input", () => { this.ajuste.acento = color.value; this.aplicarYGuardar(); });
    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Color de resalte" }),
      h("div", { class: "tm-fila" }, [
        color,
        h("span", { class: "tm-ayuda", texto: "Manda sobre el de la paleta." }),
        h("button", { class: "tm-btn", texto: "El de la paleta",
          onclick: () => { delete this.ajuste.acento; this.aplicarYGuardar(); this.redibujar(); } })
      ])
    ]));

    // tamaño, con numero y no con tres botones
    const rango = h("input", { type: "range", class: "tm-rango",
      min: String(ESCALA_MIN), max: String(ESCALA_MAX), step: "0.01", value: String(this.ajuste.escala || 1) });
    const valor = h("span", { class: "tm-valor", texto: Math.round((this.ajuste.escala || 1) * 100) + "%" });
    rango.addEventListener("input", () => {
      this.ajuste.escala = parseFloat(rango.value);
      valor.textContent = Math.round(this.ajuste.escala * 100) + "%";
      this.aplicarYGuardar();
    });
    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Tamaño de todo" }),
      h("div", { class: "tm-fila" }, [
        rango, valor,
        h("button", { class: "tm-btn", texto: "100%",
          onclick: () => { this.ajuste.escala = 1; rango.value = "1"; valor.textContent = "100%"; this.aplicarYGuardar(); } })
      ]),
      h("span", { class: "tm-ayuda", texto: "Mueve la letra y, con ella, el aire entre las cosas." })
    ]));

    for (const [clave, titulo, opciones] of [
      ["esquinas", "Esquinas", ESQUINAS],
      ["bordes", "Grosor de los bordes", BORDES]
    ]) {
      this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
        h("div", { class: "tm-titulo", texto: titulo }), this.segmentado(clave, opciones)
      ]));
    }

    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Extras" }),
      h("div", { class: "tm-fila" }, [
        this.interruptor("sombras", "Sombras"),
        this.interruptor("animaciones", "Animaciones")
      ]),
      h("span", { class: "tm-ayuda", texto: "Quitar las animaciones va bien en equipos lentos y a quien le marean." })
    ]));

    this.avisos = h("div", { class: "tm-aviso" });
    this.cuerpo.appendChild(this.avisos);
    this.pintarAvisos(diagnostico());
  }

  tarjeta(p) {
    const muestra = h("div", { class: "tm-muestra" });
    const cs = p.colores
      ? [[p.colores["--bg-primary"], true], [p.colores["--bg-secondary"], false],
         [p.colores["--border"], false], [p.colores["--accent"], false]]
      : [["var(--bg-primary)", true], ["var(--bg-secondary)", false],
         ["var(--border)", false], ["var(--accent)", false]];
    for (const [c, ancho] of cs) {
      const i = h("i", { class: ancho ? "ancho" : "" });
      i.style.background = c;
      muestra.appendChild(i);
    }

    const propia = !PALETAS[p.id];
    const tarjeta = h("button", {
      class: "tm-paleta", "aria-pressed": String(p.id === this.ajuste.paleta),
      onclick: () => { this.ajuste.paleta = p.id; this.aplicarYGuardar(); this.redibujar(); }
    }, [
      h("span", { class: "tm-tick", texto: "✓" }),
      muestra,
      h("span", { class: "tm-paleta-nombre", texto: p.nombre }),
      h("span", { class: "tm-ayuda", texto: p.descripcion || "" })
    ]);

    if (propia) {
      // Los botones van DENTRO de la tarjeta, asi que hay que parar el click o
      // editar una paleta la seleccionaria de paso.
      const parar = (fn) => (e) => { e.stopPropagation(); fn(); };
      tarjeta.appendChild(h("div", { class: "tm-acciones" }, [
        h("span", { class: "tm-mini", texto: "Editar", onclick: parar(() => { this.editando = this.almacen.buscar(p.id); this.redibujar(); }) }),
        h("span", { class: "tm-mini", texto: "Copiar", onclick: parar(() => { this.almacen.duplicar(p.id); this.redibujar(); }) }),
        h("span", { class: "tm-mini", texto: "Borrar", onclick: parar(() => this.borrar(p.id)) })
      ]));
    }
    return tarjeta;
  }

  async borrar(id) {
    const p = this.almacen.buscar(id);
    if (!p) return;
    let seguro = true;
    try {
      seguro = await this.ctx.ui.showConfirmDialog({
        title: "Borrar paleta", message: `¿Borrar "${p.nombre}"? No se puede deshacer.`
      });
    } catch { /* si el editor no tiene ese dialogo, se borra */ }
    if (!seguro) return;
    this.almacen.borrar(id);
    if (this.ajuste.paleta === id) { this.ajuste.paleta = "editor"; this.aplicarYGuardar(); }
    this.redibujar();
  }

  //--- pestaña: fuentes ------------------------------------------------------
  vistaFuentes() {
    const rejilla = h("div", { class: "tm-fuentes" });
    const marcar = (id) => { this.ajuste.fuente = id; this.aplicarYGuardar(); this.redibujar(); };

    for (const f of DEL_SISTEMA) {
      const t = h("button", { class: "tm-fuente", "aria-pressed": String(f.id === this.ajuste.fuente),
        onclick: () => marcar(f.id) }, [
        h("b", { texto: f.nombre }),
        h("em", { texto: "Pueblo Rumh 123", estilo: f.css ? { fontFamily: f.css } : {} })
      ]);
      rejilla.appendChild(t);
    }
    for (const f of this.fuentes.todas()) {
      const parar = (fn) => (e) => { e.stopPropagation(); fn(); };
      rejilla.appendChild(h("button", { class: "tm-fuente", "aria-pressed": String(f.id === this.ajuste.fuente),
        onclick: () => marcar(f.id) }, [
        h("b", { texto: f.nombre }),
        h("em", { texto: "Pueblo Rumh 123", estilo: { fontFamily: `"tema-propia-${f.id}"` } }),
        h("small", { texto: `${Math.round((f.bytes || 0) / 1024)} KB · tuya` }),
        h("span", { class: "tm-mini", texto: "Quitar", onclick: parar(() => {
          this.fuentes.borrar(f.id);
          if (this.ajuste.fuente === f.id) this.ajuste.fuente = "editor";
          this.aplicarYGuardar();
          this.redibujar();
        }) })
      ]));
    }
    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Elige una" }), rejilla
    ]));

    // --- cargar una del ordenador -------------------------------------------
    const fichero = h("input", { type: "file", accept: ".ttf,.otf,.woff,.woff2", estilo: { display: "none" } });
    fichero.addEventListener("change", async () => {
      const elegido = fichero.files && fichero.files[0];
      fichero.value = "";
      if (!elegido) { problema.textContent = "El selector de ficheros del editor no devolvio nada. Es cosa del WebView, no tuya."; return; }
      tras(await this.fuentes.anadirDesdeFichero(elegido));
    });
    this.cuerpo.appendChild(fichero);

    // El error se enseña AQUI y no solo en un toast: un toast se va y con el se
    // va la unica pista de por que no funciona.
    const problema = h("div", { class: "tm-ayuda" });
    const tras = (r) => {
      if (r.cancelado) return;
      if (r.error) { problema.textContent = r.error; problema.style.color = "var(--danger,#c04040)"; return; }
      problema.textContent = "";
      this.ajuste.fuente = r.fuente.id;
      this.aplicarYGuardar();
      this.redibujar();
      this.ctx.ui?.showToast?.({ message: r.aviso || `Fuente "${r.fuente.nombre}" cargada.` });
    };

    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Traer una de tu ordenador" }),
      h("div", { class: "tm-fila" }, [
        h("button", { class: "tm-btn tm-btn-fuerte", texto: "Buscar una fuente...", onclick: async () => {
          // Primero el dialogo del editor; el <input type="file"> del navegador
          // queda de reserva porque en un WebView puede no estar conectado con
          // el sistema y devolver la lista de ficheros vacia.
          const r = await this.fuentes.elegirDelOrdenador();
          if (r.sinDialogo) { fichero.click(); return; }
          tras(r);
        } })
      ]),
      problema,
      h("span", { class: "tm-ayuda",
        texto: "Vale cualquier .ttf, .otf o .woff, de donde sea (el escritorio, Descargas, C:\\Windows\\Fonts...). Se guarda dentro del mod, asi que sigue puesta al reabrir el editor." })
    ]));

    // --- las del propio juego ------------------------------------------------
    const delJuego = h("div", { class: "tm-fila" });
    if (!this.delJuego.length) {
      delJuego.appendChild(h("span", { class: "tm-ayuda", texto: "No encuentro la carpeta Fonts/ del juego desde aqui." }));
    } else {
      for (const n of this.delJuego) {
        delJuego.appendChild(h("button", { class: "tm-btn", texto: n.replace(/\.[^.]+$/, ""), onclick: async () => {
          const r = await this.fuentes.anadirDelJuego(n);
          if (r.error) { this.ctx.ui?.showToast?.({ message: r.error }); return; }
          this.ajuste.fuente = r.fuente.id;
          this.aplicarYGuardar();
          this.redibujar();
        } }));
      }
    }
    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Las del juego" }),
      h("span", { class: "tm-ayuda", texto: "Las de Fonts/. Ponerle al editor la letra del juego queda muy bien, aunque para trabajar horas cansa mas que una normal." }),
      delJuego
    ]));

    // ¿HA LLEGADO LA FUENTE? Se comprueba de verdad, midiendo lo que el
    // navegador calcula, en vez de darlo por hecho.
    const css = cssDe(this.ajuste.fuente, this.fuentes);
    const r = comprobarFuente(css, this.host);
    const hojas = diagnosticoHojas();
    const caja = h("div", { class: "tm-aviso" });
    if (!css) {
      caja.appendChild(h("span", { texto: "Ahora mismo el editor usa su fuente de siempre." }));
    } else if (r.aplicada) {
      caja.appendChild(h("b", { texto: "Puesta y funcionando. " }));
      caja.appendChild(h("span", { texto: "Los iconos no se tocan: van excluidos a proposito para que no se vuelvan cuadraditos." }));
    } else {
      caja.classList.add("tm-mal");
      caja.appendChild(h("b", { texto: "La fuente no esta llegando. " }));
      caja.appendChild(h("span", { texto: `Pedi "${r.pedida}" y sale "${r.obtenida}".` }));
      const rastro = rastroFuente(this.host)
        .map((p) => `${p.que} -> ${p.fuente}${p.enLinea ? " (en linea)" : ""}${p.sombra ? " [sombra]" : ""}`)
        .join("\n");
      const caja2 = h("textarea", { class: "tm-texto", readonly: "true", spellcheck: "false" });
      caja2.value = `hojas: ${hojas.conHoja}/${hojas.sombras} sombras${hojas.enCabecera ? " + cabecera" : ""}\n\n${rastro}`;
      caja2.style.minHeight = "110px";
      caja.appendChild(h("div", { class: "tm-ayuda", texto: "Copia esto y pasamelo, dice donde se pierde:" }));
      caja.appendChild(caja2);
    }
    this.cuerpo.appendChild(caja);
  }

  //--- pestaña: mis paletas --------------------------------------------------
  vistaPaletas() {
    const color = h("input", { type: "color", class: "tm-color", value: "#5b9dd9" });
    const nombre = h("input", { class: "tm-entrada", type: "text", placeholder: "Nombre", value: "Mi paleta" });
    let modo = "oscuro";
    const botonesModo = h("div", { class: "tm-seg" });
    for (const [id, etiqueta] of [["oscuro", "Oscura"], ["claro", "Clara"]]) {
      botonesModo.appendChild(h("button", { texto: etiqueta, "data-id": id, "aria-pressed": String(id === modo),
        onclick: () => {
          modo = id;
          for (const x of botonesModo.children) x.setAttribute("aria-pressed", String(x.getAttribute("data-id") === id));
        } }));
    }

    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Crear una paleta" }),
      h("span", { class: "tm-ayuda",
        texto: "Elige un color y el resto se calcula solo: mismo tono, saturacion baja y una escala de luminosidad ordenada. Luego puedes retocar cada color." }),
      h("div", { class: "tm-fila" }, [
        color, botonesModo, nombre,
        h("button", { class: "tm-btn tm-btn-fuerte", texto: "Crear", onclick: () => {
          const p = this.almacen.crear(nombre.value.trim() || "Mi paleta", generar({ acento: color.value, modo }));
          this.ajuste.paleta = p.id;
          delete this.ajuste.acento;   // la paleta nueva manda; si no, el acento viejo la pisaria
          this.aplicarYGuardar();
          this.editando = p;
          this.redibujar();
        } }),
        h("button", { class: "tm-btn", texto: "Sorpresa", onclick: () => {
          const azar = "#" + [0, 1, 2].map(() => Math.floor(60 + Math.random() * 180).toString(16).padStart(2, "0")).join("");
          color.value = azar;
          const p = this.almacen.crear("Sorpresa", generar({ acento: azar, modo }));
          this.ajuste.paleta = p.id;
          delete this.ajuste.acento;
          this.aplicarYGuardar();
          this.redibujar();
        } })
      ])
    ]));

    this.cuerpo.appendChild(h("div", { class: "tm-fila" }, [
      h("button", { class: "tm-btn", texto: "Partir de los colores de ahora", onclick: () => {
        this.editando = this.almacen.crear("Copia del editor", coloresActuales());
        this.redibujar();
      } })
    ]));

    const mias = this.almacen.todas();
    const rejilla = h("div", { class: "tm-paletas" });
    if (!mias.length) rejilla.appendChild(h("span", { class: "tm-ayuda", texto: "Todavia no has hecho ninguna." }));
    else for (const p of mias) rejilla.appendChild(this.tarjeta({ ...p, descripcion: "Paleta tuya." }));
    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Las tuyas" }), rejilla
    ]));
  }

  //--- editor de una paleta propia -------------------------------------------
  vistaEditor() {
    const p = this.editando;
    const nombre = h("input", { class: "tm-entrada", type: "text", value: p.nombre });
    nombre.addEventListener("input", () => { p.nombre = nombre.value; this.almacen.guardar(p); });

    this.cuerpo.appendChild(h("div", { class: "tm-fila" }, [
      h("button", { class: "tm-btn", texto: "← Volver", onclick: () => { this.editando = null; this.redibujar(); } }),
      nombre
    ]));

    let grupoActual = null, contenedor = null;
    for (const campo of CAMPOS) {
      if (campo.grupo !== grupoActual) {
        grupoActual = campo.grupo;
        contenedor = h("div", { class: "tm-campos" });
        this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
          h("div", { class: "tm-titulo", texto: grupoActual }), contenedor
        ]));
      }
      const valor = esColor(p.colores[campo.v]) ? p.colores[campo.v] : "#808080";
      const entrada = h("input", { type: "color", class: "tm-color", value: valor });
      entrada.addEventListener("input", () => {
        p.colores[campo.v] = entrada.value;
        this.almacen.guardar(p);
        if (this.ajuste.paleta === p.id) this.aplicarYGuardar();
        this.pintarAvisos(diagnostico());
      });
      contenedor.appendChild(h("div", { class: "tm-campo" }, [
        entrada, h("span", { texto: campo.nombre }), h("code", { texto: campo.v.replace("--", "") })
      ]));
    }

    this.cuerpo.appendChild(h("div", { class: "tm-fila" }, [
      h("button", { class: "tm-btn tm-btn-fuerte", texto: "Usar esta paleta", onclick: () => {
        this.ajuste.paleta = p.id;
        delete this.ajuste.acento;
        this.aplicarYGuardar();
        this.ctx.ui?.showToast?.({ message: `Puesta "${p.nombre}".` });
      } }),
      h("button", { class: "tm-btn", texto: "Rehacer desde el resalte", onclick: () => {
        p.colores = generar({ acento: p.colores["--accent"] || "#5b9dd9" });
        this.almacen.guardar(p);
        if (this.ajuste.paleta === p.id) this.aplicarYGuardar();
        this.redibujar();
      } })
    ]));

    this.avisos = h("div", { class: "tm-aviso" });
    this.cuerpo.appendChild(this.avisos);
    this.pintarAvisos(diagnostico());
  }

  //--- pestaña: compartir ----------------------------------------------------
  vistaCompartir() {
    const actual = this.coloresDe(this.ajuste.paleta);
    const caja = h("textarea", { class: "tm-texto", spellcheck: "false" });
    caja.value = actual
      ? aTexto({ nombre: PALETAS[this.ajuste.paleta]?.nombre || this.almacen.buscar(this.ajuste.paleta)?.nombre || "Paleta", colores: actual })
      : "";

    this.cuerpo.appendChild(h("div", { class: "tm-grupo" }, [
      h("div", { class: "tm-titulo", texto: "Pasar una paleta a otra persona" }),
      h("span", { class: "tm-ayuda",
        texto: "Copia este texto y mandaselo. Para importar una, pega la suya aqui y dale a Importar. Las fuentes no viajan: esas se cargan en cada ordenador." }),
      caja,
      h("div", { class: "tm-fila" }, [
        h("button", { class: "tm-btn", texto: "Copiar", onclick: async () => {
          try { await navigator.clipboard.writeText(caja.value); this.ctx.ui?.showToast?.({ message: "Copiada al portapapeles." }); }
          catch { caja.select(); this.ctx.ui?.showToast?.({ message: "No pude copiar sola: esta seleccionada, usa Ctrl+C." }); }
        } }),
        h("button", { class: "tm-btn tm-btn-fuerte", texto: "Importar", onclick: () => {
          const r = deTexto(caja.value);
          if (r.error) { this.ctx.ui?.showToast?.({ message: r.error }); return; }
          const p = this.almacen.crear(r.paleta.nombre, r.paleta.colores);
          this.ajuste.paleta = p.id;
          delete this.ajuste.acento;
          this.aplicarYGuardar();
          const extra = r.faltaban.length ? ` (le faltaban ${r.faltaban.length} colores y se han calculado)` : "";
          this.ctx.ui?.showToast?.({ message: `Importada "${p.nombre}"${extra}.` });
          this.pestana = "aspecto";
          this.redibujar();
        } })
      ])
    ]));
  }

  //--- piezas sueltas --------------------------------------------------------
  segmentado(clave, opciones) {
    const caja = h("div", { class: "tm-seg" });
    for (const [id, o] of Object.entries(opciones)) {
      caja.appendChild(h("button", {
        texto: o.nombre, "data-id": id, "aria-pressed": String(id === this.ajuste[clave]),
        onclick: () => {
          this.ajuste[clave] = id;
          this.aplicarYGuardar();
          for (const b of caja.children) b.setAttribute("aria-pressed", String(b.getAttribute("data-id") === id));
        }
      }));
    }
    return caja;
  }

  interruptor(clave, etiqueta) {
    const texto = () => `${etiqueta}: ${this.ajuste[clave] === false ? "no" : "si"}`;
    const b = h("button", { class: "tm-btn", texto: texto(), onclick: () => {
      this.ajuste[clave] = this.ajuste[clave] === false;
      b.textContent = texto();
      this.aplicarYGuardar();
    } });
    return b;
  }

  pintarAvisos(d) {
    if (!this.avisos) return;
    this.avisos.textContent = "";
    this.avisos.className = "tm-aviso";

    if (!d.sirve) {
      this.avisos.classList.add("tm-mal");
      this.avisos.appendChild(h("b", { texto: "Este editor no expone sus colores como variables CSS. " }));
      this.avisos.appendChild(h("span", { texto: "Los colores no van a cambiar (las esquinas, la fuente y el tamaño si). Avisa y lo adapto." }));
      return;
    }

    // Los problemas de legibilidad importan mas que el recuento de variables.
    const malos = revisar(this.coloresDe(this.ajuste.paleta));
    if (malos.length) {
      this.avisos.classList.add("tm-mal");
      this.avisos.appendChild(h("b", { texto: "Esta paleta cuesta de leer:" }));
      const lista = h("ul", { class: "tm-lista-avisos" });
      for (const m of malos) {
        lista.appendChild(h("li", { texto: `${m.que}: ${m.contraste} de contraste, y hace falta ${m.minimo}.${m.grave ? " Casi no se ve." : ""}` }));
      }
      this.avisos.appendChild(lista);
      return;
    }
    this.avisos.appendChild(h("span", {
      texto: `Todo se lee bien. Encontradas ${d.encontradas.length} de ${d.total} variables del editor; los cambios se guardan solos.`
    }));
  }

  destruir() { /* el tema se queda puesto a proposito al cerrar la ventana */ }
}
