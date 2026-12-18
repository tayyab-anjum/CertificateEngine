export const FONT_OPTIONS = [
  { name: 'Cinzel (Serif Elegance)', value: 'Cinzel', fallback: 'serif', weights: ['400', '600', '700', '900'] },
  { name: 'Playfair Display (Classic Luxury)', value: 'Playfair Display', fallback: 'serif', weights: ['400', '600', '700'] },
  { name: 'Cormorant Garamond (Graceful)', value: 'Cormorant Garamond', fallback: 'serif', weights: ['400', '600', '700'] },
  { name: 'Great Vibes (Handwritten Script)', value: 'Great Vibes', fallback: 'cursive', weights: ['400'] },
  { name: 'Alex Brush (Calligraphy)', value: 'Alex Brush', fallback: 'cursive', weights: ['400'] },
  { name: 'Parisienne (Signature Script)', value: 'Parisienne', fallback: 'cursive', weights: ['400'] },
  { name: 'Dancing Script (Casual Script)', value: 'Dancing Script', fallback: 'cursive', weights: ['600', '700'] },
  { name: 'Montserrat (Modern Bold)', value: 'Montserrat', fallback: 'sans-serif', weights: ['400', '500', '600', '700', '800'] },
  { name: 'Inter (Clean Sans-Serif)', value: 'Inter', fallback: 'sans-serif', weights: ['400', '500', '600', '700'] }
];

const FONT_LOOKUP = Object.fromEntries(FONT_OPTIONS.map((font) => [font.value, font]));

export const resolveFontSpec = (field) => {
  const fontFamily = field.fontFamily || 'Playfair Display';
  const meta = FONT_LOOKUP[fontFamily] || { fallback: 'serif', weights: ['400', '600', '700'] };
  const requestedWeight = String(field.fontWeight || '600');
  const fontWeight = meta.weights.includes(requestedWeight) ? requestedWeight : meta.weights[0];
  // Script fonts look distorted with synthetic bold/italic, keep normal style when only regular exists
  const fontStyle = meta.fallback === 'cursive' ? 'normal' : (field.fontStyle || 'normal');
  return {
    fontFamily,
    fallback: meta.fallback,
    fontWeight,
    fontStyle
  };
};

export const buildCanvasFontString = (field, sizePx) => {
  const { fontFamily, fallback, fontWeight, fontStyle } = resolveFontSpec(field);
  return `${fontStyle} ${fontWeight} ${sizePx}px "${fontFamily}", ${fallback}`;
};

export const resolveFieldText = (field, recipient) => {
  if (!field || !field.enabled) return '';
  let textValue = field.isStatic
    ? (field.customText || '')
    : (recipient?.[field.id] ?? field.customText ?? '');
  textValue = String(textValue);
  if (field.isUppercase && textValue) {
    textValue = textValue.toUpperCase();
  }
  return textValue;
};

export const sanitizeFilenamePart = (value, fallback) => {
  const cleaned = String(value || '')
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
};

export const computeNormalizedPdfSize = (widthPx, heightPx, mode = 'print') => {
  const w = Math.max(1, Number(widthPx) || 2000);
  const h = Math.max(1, Number(heightPx) || 1414);
  if (mode === 'pixel') {
    return { width: w, height: h, unit: 'px' };
  }
  // Normalize to standard 842pt long-edge (A4 landscape/portrait equivalent) so print PDFs are properly sized
  const longEdgePt = 841.89;
  const scale = longEdgePt / Math.max(w, h);
  return {
    width: Math.round(w * scale * 100) / 100,
    height: Math.round(h * scale * 100) / 100,
    unit: 'pt'
  };
};

export const ensureFontsLoaded = async (fields) => {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    const loads = (fields || [])
      .filter((f) => f.enabled)
      .map((f) => document.fonts.load(buildCanvasFontString(f, Math.max(16, f.fontSize || 42))));
    await Promise.all([...loads, document.fonts.ready]);
  } catch {
    // Proceed cleanly if a browser blocks FontFaceSet loading
  }
};

/**
 * Renders a single certificate onto an HTML Canvas with exact styling & text fields.
 * Reuses `targetCanvas` when provided to keep batch export memory flat.
 */
export const renderCertificateToCanvas = async (templateImg, recipient, fields, targetCanvas = null) => {
  const canvas = targetCanvas || document.createElement('canvas');
  const width = templateImg.naturalWidth || templateImg.width || 2000;
  const height = templateImg.naturalHeight || templateImg.height || 1414;

  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(templateImg, 0, 0, width, height);

  fields.forEach((field) => {
    const textValue = resolveFieldText(field, recipient);
    if (!textValue) return;

    ctx.save();

    let fontSize = Math.max(10, Number(field.fontSize) || 42);
    ctx.font = buildCanvasFontString(field, fontSize);

    // Shrink font proportionally if text exceeds maxWidthPct so long names never clip off the edge
    const maxWidthPct = Number(field.maxWidthPct) || 85;
    if (maxWidthPct > 0 && maxWidthPct < 100) {
      const maxWidthPx = (maxWidthPct / 100) * width;
      const measured = ctx.measureText(textValue).width;
      if (measured > maxWidthPx && measured > 0) {
        fontSize = Math.max(12, Math.floor(fontSize * (maxWidthPx / measured)));
        ctx.font = buildCanvasFontString(field, fontSize);
      }
    }

    ctx.fillStyle = field.color || '#0f172a';
    ctx.textAlign = field.align || 'center';
    ctx.textBaseline = 'middle';

    const posX = (field.x / 100) * width;
    const posY = (field.y / 100) * height;

    if (field.shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }

    ctx.fillText(textValue, posX, posY);
    ctx.restore();
  });

  return canvas;
};
