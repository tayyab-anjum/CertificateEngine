import React from 'react';
import { ArrowLeft, Upload, FileSpreadsheet, Sparkles, Lightbulb, ArrowRight, Shield, Columns, MousePointer, Download } from 'lucide-react';

export const HowToUse = ({ onBack }) => {
  const steps = [
    {
      num: '1',
      title: '1. Import Data & Choose Fields',
      icon: FileSpreadsheet,
      color: '#2ABFA4',
      description: 'Upload an Excel (.xlsx, .xls) or CSV file with your recipient list, or load our 100-row sample dataset. Toggle which columns appear on your certificate.',
      tip: 'Each selected column becomes a movable text field—you can also add static text in Step 2.'
    },
    {
      num: '2',
      title: '2. Upload or Pick a Certificate Template',
      icon: Upload,
      color: '#F5C563',
      description: 'Upload a PNG, JPG, WebP, or PDF template exported from Canva, Figma, or PowerPoint, or start immediately with a built-in preset.',
      tip: 'Use landscape 2000×1414px (or PDF) templates for crisp print quality.'
    },
    {
      num: '3',
      title: '3. Drag & Style Fields on the Canvas',
      icon: MousePointer,
      color: '#2ABFA4',
      description: 'Click or drag any field directly on the live certificate preview. It snaps cleanly at 50% center, and you can adjust alignment, fonts, colors, and auto-fit max width.',
      tip: 'Use Arrow keys (Shift + Arrow for larger steps) for pixel-accurate alignment.'
    },
    {
      num: '4',
      title: '4. Batch Export All Certificates',
      icon: Download,
      color: '#F5C563',
      description: 'Choose ZIP of individual PNGs (named by any spreadsheet column) or a single print-normalized multi-page PDF, then click Start Bulk Generation.',
      tip: 'Use "Test 1 PNG" inside the editor first to double-check font sizing before exporting hundreds.'
    }
  ];

  const tips = [
    { icon: MousePointer, text: 'Drag fields right on the preview image—horizontal center snaps at 50%' },
    { icon: Columns, text: 'Set Auto-Fit Max Width (%) so long recipient names automatically scale down instead of clipping' },
    { icon: ArrowRight, text: 'Re-uploading a corrected spreadsheet keeps all your field positions and font styles intact' },
    { icon: Shield, text: '100% private—spreadsheet parsing and PDF/PNG rendering run locally in your browser' }
  ];

  return (
    <div className="animate-fade" style={{ minHeight: '100vh', padding: '30px 16px 60px', maxWidth: '900px', margin: '0 auto' }}>
      <button
        type="button"
        onClick={onBack}
        className="glass-btn"
        style={{ marginBottom: '28px', color: '#5eead4', borderColor: 'rgba(42, 191, 164, 0.35)' }}
      >
        <ArrowLeft size={18} aria-hidden="true" /> Back to Workspace
      </button>

      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{
          display: 'inline-flex', padding: '14px', borderRadius: '16px', marginBottom: '16px',
          background: 'rgba(42, 191, 164, 0.1)', border: '1px solid rgba(42, 191, 164, 0.25)'
        }}>
          <Lightbulb size={32} color="#2ABFA4" aria-hidden="true" />
        </div>
        <h1 style={{
          fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', fontWeight: 700, marginBottom: '12px',
          background: 'linear-gradient(135deg, #2ABFA4, #F5C563)', WebkitBackgroundClip: 'text',
          backgroundClip: 'text', color: 'transparent'
        }}>
          How to Use BatchCert
        </h1>
        <p style={{ fontSize: '1rem', color: '#cbd5e1', maxWidth: '560px', margin: '0 auto', lineHeight: 1.6 }}>
          Generate hundreds of personalized certificates in seconds. Follow these 4 steps.
        </p>
      </div>

      <section aria-label="Step-by-step instructions" style={{ marginBottom: '44px' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#f8fafc', marginBottom: '16px', textAlign: 'center' }}>
          4-Step Bulk Certificate Workflow
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {steps.map((step) => (
            <article key={step.num} className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px',
                background: `linear-gradient(to bottom, ${step.color}, transparent)`
              }} />
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                  background: `linear-gradient(135deg, ${step.color}22, ${step.color}11)`,
                  border: `1px solid ${step.color}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.15rem', fontWeight: 700, color: step.color
                }}>
                  {step.num}
                </div>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <step.icon size={20} color={step.color} aria-hidden="true" />
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 600, color: '#f8fafc' }}>{step.title}</h3>
                  </div>
                  <p style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '12px' }}>
                    {step.description}
                  </p>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px',
                    borderRadius: '8px', fontSize: '0.82rem',
                    background: 'rgba(245, 197, 99, 0.08)', border: '1px solid rgba(245, 197, 99, 0.2)',
                    color: '#F5C563'
                  }}>
                    <Lightbulb size={14} aria-hidden="true" /> {step.tip}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Best practices" style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#f8fafc', marginBottom: '16px', textAlign: 'center' }}>
          Pro Tips &amp; Best Practices
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
          {tips.map((tip, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px',
                borderRadius: '12px', background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <tip.icon size={16} color="#F5C563" style={{ flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
              <span style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.5 }}>{tip.text}</span>
            </div>
          ))}
        </div>
      </section>

      <div style={{ textAlign: 'center' }}>
        <button
          type="button"
          onClick={onBack}
          className="glass-btn btn-primary"
          style={{ padding: '14px 36px', fontSize: '1rem', borderRadius: '12px' }}
        >
          <Sparkles size={18} aria-hidden="true" /> Open Certificate Generator
        </button>
      </div>
    </div>
  );
};

export default HowToUse;
