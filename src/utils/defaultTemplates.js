// Utility to generate high-resolution certificate backgrounds when using built-in templates

export const DEFAULT_TEMPLATE_PRESETS = [
  { id: 'gold', label: 'Classic Ivory & Gold', accent: '#d97706' },
  { id: 'blue', label: 'Modern Blue Tech', accent: '#3b82f6' }
];

export const generateDefaultTemplateCanvas = (theme = 'gold') => {
  const canvas = document.createElement('canvas');
  canvas.width = 2000;
  canvas.height = 1414;
  const ctx = canvas.getContext('2d');

  if (theme === 'gold') {
    // Warm ivory parchment background so dark calligraphy/serif text prints cleanly
    const bgGrad = ctx.createLinearGradient(0, 0, 2000, 1414);
    bgGrad.addColorStop(0, '#fffdf7');
    bgGrad.addColorStop(0.5, '#fef9ec');
    bgGrad.addColorStop(1, '#fdf4dc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 2000, 1414);

    // Outer & inner decorative gold borders
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 14;
    ctx.strokeRect(52, 52, 1896, 1310);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(74, 74, 1852, 1266);

    // Corner medallions
    const drawCorner = (x, y) => {
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.stroke();
    };
    drawCorner(74, 74);
    drawCorner(1926, 74);
    drawCorner(74, 1340);
    drawCorner(1926, 1340);

    ctx.fillStyle = '#92400e';
    ctx.font = '700 54px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 1000, 230);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 24px Montserrat, sans-serif';
    ctx.fillText('THIS IS PROUDLY PRESENTED TO', 1000, 325);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(540, 620);
    ctx.lineTo(1460, 620);
    ctx.stroke();
  } else {
    // Modern Blue Geometric Theme
    const bgGrad = ctx.createLinearGradient(0, 0, 2000, 1414);
    bgGrad.addColorStop(0, '#ffffff');
    bgGrad.addColorStop(1, '#f1f5f9');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 2000, 1414);

    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(380, 0);
    ctx.lineTo(0, 380);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(2000, 1414);
    ctx.lineTo(1620, 1414);
    ctx.lineTo(2000, 1034);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.strokeRect(64, 64, 1872, 1286);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 52px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF COMPLETION', 1000, 230);

    ctx.fillStyle = '#475569';
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillText('AWARDED TO', 1000, 325);
  }

  return canvas.toDataURL('image/png');
};
