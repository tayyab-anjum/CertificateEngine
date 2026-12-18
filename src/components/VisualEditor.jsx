import React, { useRef, useEffect, useState } from 'react';
import {
  Upload, Type, Eye, ChevronLeft, ChevronRight, FileUp, Columns,
  AlignLeft, AlignCenter, AlignRight, Plus, Trash2, Download, ArrowRight, RotateCcw, Sparkles
} from 'lucide-react';
import { DEFAULT_TEMPLATE_PRESETS, generateDefaultTemplateCanvas } from '../utils/defaultTemplates';
import { FONT_OPTIONS, ensureFontsLoaded, renderCertificateToCanvas } from '../utils/certificateRenderer';

const FALLBACK_RECIPIENT = { name: 'Sample Recipient', course: 'Sample Course Title', date: 'December 18, 2026', certId: 'CERT-2026-0001' };

export const VisualEditor = ({
  templateDataUrl,
  setTemplateDataUrl,
  fields,
  setFields,
  recipients,
  selectedRecipientIdx,
  setSelectedRecipientIdx,
  onNextStep,
  onGoToImport
}) => {
  const canvasRef = useRef(null);
  const templateImgRef = useRef(null);
  const fileInputRef = useRef(null);
  const isDraggingFieldRef = useRef(false);

  const [selectedFieldId, setSelectedFieldId] = useState(() => fields[0]?.id ?? null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [activePreset, setActivePreset] = useState('custom');
  const [isDragOver, setIsDragOver] = useState(false);
  const [snapGuideX, setSnapGuideX] = useState(false);
  const [templateRevision, setTemplateRevision] = useState(0);

  const safeIdx = recipients.length > 0 ? Math.min(selectedRecipientIdx, recipients.length - 1) : 0;
  const currentRecipient = recipients[safeIdx] || FALLBACK_RECIPIENT;

  // Keep selectedFieldId synced with the actual imported columns/fields
  useEffect(() => {
    if (fields.length === 0) {
      if (selectedFieldId !== null) setSelectedFieldId(null);
      return;
    }
    if (!fields.some((f) => f.id === selectedFieldId)) {
      setSelectedFieldId(fields[0].id);
    }
  }, [fields, selectedFieldId]);

  // Decode uploaded/preset template image only when templateDataUrl changes
  useEffect(() => {
    if (!templateDataUrl) {
      templateImgRef.current = null;
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        templateImgRef.current = img;
        setTemplateRevision((r) => r + 1);
      }
    };
    img.src = templateDataUrl;
    return () => {
      cancelled = true;
    };
  }, [templateDataUrl]);

  // Re-render preview canvas from cached image whenever fields, recipient, or template revision changes
  useEffect(() => {
    const img = templateImgRef.current;
    const displayCanvas = canvasRef.current;
    if (!img || !displayCanvas) return;

    let cancelled = false;
    (async () => {
      await ensureFontsLoaded(fields);
      if (cancelled || !canvasRef.current) return;
      const recipientToRender = recipients[safeIdx] || FALLBACK_RECIPIENT;
      await renderCertificateToCanvas(img, recipientToRender, fields, canvasRef.current);
    })();

    return () => {
      cancelled = true;
    };
  }, [templateRevision, fields, safeIdx, recipients]);

  const processFile = async (file) => {
    if (!file) return;
    setUploadError('');
    setIsUploading(true);
    try {
      const { loadTemplateFromFile } = await import('../utils/pdfTemplateLoader');
      const { dataUrl } = await loadTemplateFromFile(file);
      setTemplateDataUrl(dataUrl);
      setActivePreset('custom');
    } catch (err) {
      setUploadError(err.message || 'Please upload a valid PDF, PNG, JPG, or WebP file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const handleSelectPreset = (presetId) => {
    setUploadError('');
    setActivePreset(presetId);
    const dataUrl = generateDefaultTemplateCanvas(presetId);
    setTemplateDataUrl(dataUrl);
  };

  const currentField = fields.find((f) => f.id === selectedFieldId) || fields[0] || null;

  const updateCurrentField = (key, value) => {
    if (!currentField) return;
    setFields((prev) => prev.map((f) => (f.id === currentField.id ? { ...f, [key]: value } : f)));
  };

  const updatePositionFromPointer = (clientX, clientY) => {
    if (!canvasRef.current || !currentField) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    let pctX = ((clientX - rect.left) / rect.width) * 100;
    const pctY = ((clientY - rect.top) / rect.height) * 100;

    // Gentle center snap within 0.6% of horizontal midpoint
    const snapped = Math.abs(pctX - 50) <= 0.6;
    if (snapped) pctX = 50;
    setSnapGuideX(snapped);

    const clampX = parseFloat(Math.max(0, Math.min(100, pctX)).toFixed(1));
    const clampY = parseFloat(Math.max(0, Math.min(100, pctY)).toFixed(1));

    setFields((prev) =>
      prev.map((f) => (f.id === currentField.id ? { ...f, x: clampX, y: clampY } : f))
    );
  };

  const handleCanvasPointerDown = (e) => {
    if (!currentField) return;
    isDraggingFieldRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePositionFromPointer(e.clientX, e.clientY);
  };

  const handleCanvasPointerMove = (e) => {
    if (!isDraggingFieldRef.current) return;
    updatePositionFromPointer(e.clientX, e.clientY);
  };

  const handleCanvasPointerUp = () => {
    isDraggingFieldRef.current = false;
    setSnapGuideX(false);
  };

  const handleCanvasKeyDown = (e) => {
    if (!currentField) return;
    const step = e.shiftKey ? 2 : 0.5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateCurrentField('x', parseFloat(Math.max(0, currentField.x - step).toFixed(1)));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateCurrentField('x', parseFloat(Math.min(100, currentField.x + step).toFixed(1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateCurrentField('y', parseFloat(Math.max(0, currentField.y - step).toFixed(1)));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateCurrentField('y', parseFloat(Math.min(100, currentField.y + step).toFixed(1)));
    }
  };

  const handleAddStaticField = () => {
    const id = `static_${Date.now()}`;
    const newField = {
      id,
      label: 'Custom Text',
      isStatic: true,
      customText: 'Awarded for Excellence',
      enabled: true,
      x: 50,
      y: 62,
      fontSize: 28,
      fontFamily: 'Montserrat',
      color: '#334155',
      align: 'center',
      fontWeight: '600',
      fontStyle: 'normal',
      isUppercase: false,
      shadow: false,
      maxWidthPct: 85
    };
    setFields((prev) => [...prev, newField]);
    setSelectedFieldId(id);
  };

  const handleRemoveStaticField = (id) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handleDownloadSamplePng = async () => {
    if (!templateImgRef.current) return;
    await ensureFontsLoaded(fields);
    const outCanvas = await renderCertificateToCanvas(templateImgRef.current, currentRecipient, fields);
    outCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sample_Certificate_${safeIdx + 1}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <input
        type="file"
        ref={fileInputRef}
        accept=".pdf,.png,.jpg,.jpeg,.webp,image/*,application/pdf"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      {uploadError && (
        <div role="alert" style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', fontSize: '0.88rem' }}>
          {uploadError}
        </div>
      )}

      {/* Upload Bar + Built-in Template Presets */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
        style={{
          background: isDragOver
            ? 'rgba(42, 191, 164, 0.25)'
            : 'linear-gradient(135deg, rgba(42, 191, 164, 0.14) 0%, rgba(26, 158, 135, 0.14) 100%)',
          border: isDragOver ? '2px dashed #2ABFA4' : '1px solid rgba(42, 191, 164, 0.3)',
          borderRadius: '12px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#1A9E87', padding: '10px', borderRadius: '10px' }}>
            <FileUp size={22} color="#ffffff" aria-hidden="true" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontWeight: 700, color: '#ffffff', fontSize: '1.05rem', margin: 0 }}>
                Certificate Template (PDF, PNG, JPG)
              </h1>
              <span className="badge badge-gold">Drag &amp; Drop</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '2px' }}>
              Upload your own template or pick a free built-in layout to start immediately
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {DEFAULT_TEMPLATE_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.id}
              className={`glass-btn ${activePreset === preset.id ? 'btn-primary' : ''}`}
              onClick={() => handleSelectPreset(preset.id)}
              style={{ fontSize: '0.82rem' }}
            >
              <Sparkles size={14} aria-hidden="true" /> {preset.label}
            </button>
          ))}
          <button
            type="button"
            className="glass-btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            style={{ fontWeight: 600 }}
          >
            <Upload size={16} aria-hidden="true" /> {isUploading ? 'Rendering...' : 'Upload Template'}
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="editor-grid">
        {/* LEFT COLUMN: Canvas Preview */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={18} color="#2ABFA4" aria-hidden="true" /> Live Certificate Preview
              </h2>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                {recipients.length > 0
                  ? `Previewing entry ${safeIdx + 1} of ${recipients.length}`
                  : 'Previewing sample recipient (import your Excel/CSV anytime)'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {templateDataUrl && (
                <button type="button" className="glass-btn" onClick={handleDownloadSamplePng} style={{ fontSize: '0.8rem' }}>
                  <Download size={14} aria-hidden="true" /> Test 1 PNG
                </button>
              )}
              <button type="button" className="glass-btn" onClick={() => fileInputRef.current?.click()} style={{ fontSize: '0.8rem' }}>
                <Upload size={14} aria-hidden="true" /> Change File
              </button>
            </div>
          </div>

          <div className="canvas-wrapper" style={{ position: 'relative' }}>
            {templateDataUrl ? (
              <>
                <canvas
                  ref={canvasRef}
                  tabIndex={0}
                  aria-label={`Certificate canvas. Click or drag to position ${currentField?.label || 'text'}, or use arrow keys to nudge.`}
                  className="canvas-element"
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  onKeyDown={handleCanvasKeyDown}
                  style={{ cursor: currentField ? 'crosshair' : 'default', touchAction: 'none' }}
                />
                {snapGuideX && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute', top: 0, bottom: 0, left: '50%',
                      width: '1px', background: '#2ABFA4', pointerEvents: 'none', boxShadow: '0 0 8px #2ABFA4'
                    }}
                  />
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8' }}>
                <Upload size={44} style={{ marginBottom: '12px', opacity: 0.6 }} aria-hidden="true" />
                <p style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '8px', color: '#e2e8f0' }}>No template loaded</p>
                <p style={{ fontSize: '0.86rem', marginBottom: '16px' }}>Upload a PDF/PNG/JPG file or start with a built-in design:</p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  {DEFAULT_TEMPLATE_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.id}
                      className="glass-btn btn-primary"
                      onClick={() => handleSelectPreset(preset.id)}
                    >
                      Use {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {templateDataUrl && currentField && (
            <p style={{ fontSize: '0.8rem', color: '#5eead4', textAlign: 'center', background: 'rgba(42, 191, 164, 0.08)', padding: '8px 12px', borderRadius: '8px' }}>
              Click or drag on the certificate to place <strong>&ldquo;{currentField.label}&rdquo;</strong> — snaps cleanly to 50% center, or use Arrow keys to nudge.
            </p>
          )}

          {/* Pagination Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="glass-btn"
                onClick={() => setSelectedRecipientIdx((prev) => Math.max(0, prev - 1))}
                disabled={safeIdx === 0 || recipients.length === 0}
              >
                <ChevronLeft size={16} aria-hidden="true" /> Prev
              </button>
              <span style={{ fontSize: '0.86rem', fontWeight: 500, color: '#e2e8f0' }}>
                {currentRecipient[currentField?.id] || currentRecipient.name || 'Recipient'} ({recipients.length > 0 ? `${safeIdx + 1} / ${recipients.length}` : 'Sample'})
              </span>
              <button
                type="button"
                className="glass-btn"
                onClick={() => setSelectedRecipientIdx((prev) => Math.min(recipients.length - 1, prev + 1))}
                disabled={safeIdx >= recipients.length - 1 || recipients.length === 0}
              >
                Next <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>

            {onNextStep && (
              <button type="button" className="glass-btn btn-gold" onClick={onNextStep} style={{ fontWeight: 600 }}>
                Next: Export Batch <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Field Position & Typography Controls */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#e2e8f0' }}>
              Text Fields ({fields.length})
            </h2>
            <button type="button" className="glass-btn" onClick={handleAddStaticField} style={{ fontSize: '0.78rem', padding: '6px 12px' }}>
              <Plus size={14} aria-hidden="true" /> Add Static Text
            </button>
          </div>

          {fields.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8' }}>
              <Columns size={34} style={{ marginBottom: '10px', opacity: 0.5 }} aria-hidden="true" />
              <p style={{ fontSize: '0.96rem', fontWeight: 600, color: '#e2e8f0', marginBottom: '6px' }}>No data fields yet</p>
              <p style={{ fontSize: '0.82rem', marginBottom: '14px' }}>Import your Excel/CSV columns first, or add static text above.</p>
              {onGoToImport && (
                <button type="button" className="glass-btn btn-primary" onClick={onGoToImport}>
                  Go to 1. Import Data
                </button>
              )}
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {fields.map((f, fIdx) => (
                  <div
                    key={f.id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
                      padding: '8px 12px', borderRadius: '8px',
                      background: currentField?.id === f.id ? 'rgba(42, 191, 164, 0.22)' : 'rgba(15, 23, 42, 0.55)',
                      border: currentField?.id === f.id ? '1px solid #2ABFA4' : '1px solid rgba(255,255,255,0.08)'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedFieldId(f.id)}
                      style={{
                        flex: 1, display: 'flex', alignItems: 'center', gap: '8px',
                        background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                        color: currentField?.id === f.id ? '#ffffff' : '#cbd5e1', fontSize: '0.88rem', fontWeight: 600, padding: '4px 0'
                      }}
                    >
                      <Type size={15} color={currentField?.id === f.id ? '#5CC8A8' : '#94a3b8'} aria-hidden="true" />
                      <span>{fIdx + 1}. {f.label}{f.isStatic ? ' (Static)' : ''}</span>
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {f.isStatic && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStaticField(f.id)}
                          aria-label={`Remove ${f.label}`}
                          style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                      <input
                        type="checkbox"
                        aria-label={`Show ${f.label} on certificate`}
                        checked={f.enabled}
                        onChange={(e) => {
                          setFields((prev) => prev.map((item) => (item.id === f.id ? { ...item, enabled: e.target.checked } : item)));
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {currentField && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(15, 23, 42, 0.45)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#5CC8A8' }}>
                      Style: {currentField.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => { updateCurrentField('x', 50); updateCurrentField('y', 50); }}
                      title="Center field on template"
                      style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.76rem' }}
                    >
                      <RotateCcw size={12} aria-hidden="true" /> Center (50%)
                    </button>
                  </div>

                  {currentField.isStatic && (
                    <div>
                      <label htmlFor="static-text-input" style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
                        Static Text Value
                      </label>
                      <input
                        id="static-text-input"
                        type="text"
                        value={currentField.customText || ''}
                        onChange={(e) => updateCurrentField('customText', e.target.value)}
                      />
                    </div>
                  )}

                  {/* X Position */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginBottom: '6px' }}>
                      <label htmlFor="pos-x-range" style={{ fontWeight: 600, color: '#e2e8f0' }}>Horizontal (X)</label>
                      <span style={{ background: 'rgba(42,191,164,0.15)', color: '#5eead4', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>{currentField.x}%</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button type="button" className="glass-btn" onClick={() => updateCurrentField('x', parseFloat(Math.max(0, currentField.x - 0.5).toFixed(1)))} style={{ padding: '6px 10px', fontSize: '0.78rem' }}>◄</button>
                      <input id="pos-x-range" type="range" min="0" max="100" step="0.1" value={currentField.x} onChange={(e) => updateCurrentField('x', parseFloat(e.target.value))} style={{ flex: 1, accentColor: '#2ABFA4' }} />
                      <button type="button" className="glass-btn" onClick={() => updateCurrentField('x', parseFloat(Math.min(100, currentField.x + 0.5).toFixed(1)))} style={{ padding: '6px 10px', fontSize: '0.78rem' }}>►</button>
                    </div>
                  </div>

                  {/* Y Position */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginBottom: '6px' }}>
                      <label htmlFor="pos-y-range" style={{ fontWeight: 600, color: '#e2e8f0' }}>Vertical (Y)</label>
                      <span style={{ background: 'rgba(245,197,99,0.15)', color: '#F5C563', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>{currentField.y}%</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button type="button" className="glass-btn" onClick={() => updateCurrentField('y', parseFloat(Math.max(0, currentField.y - 0.5).toFixed(1)))} style={{ padding: '6px 10px', fontSize: '0.78rem' }}>▲</button>
                      <input id="pos-y-range" type="range" min="0" max="100" step="0.1" value={currentField.y} onChange={(e) => updateCurrentField('y', parseFloat(e.target.value))} style={{ flex: 1, accentColor: '#F5C563' }} />
                      <button type="button" className="glass-btn" onClick={() => updateCurrentField('y', parseFloat(Math.min(100, currentField.y + 0.5).toFixed(1)))} style={{ padding: '6px 10px', fontSize: '0.78rem' }}>▼</button>
                    </div>
                  </div>

                  {/* Font Family */}
                  <div>
                    <label htmlFor="font-family-select" style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
                      Font Family
                    </label>
                    <select
                      id="font-family-select"
                      value={currentField.fontFamily}
                      onChange={(e) => updateCurrentField('fontFamily', e.target.value)}
                    >
                      {FONT_OPTIONS.map((font) => (
                        <option key={font.value} value={font.value}>{font.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Size & Color */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label htmlFor="font-size-input" style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
                        Font Size (px)
                      </label>
                      <input
                        id="font-size-input"
                        type="number"
                        min="10"
                        max="240"
                        value={currentField.fontSize}
                        onChange={(e) => updateCurrentField('fontSize', parseInt(e.target.value, 10) || 20)}
                      />
                    </div>
                    <div>
                      <label htmlFor="font-color-text" style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
                        Text Color
                      </label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="color"
                          aria-label="Pick text color"
                          value={/^#[0-9a-f]{6}$/i.test(currentField.color) ? currentField.color : '#0f172a'}
                          onChange={(e) => updateCurrentField('color', e.target.value)}
                          style={{ width: '38px', height: '38px', padding: 0, border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                        />
                        <input
                          id="font-color-text"
                          type="text"
                          value={currentField.color}
                          onChange={(e) => updateCurrentField('color', e.target.value)}
                          style={{ fontSize: '0.8rem' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Alignment & Style Toggles */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div role="group" aria-label="Text alignment" style={{ display: 'flex', gap: '4px' }}>
                      {[
                        { id: 'left', icon: AlignLeft, label: 'Align left' },
                        { id: 'center', icon: AlignCenter, label: 'Align center' },
                        { id: 'right', icon: AlignRight, label: 'Align right' }
                      ].map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          aria-label={item.label}
                          aria-pressed={(currentField.align || 'center') === item.id}
                          onClick={() => updateCurrentField('align', item.id)}
                          className={`glass-btn ${(currentField.align || 'center') === item.id ? 'btn-primary' : ''}`}
                          style={{ padding: '6px 10px' }}
                        >
                          <item.icon size={14} aria-hidden="true" />
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        aria-pressed={currentField.fontWeight === '700'}
                        onClick={() => updateCurrentField('fontWeight', currentField.fontWeight === '700' ? '400' : '700')}
                        className={`glass-btn ${currentField.fontWeight === '700' ? 'btn-primary' : ''}`}
                        style={{ padding: '6px 10px', fontWeight: 700, fontSize: '0.8rem' }}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        aria-pressed={currentField.fontStyle === 'italic'}
                        onClick={() => updateCurrentField('fontStyle', currentField.fontStyle === 'italic' ? 'normal' : 'italic')}
                        className={`glass-btn ${currentField.fontStyle === 'italic' ? 'btn-primary' : ''}`}
                        style={{ padding: '6px 10px', fontStyle: 'italic', fontSize: '0.8rem' }}
                      >
                        I
                      </button>
                      <button
                        type="button"
                        aria-pressed={Boolean(currentField.isUppercase)}
                        onClick={() => updateCurrentField('isUppercase', !currentField.isUppercase)}
                        className={`glass-btn ${currentField.isUppercase ? 'btn-primary' : ''}`}
                        style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                      >
                        AA
                      </button>
                      <button
                        type="button"
                        aria-pressed={Boolean(currentField.shadow)}
                        onClick={() => updateCurrentField('shadow', !currentField.shadow)}
                        className={`glass-btn ${currentField.shadow ? 'btn-primary' : ''}`}
                        style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                      >
                        Shadow
                      </button>
                    </div>
                  </div>

                  {/* Auto-fit Max Width */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '4px' }}>
                      <label htmlFor="max-width-range">Auto-Fit Max Width</label>
                      <span>{currentField.maxWidthPct || 85}%</span>
                    </div>
                    <input
                      id="max-width-range"
                      type="range"
                      min="30"
                      max="100"
                      step="5"
                      value={currentField.maxWidthPct || 85}
                      onChange={(e) => updateCurrentField('maxWidthPct', parseInt(e.target.value, 10))}
                      style={{ width: '100%', accentColor: '#2ABFA4' }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
