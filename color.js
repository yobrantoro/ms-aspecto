//=============================================================================
// Cuentas de color. Modulo aparte porque no dependen de nada del editor y asi
// se pueden probar con Node, sin abrir Maker Studio.
//
// Lo importante de aqui es `legibleSobre` y `contraste`: son las que evitan que
// alguien se monte una paleta preciosa y con la letra ilegible. La formula es la
// de la norma de accesibilidad (WCAG), no un "si es claro pon negro" a ojo.
//=============================================================================

export function aRgb(hex) {
  const h = String(hex).replace("#", "").trim();
  const largo = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  if (!/^[0-9a-fA-F]{6}$/.test(largo.slice(0, 6))) return null;
  const n = parseInt(largo.slice(0, 6), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const aHex = (r, g, b) =>
  "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

export function esColor(hex) { return aRgb(hex) !== null; }

//-----------------------------------------------------------------------------
// HSL, para poder generar una paleta entera desde un solo color.
//-----------------------------------------------------------------------------
export function aHsl(hex) {
  const c = aRgb(hex);
  if (!c) return null;
  const r = c.r / 255, g = c.g / 255, b = c.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function deHsl(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  if (s === 0) return aHex(l * 255, l * 255, l * 255);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const canal = (t) => {
    t = t < 0 ? t + 1 : (t > 1 ? t - 1 : t);
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return aHex(canal(h + 1 / 3) * 255, canal(h) * 255, canal(h - 1 / 3) * 255);
}

//-----------------------------------------------------------------------------
// Luminancia y contraste, tal cual los define la norma.
//-----------------------------------------------------------------------------
export function luminancia(hex) {
  const c = aRgb(hex);
  if (!c) return 0;
  const canal = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  return 0.2126 * canal(c.r) + 0.7152 * canal(c.g) + 0.0722 * canal(c.b);
}

// Devuelve de 1 (invisible) a 21 (negro sobre blanco). La norma pide 4.5 para
// texto normal y 3 para texto grande.
export function contraste(a, b) {
  const x = luminancia(a), y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Blanco o negro, el que se lea mejor encima.
//
// EL UMBRAL ES 0.179 Y NO "LA MITAD": es donde el contraste contra blanco y
// contra negro se igualan, resolviendo (L+0.05)^2 = 0.0525. Con un 0.45 a ojo el
// dorado #d8a848 salia con letra BLANCA (2.18 de contraste) cuando el negro da
// 8.71. Ilegible.
export function legibleSobre(hex) {
  return luminancia(hex) > 0.179 ? "#101010" : "#ffffff";
}

export function aclarar(hex, cuanto) {
  const c = aRgb(hex);
  if (!c) return hex;
  return aHex(c.r + (255 - c.r) * cuanto, c.g + (255 - c.g) * cuanto, c.b + (255 - c.b) * cuanto);
}

export function oscurecer(hex, cuanto) {
  const c = aRgb(hex);
  if (!c) return hex;
  return aHex(c.r * (1 - cuanto), c.g * (1 - cuanto), c.b * (1 - cuanto));
}
