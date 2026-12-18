import React, { useState, useRef } from 'react';
import { Users, FileSpreadsheet, Plus, Trash2, Search, Columns, Check, X, Upload, Eye, Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import { generateSample100Recipients } from '../utils/sampleData';

export const RecipientManager = ({
  recipients,
  setRecipients,
  setSelectedRecipientIdx,
  onColumnsApplied,
  mappedColumns,
  onNextStep
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef(null);

  const [rawData, setRawData] = useState(null);
  const [allColumns, setAllColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState(new Set());
  const [showMapper, setShowMapper] = useState(false);
  const [fileName, setFileName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'error' | 'info', text: string }
  const [confirmClear, setConfirmClear] = useState(false);
  const [showAddRow, setShowAddRow] = useState(false);
  const [newRowDraft, setNewRowDraft] = useState({});

  const parseSpreadsheetFile = async (file) => {
    if (!file) return;
    setStatusMessage(null);
    setConfirmClear(false);
    setFileName(file.name);
    const fileExt = (file.name.split('.').pop() || '').toLowerCase();
    let jsonData = [];

    try {
      if (fileExt === 'xlsx' || fileExt === 'xls') {
        const XLSX = await import('xlsx');
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          setStatusMessage({ type: 'error', text: 'The workbook has no sheets.' });
          return;
        }
        const worksheet = workbook.Sheets[firstSheetName];
        // raw: false keeps formatted dates/numbers as strings instead of Excel serial numbers
        jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false, defval: '' });
      } else {
        const Papa = (await import('papaparse')).default;
        const text = await file.text();
        const results = Papa.parse(text, { header: true, skipEmptyLines: true });
        if (results.errors?.length && (!results.data || results.data.length === 0)) {
          setStatusMessage({ type: 'error', text: `CSV parse error: ${results.errors[0].message}` });
          return;
        }
        jsonData = results.data || [];
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: `Failed to parse spreadsheet: ${err.message || 'Invalid file format.'}` });
      return;
    }

    if (!jsonData || jsonData.length === 0) {
      setStatusMessage({ type: 'error', text: 'No rows found in the uploaded file.' });
      return;
    }

    // Collect column headers across all rows so columns blank in row 1 still appear
    const columnSet = new Set();
    jsonData.forEach((row) => {
      Object.keys(row || {}).forEach((key) => {
        if (key && !key.startsWith('__EMPTY')) {
          columnSet.add(key);
        }
      });
    });

    const columns = Array.from(columnSet);
    if (columns.length === 0) {
      setStatusMessage({ type: 'error', text: 'No named column headers found in row 1.' });
      return;
    }

    setRawData(jsonData);
    setAllColumns(columns);
    setSelectedColumns(new Set(columns));
    setShowMapper(true);
  };

  const handleSpreadsheetUpload = async (e) => {
    const file = e.target.files?.[0];
    await parseSpreadsheetFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await parseSpreadsheetFile(file);
  };

  const toggleColumn = (col) => {
    setSelectedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(col)) {
        if (next.size <= 1) return prev;
        next.delete(col);
      } else {
        next.add(col);
      }
      return next;
    });
  };

  const applyMapping = () => {
    if (!rawData || selectedColumns.size === 0) return;

    const cols = allColumns.filter((c) => selectedColumns.has(c));
    const parsed = rawData.map((row, index) => {
      const entry = { id: index + 1 };
      cols.forEach((col) => {
        entry[col] = String(row[col] ?? '').trim();
      });
      return entry;
    });

    setRecipients(parsed);
    setSelectedRecipientIdx(0);
    setShowMapper(false);
    setStatusMessage({ type: 'info', text: `Loaded ${parsed.length} recipients with ${cols.length} mapped field${cols.length === 1 ? '' : 's'}.` });
    if (onColumnsApplied) onColumnsApplied(cols);
  };

  const handleLoadSample = () => {
    const sample = generateSample100Recipients();
    const cols = ['name', 'course', 'date', 'certId'];
    setFileName('Sample_100_Recipients.xlsx');
    setRecipients(sample);
    setSelectedRecipientIdx(0);
    setShowMapper(false);
    setConfirmClear(false);
    setStatusMessage({ type: 'info', text: 'Loaded 100 sample recipients so you can test the editor and export right away.' });
    if (onColumnsApplied) onColumnsApplied(cols);
  };

  const handleDeleteSingle = (id) => {
    const next = recipients.filter((r) => r.id !== id);
    setRecipients(next);
    if (next.length === 0) {
      setSelectedRecipientIdx(0);
      if (onColumnsApplied) onColumnsApplied([]);
    } else {
      setSelectedRecipientIdx((idx) => Math.min(idx, next.length - 1));
    }
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setRecipients([]);
    setRawData(null);
    setShowMapper(false);
    setConfirmClear(false);
    setFileName('');
    setStatusMessage(null);
    if (onColumnsApplied) onColumnsApplied([]);
  };

  const handleSaveManualRow = (e) => {
    e.preventDefault();
    const cols = mappedColumns.length > 0 ? mappedColumns : ['name', 'course', 'date'];
    const maxId = recipients.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0);
    const entry = { id: maxId + 1 };
    let hasValue = false;
    cols.forEach((col) => {
      const val = String(newRowDraft[col] || '').trim();
      if (val) hasValue = true;
      entry[col] = val;
    });
    if (!hasValue) return;

    const next = [...recipients, entry];
    setRecipients(next);
    if (mappedColumns.length === 0 && onColumnsApplied) {
      onColumnsApplied(cols);
    }
    setNewRowDraft({});
    setShowAddRow(false);
  };

  const displayCols = mappedColumns || [];
  const filteredRecipients = recipients.filter((r) => {
    const term = searchTerm.toLowerCase();
    if (!term) return true;
    return displayCols.some((col) => String(r[col] || '').toLowerCase().includes(term));
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Status / Error Banner */}
      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
            padding: '12px 16px', borderRadius: '12px',
            background: statusMessage.type === 'error' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(42, 191, 164, 0.14)',
            border: statusMessage.type === 'error' ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(42, 191, 164, 0.4)',
            color: statusMessage.type === 'error' ? '#fca5a5' : '#99f6e4',
            fontSize: '0.88rem'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} aria-hidden="true" />
            {statusMessage.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss message"
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '4px' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Upload Section with Drag & Drop */}
      <div
        className="glass-panel"
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
        style={{
          padding: '24px',
          border: isDragOver ? '2px dashed #2ABFA4' : undefined,
          background: isDragOver ? 'rgba(42, 191, 164, 0.12)' : undefined
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: showMapper ? '20px' : 0 }}>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileSpreadsheet size={20} color="#2ABFA4" aria-hidden="true" /> Import Recipient Data
            </h1>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', marginTop: '4px' }}>
              {recipients.length > 0
                ? <><strong style={{ color: '#F5C563' }}>{recipients.length}</strong> recipients loaded{fileName ? ` from ${fileName}` : ''} with <strong style={{ color: '#2ABFA4' }}>{displayCols.length} fields</strong> per certificate</>
                : 'Drag & drop or upload an Excel (.xlsx, .xls) or CSV file, or load 100 sample rows to try it out.'
              }
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleSpreadsheetUpload} style={{ display: 'none' }} />
            <button type="button" className="glass-btn btn-primary" onClick={() => fileInputRef.current?.click()} style={{ fontWeight: 600 }}>
              <Upload size={16} aria-hidden="true" /> Upload Excel / CSV
            </button>
            <button type="button" className="glass-btn" onClick={handleLoadSample} style={{ color: '#F5C563', borderColor: 'rgba(245, 197, 99, 0.35)' }}>
              <Sparkles size={16} aria-hidden="true" /> Load Sample Data (100)
            </button>
            {recipients.length > 0 && (
              <button
                type="button"
                className="glass-btn"
                onClick={handleClearAll}
                style={{
                  color: '#fca5a5',
                  borderColor: confirmClear ? '#ef4444' : 'rgba(239,68,68,0.35)',
                  background: confirmClear ? 'rgba(239,68,68,0.2)' : undefined
                }}
              >
                <Trash2 size={16} aria-hidden="true" /> {confirmClear ? 'Confirm Clear All?' : 'Clear'}
              </button>
            )}
          </div>
        </div>

        {/* Column Mapper */}
        {showMapper && rawData && (
          <div style={{ background: 'rgba(42,191,164,0.06)', border: '1px solid rgba(42,191,164,0.25)', borderRadius: '12px', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Columns size={18} color="#2ABFA4" aria-hidden="true" />
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#f8fafc' }}>
                Select Columns for Certificate
              </h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '14px' }}>
              {rawData.length} rows, {allColumns.length} columns detected. Toggle which columns to include on certificates:
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {allColumns.map((col) => {
                const isSelected = selectedColumns.has(col);
                return (
                  <button
                    type="button"
                    key={col}
                    onClick={() => toggleColumn(col)}
                    aria-pressed={isSelected}
                    style={{
                      padding: '8px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 500,
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                      transition: 'all 0.2s',
                      background: isSelected ? 'rgba(42,191,164,0.18)' : 'rgba(239,68,68,0.1)',
                      border: isSelected ? '1px solid rgba(42,191,164,0.5)' : '1px solid rgba(239,68,68,0.3)',
                      color: isSelected ? '#5eead4' : '#fca5a5',
                      textDecoration: isSelected ? 'none' : 'line-through'
                    }}
                  >
                    {isSelected ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                    {col}
                  </button>
                );
              })}
            </div>

            <p style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '12px' }}>
              <strong style={{ color: '#2ABFA4' }}>{selectedColumns.size}</strong> column{selectedColumns.size !== 1 ? 's' : ''} selected — each becomes a positionable text field on your certificate
            </p>

            {selectedColumns.size > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Eye size={14} aria-hidden="true" /> Preview (first 3 entries):
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {rawData.slice(0, 3).map((row, i) => (
                    <div key={i} style={{
                      padding: '8px 14px', borderRadius: '8px', fontSize: '0.82rem',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex', gap: '16px', flexWrap: 'wrap'
                    }}>
                      {allColumns.filter((c) => selectedColumns.has(c)).map((col, j) => (
                        <span key={j} style={{ color: j === 0 ? '#5eead4' : '#F5C563' }}>
                          <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{col}: </span>
                          {String(row[col] || '—')}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className="glass-btn" onClick={() => setShowMapper(false)} style={{ fontSize: '0.85rem' }}>Cancel</button>
              <button
                type="button"
                className="glass-btn btn-primary"
                onClick={applyMapping}
                disabled={selectedColumns.size === 0}
                style={{ fontSize: '0.85rem', fontWeight: 600 }}
              >
                <Check size={16} aria-hidden="true" /> Apply &amp; Load {rawData.length} Recipients ({selectedColumns.size} fields)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} color="#2ABFA4" aria-hidden="true" /> Recipient List ({recipients.length})
          </h2>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="glass-btn" onClick={() => setShowAddRow((v) => !v)} style={{ fontSize: '0.84rem' }}>
              <Plus size={15} aria-hidden="true" /> Add Recipient
            </button>
            {recipients.length > 0 && onNextStep && (
              <button type="button" className="glass-btn btn-primary" onClick={onNextStep} style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Next: Template &amp; Design <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Manual Row Add */}
        {showAddRow && (
          <form onSubmit={handleSaveManualRow} style={{
            display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end',
            padding: '14px', borderRadius: '10px', marginBottom: '16px',
            background: 'rgba(42, 191, 164, 0.08)', border: '1px solid rgba(42, 191, 164, 0.25)'
          }}>
            {(mappedColumns.length > 0 ? mappedColumns : ['name', 'course', 'date']).map((col) => (
              <div key={col} style={{ flex: '1 1 160px' }}>
                <label htmlFor={`manual-${col}`} style={{ display: 'block', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '4px' }}>{col}</label>
                <input
                  id={`manual-${col}`}
                  type="text"
                  value={newRowDraft[col] || ''}
                  onChange={(e) => setNewRowDraft((prev) => ({ ...prev, [col]: e.target.value }))}
                  placeholder={`Enter ${col}`}
                />
              </div>
            ))}
            <button type="submit" className="glass-btn btn-primary">Save Row</button>
          </form>
        )}

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '16px', maxWidth: '400px' }}>
          <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input
            type="text"
            aria-label="Search recipients"
            placeholder="Search recipients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        {/* Dynamic Table */}
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>#</th>
                {displayCols.map((col) => (
                  <th key={col}>{col}</th>
                ))}
                <th style={{ textAlign: 'right', width: '80px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecipients.length > 0 ? (
                filteredRecipients.map((rec, idx) => (
                  <tr key={rec.id || idx}>
                    <td style={{ color: '#94a3b8' }}>{idx + 1}</td>
                    {displayCols.map((col, ci) => (
                      <td key={col} style={{ fontWeight: ci === 0 ? 600 : 400, color: ci === 0 ? '#f8fafc' : '#cbd5e1' }}>
                        {rec[col] || '—'}
                      </td>
                    ))}
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleDeleteSingle(rec.id)}
                        aria-label={`Remove row ${idx + 1}`}
                        style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', padding: '6px' }}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={displayCols.length + 2} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    {recipients.length === 0 ? 'No data loaded yet. Upload an Excel/CSV file or click "Load Sample Data (100)" above.' : 'No results match your search.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
