# Aspecto de Maker Studio

Mod para **Maker Studio** que cambia como se VE el editor: colores, fuente,
esquinas y tamaño. No toca nada de lo que el editor hace.

Todo se aplica al momento, se guarda solo y se quita de un boton.

---

## Que trae

**Colores.** Cinco paletas de serie (Velmara, Pergamino, Carbon, Bosque y Alto
contraste) mas la del editor. El color de resalte se puede cambiar aparte, sin
tocar la paleta.

**Paletas propias.** Se crean, se editan color a color (los trece, agrupados en
Fondos / Texto / Resalte), se copian y se borran. Dos formas de empezar:

- **Desde un solo color**: eliges el resalte y si la quieres clara u oscura, y
  los fondos y los textos se calculan con el mismo tono, saturacion baja y una
  escala de luminosidad ordenada. La paleta queda coherente por construccion.
- **Desde los colores de ahora**: copia el tema que tenga puesto el editor, para
  retocarlo en vez de empezar de cero.

**Aviso de contraste.** El fallo tipico de hacerse un tema no es que quede feo,
es que quede ilegible en un sitio concreto que no miras hasta que te hace falta.
Se revisan seis parejas (texto sobre el fondo, texto en las cajas, texto sobre
el resalte, bordes...) con la formula de la norma de accesibilidad, y la ventana
dice cual falla y cuanto le falta mientras tocas los colores.

**Fuentes.** De tres sitios:

- las que trae el sistema,
- **cualquier `.ttf`, `.otf` o `.woff` de tu ordenador**, con el dialogo de
  Windows de siempre,
- y las del proyecto que tengas abierto, si tiene carpeta `Fonts/`.

Las que cargues se guardan dentro del mod y siguen puestas al reabrir el editor.

**Y ademas:** tamaño de todo con un deslizador (85–120 %), esquinas cuadradas o
redondas, grosor de los bordes, y quitar sombras o animaciones (esto ultimo va
bien en equipos lentos y a quien le marean).

**Compartir.** Una paleta se exporta a texto y se importa pegandolo.

---

## Como funciona

Maker Studio pinta su interfaz con **variables CSS** (`--bg-primary`,
`--accent`, `--border`...). El mod no reescribe sus estilos: les da otro valor a
esas variables y cambia todo a la vez, incluidos los demas mods.

Los colores se ponen como **estilo en linea sobre la raiz del documento**, no
inyectando una hoja `:root {}`. Un estilo en linea gana a cualquier regla pase
lo que pase con el orden de carga o la especificidad; con una hoja funcionaria
"casi siempre", que en la practica significa que un dia el editor recarga su CSS
y el tema se cae sin explicacion.

Solo van por hoja de estilos las esquinas, el tamaño y la fuente, que no son
variables y hay que pisar reglas escritas a mano.

### La fuente no se aplica con `*`

Muchos editores dibujan sus iconos con una **fuente de iconos**. Pisarles la
familia los convierte en cuadraditos. Asi que la regla marca los descendientes
del cuerpo dejando fuera a los iconos por nombre de clase (`icon`, `codicon`,
`material`, `glyph`, `fa-`) y a los `<svg>`.

Y no se da por hecho que haya funcionado: el mod mete un elemento de prueba y
mira que fuente le calcula el navegador. Si no ha llegado, lo dice en la propia
ventana con lo que se pidio y lo que hay puesto.

---

## Si algo no cuadra

El mod **se diagnostica solo**. La ventana dice cuantas variables de tema ha
encontrado en el editor y si la fuente esta llegando de verdad. Si Maker Studio
cambia como pinta su interfaz, lo vas a leer ahi en vez de quedarte mirando algo
que no cambia.

Y siempre puedes volver atras: el boton **"Dejarlo como estaba"** lo revierte
todo, y desactivar el mod tambien.

---

## Probado

`node test-tema.mjs` — 65 comprobaciones de la logica (cuentas de color,
generacion de paletas, revision de contraste, importar/exportar y el CSS que se
genera). Se puede probar sin abrir el editor porque nada de eso toca el DOM:
entran datos y salen datos.

Lo mas util que fija: que generar desde 16 colores distintos (incluidos negro,
blanco y magenta puro, en claro y en oscuro) da **siempre** paletas legibles.

---

## Licencia

MIT. Ver [LICENSE](LICENSE).
