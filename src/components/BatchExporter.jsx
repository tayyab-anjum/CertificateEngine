import React, { useState, useRef } from 'react';
import { FileText, Archive, CheckCircle2, Sparkles, Loader2, Play, AlertCircle, X } from 'lucide-react';
import {
  computeNormalizedPdfSize,
  ensureFontsLoaded,
  renderCertificateToCanvas,
  sanitizeFilenamePart
} from '../utils/certificateRenderer';

const canvasToBlob = (canvas, type = 'image/png', quality = 0.95) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas encoding returned empty output.'));
    }, type, quality);
  });

export const BatchExporter = ({
  templateDataUrl,
  fields,
  recipients,
  mappedColumns = [],
  onGoToImport,
  onGoToEditor
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentName, setCurrentName] = useState('');
  const [downloadCompleted, setDownloadCompleted] = useState(false);
  const [exportError, setExportError] = useState('');
  const [exportType, setExportType] = useState('zip'); // 'zip' | 'pdf'
  const [pdfSizeMode, setPdfSizeMode] = useState('print'); // 'print' | 'pixel'
  const [filenameColumn, setFilenameColumn] = useState('');
  const cancelRequestedRef = useRef(false);

  const activeNameCol = filenameColumn || mappedColumns[0] || '';

  const getRecipientDisplayName = (rec, index) => {
    if (!rec) return `Recipient_${index + 1}`;
    if (activeNameCol && rec[activeNameCol]) return String(rec[activeNameCol]);
    if (rec.name) return String(rec.name);
    const firstVal = Object.entries(rec)
      .filter(([k]) => k !== 'id')
      .map(([, v]) => String(v ?? '').trim())
      .find(Boolean);
    return firstVal || `Recipient_${index + 1}`;
  };

  const canExport = Boolean(templateDataUrl) && recipients.length > 0;

  const handleStartBatchExport = async () => {
    if (!canExport) return;

    cancelRequestedRef.current = false;
    setIsProcessing(true);
    setProgress(0);
    setDownloadCompleted(false);
    setExportError('');

    try {
      await ensureFontsLoaded(fields);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = templateDataUrl;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Failed to load certificate template image.'));
      });

      const sharedCanvas = document.createElement('canvas');
      const total = recipients.length;

      if (exportType === 'zip') {
        const [{ default: JSZip }, { saveAs }] = await Promise.all([
          import('jszip'),
          import('file-saver')
        ]);
        const zip = new JSZip();
        const folder = zip.folder('Certificates_Batch');

        for (let i = 0; i < total; i++) {
          if (cancelRequestedRef.current) throw new Error('Batch generation cancelled.');
          const recipient = recipients[i];
          const nameStr = getRecipientDisplayName(recipient, i);
          setCurrentName(nameStr);

          await renderCertificateToCanvas(img, recipient, fields, sharedCanvas);
          const pngBlob = await canvasToBlob(sharedCanvas, 'image/png');
          const safeName = sanitizeFilenamePart(nameStr, `Certificate_${i + 1}`);
          const safeFilename = `${String(i + 1).padStart(3, '0')}_${safeName}.png`;
          folder.file(safeFilename, pngBlob);

          setProgress(Math.round(((i + 1) / total) * 100));
          await new Promise((r) => setTimeout(r, 0));
        }

        setCurrentName('Compressing ZIP archive...');
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, `Certificates_${total}_Copies.zip`);
      } else {
        const { jsPDF } = await import('jspdf');
        const templateWidth = img.naturalWidth || 2000;
        const templateHeight = img.naturalHeight || 1414;
        const orientation = templateWidth > templateHeight ? 'l' : 'p';
        const pdfSize = computeNormalizedPdfSize(templateWidth, templateHeight, pdfSizeMode);

        const pdf = new jsPDF({
          orientation,
          unit: pdfSize.unit,
          format: [pdfSize.width, pdfSize.height],
          compress: true
        });

        for (let i = 0; i < total; i++) {
          if (cancelRequestedRef.current) throw new Error('Batch generation cancelled.');
          const recipient = recipients[i];
          const nameStr = getRecipientDisplayName(recipient, i);
          setCurrentName(nameStr);

          if (i > 0) {
            pdf.addPage([pdfSize.width, pdfSize.height], orientation);
          }

          await renderCertificateToCanvas(img, recipient, fields, sharedCanvas);
          const imgData = sharedCanvas.toDataURL('image/jpeg', 0.92);
          pdf.addImage(imgData, 'JPEG', 0, 0, pdfSize.width, pdfSize.height, undefined, 'FAST');

          setProgress(Math.round(((i + 1) / total) * 100));
          await new Promise((r) => setTimeout(r, 0));
        }

        setCurrentName('Saving PDF document...');
        pdf.save(`Certificates_${total}_Pages_Batch.pdf`);
      }

      setDownloadCompleted(true);
    } catch (err) {
      setExportError(err.message || 'An error occurred during batch generation.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '32px 24px', maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>

      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(245, 197, 99, 0.15)', borderRadius: '50%', marginBottom: '12px', border: '1px solid rgba(245, 197, 99, 0.3)' }}>
          <Sparkles size={32} color="#F5C563" aria-hidden="true" />
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          Batch Exporter: {recipients.length} Certificate{recipients.length === 1 ? '' : 's'}
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: '6px' }}>
          Generate and download all copies directly in your browser.
        </p>
      </div>

      {/* Missing Prerequisites Checklist */}
      {!canExport && (
        <div role="alert" style={{ background: 'rgba(245, 197, 99, 0.1)', border: '1px solid rgba(245, 197, 99, 0.35)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontWeight: 600, color: '#F5C563', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} aria-hidden="true" /> Complete these steps before exporting:
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {recipients.length === 0 && onGoToImport && (
              <button type="button" className="glass-btn btn-primary" onClick={onGoToImport}>
                1. Import Excel / CSV Data
              </button>
            )}
            {!templateDataUrl && onGoToEditor && (
              <button type="button" className="glass-btn btn-primary" onClick={onGoToEditor}>
                2. Upload or Choose a Template
              </button>
            )}
          </div>
        </div>
      )}

      {exportError && (
        <div role="alert" style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '12px', padding: '12px 16px', color: '#fca5a5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{exportError}</span>
          <button type="button" onClick={() => setExportError('')} aria-label="Dismiss error" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Export Format Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <button
          type="button"
          onClick={() => setExportType('zip')}
          aria-pressed={exportType === 'zip'}
          style={{
            padding: '20px', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', color: '#ffffff',
            background: exportType === 'zip' ? 'rgba(42, 191, 164, 0.2)' : 'rgba(15, 23, 42, 0.5)',
            border: exportType === 'zip' ? '2px solid #2ABFA4' : '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Archive size={20} color="#2ABFA4" aria-hidden="true" />
            <span style={{ fontWeight: 600, fontSize: '1rem' }}>ZIP of Individual PNGs</span>
          </div>
          <p style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
            Download {recipients.length} separate high-resolution PNG files in one ZIP archive.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setExportType('pdf')}
          aria-pressed={exportType === 'pdf'}
          style={{
            padding: '20px', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', color: '#ffffff',
            background: exportType === 'pdf' ? 'rgba(245, 197, 99, 0.2)' : 'rgba(15, 23, 42, 0.5)',
            border: exportType === 'pdf' ? '2px solid #F5C563' : '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <FileText size={20} color="#F5C563" aria-hidden="true" />
            <span style={{ fontWeight: 600, fontSize: '1rem' }}>Combined Multi-Page PDF</span>
          </div>
          <p style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
            Download a single print-ready PDF file with all {recipients.length} certificates.
          </p>
        </button>
      </div>

      {/* Export Options */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        {exportType === 'zip' && mappedColumns.length > 0 && (
          <div>
            <label htmlFor="filename-col-select" style={{ display: 'block', fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '6px' }}>
              Name PNG files using column
            </label>
            <select id="filename-col-select" value={activeNameCol} onChange={(e) => setFilenameColumn(e.target.value)}>
              {mappedColumns.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
        )}

        {exportType === 'pdf' && (
          <div>
            <label htmlFor="pdf-size-select" style={{ display: 'block', fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '6px' }}>
              PDF Page Sizing
            </label>
            <select id="pdf-size-select" value={pdfSizeMode} onChange={(e) => setPdfSizeMode(e.target.value)}>
              <option value="print">Print-Normalized (A4 proportions, 72pt)</option>
              <option value="pixel">Exact Template Pixels</option>
            </select>
          </div>
        )}
      </div>

      {/* Progress Panel */}
      {isProcessing && (
        <div aria-live="polite" style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(42, 191, 164, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '0.9rem', gap: '12px' }}>
            <span style={{ color: '#5eead4', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Loader2 className="animate-spin" size={16} aria-hidden="true" /> Processing: <strong>{currentName}</strong>
            </span>
            <span style={{ fontWeight: 700, color: '#F5C563' }}>{progress}%</span>
          </div>
          <div style={{ width: '100%', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(to right, #1A9E87, #2ABFA4, #F5C563)', transition: 'width 0.1s linear' }} />
          </div>
        </div>
      )}

      {downloadCompleted && (
        <div role="status" aria-live="polite" style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', padding: '16px', borderRadius: '12px', textAlign: 'center', color: '#34d399' }}>
          <CheckCircle2 size={24} style={{ marginBottom: '4px' }} aria-hidden="true" />
          <p style={{ fontWeight: 600 }}>All {recipients.length} certificates generated and downloaded successfully!</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="glass-btn btn-gold"
          onClick={handleStartBatchExport}
          disabled={isProcessing || !canExport}
          style={{
            flex: 1, padding: '16px', fontSize: '1.05rem', justifyContent: 'center',
            opacity: (!canExport && !isProcessing) ? 0.55 : 1,
            cursor: (!canExport && !isProcessing) ? 'not-allowed' : 'pointer'
          }}
        >
          {isProcessing ? (
            <> <Loader2 className="animate-spin" size={20} aria-hidden="true" /> Generating {recipients.length} Certificates... </>
          ) : (
            <> <Play size={20} aria-hidden="true" /> Start Bulk Generation &amp; Download ({recipients.length} Copies) </>
          )}
        </button>

        {isProcessing && (
          <button
            type="button"
            className="glass-btn"
            onClick={() => { cancelRequestedRef.current = true; }}
            style={{ color: '#fca5a5', borderColor: 'rgba(239,68,68,0.4)' }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};
