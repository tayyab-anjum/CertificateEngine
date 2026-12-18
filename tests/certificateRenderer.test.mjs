import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCanvasFontString,
  computeNormalizedPdfSize,
  resolveFieldText,
  resolveFontSpec,
  sanitizeFilenamePart
} from '../src/utils/certificateRenderer.js';

test('resolveFontSpec picks correct fallback and valid weights for script vs sans-serif fonts', () => {
  const scriptSpec = resolveFontSpec({ fontFamily: 'Great Vibes', fontWeight: '700', fontStyle: 'italic' });
  assert.equal(scriptSpec.fallback, 'cursive');
  assert.equal(scriptSpec.fontWeight, '400');
  assert.equal(scriptSpec.fontStyle, 'normal');

  const sansSpec = resolveFontSpec({ fontFamily: 'Montserrat', fontWeight: '700', fontStyle: 'italic' });
  assert.equal(sansSpec.fallback, 'sans-serif');
  assert.equal(sansSpec.fontWeight, '700');
  assert.equal(sansSpec.fontStyle, 'italic');
  assert.match(buildCanvasFontString({ fontFamily: 'Inter', fontWeight: '600' }, 32), /32px "Inter", sans-serif/);
});

test('resolveFieldText handles dynamic columns, static fields, uppercase, and disabled fields', () => {
  const recipient = { 'Full Name': 'Ayesha Malik', Course: 'React' };
  assert.equal(resolveFieldText({ id: 'Full Name', enabled: true, isUppercase: true }, recipient), 'AYESHA MALIK');
  assert.equal(resolveFieldText({ id: 'Full Name', enabled: false }, recipient), '');
  assert.equal(resolveFieldText({ id: 's1', isStatic: true, enabled: true, customText: 'Honors' }, recipient), 'Honors');
});

test('sanitizeFilenamePart preserves Unicode names while stripping unsafe path characters', () => {
  assert.equal(sanitizeFilenamePart('María José / Track #1', 'fallback'), 'María_José_Track_1');
  assert.equal(sanitizeFilenamePart('عائشہ ملک', 'fallback'), 'عائشہ_ملک');
  assert.equal(sanitizeFilenamePart('///', 'Certificate_01'), 'Certificate_01');
});

test('computeNormalizedPdfSize normalizes large templates to print-friendly points and respects pixel mode', () => {
  const printSize = computeNormalizedPdfSize(2000, 1414, 'print');
  assert.equal(printSize.unit, 'pt');
  assert.equal(printSize.width, 841.89);
  assert.ok(printSize.height > 590 && printSize.height < 600);

  const pxSize = computeNormalizedPdfSize(2000, 1414, 'pixel');
  assert.deepEqual(pxSize, { width: 2000, height: 1414, unit: 'px' });
});
