import React from 'react';
import {
  ArrowRight, BookOpen, Shield, Upload, FileSpreadsheet,
  Download, HelpCircle, Sparkles, CheckCircle2, Award
} from 'lucide-react';

const FAQS = [
  {
    q: 'How do I generate bulk certificates from an Excel file?',
    a: 'Upload your Excel (.xlsx or .xls) or CSV file in Step 1, select the columns you want printed (Name, Course, Date, Certificate ID), upload a PNG/JPG/PDF template or choose a built-in layout, drag fields into position, and click Start Bulk Generation.'
  },
  {
    q: 'Is BatchCert free to use with no watermarks?',
    a: 'Yes. BatchCert is 100% free with no account, no subscription, and no watermarks on exported PNGs or PDFs.'
  },
  {
    q: 'Is my spreadsheet data private and secure?',
    a: 'Yes. All spreadsheet parsing, font layout, and certificate rendering happen locally inside your browser using HTML5 Canvas, SheetJS, PDF.js, JSZip, and jsPDF. Your files never leave your device.'
  },
  {
    q: 'What file formats are supported for export?',
    a: 'You can download individual high-resolution PNG images named per recipient inside a ZIP archive, or export one combined multi-page print-ready PDF document.'
  },
  {
    q: 'Do I need to sign up or install software?',
    a: 'No signup or installation is required. BatchCert works directly in Chrome, Edge, Firefox, and Safari on desktop or mobile.'
  },
  {
    q: 'What certificate templates can I use?',
    a: 'Upload any custom PNG, JPG, WebP, or PDF template exported from Canva, Figma, PowerPoint, or Photoshop—or start immediately with our built-in Classic Ivory & Gold or Modern Blue Tech templates.'
  }
];

export const LandingPage = ({ onGetStarted, onTrySample, onNavigateHowToUse, hasActiveData }) => {
  return (
    <div className="landing-shell">
      {/* Top Header */}
      <header className="site-header">
        <a href="/" className="brand-link">
          <img src="/logo.png" alt="BatchCert logo" width="40" height="40" style={{ borderRadius: '10px', objectFit: 'cover' }} />
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>BatchCert</span>
        </a>

        <nav aria-label="Main Navigation" className="site-nav">
          <div className="nav-links-track">
            <a href="#how-it-works" className="nav-link">How It Works</a>
            <a href="#compare" className="nav-link">Compare</a>
            <a href="#faq" className="nav-link">FAQ</a>
            <a href="/how-to-use/" className="nav-link">Guide</a>
          </div>
          <button
            type="button"
            className="glass-btn btn-primary"
            onClick={onGetStarted}
            style={{ borderRadius: '999px', padding: '10px 20px', flexShrink: 0 }}
          >
            {hasActiveData ? 'Resume' : 'Open App'} <ArrowRight size={16} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <main className="landing-main">
        {/* Hero */}
        <section className="hero-section">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '7px 16px', borderRadius: '999px', marginBottom: '22px',
            background: 'rgba(42, 191, 164, 0.12)', border: '1px solid rgba(42, 191, 164, 0.3)',
            color: '#5eead4', fontSize: '0.86rem', fontWeight: 600
          }}>
            <Shield size={15} aria-hidden="true" /> 100% Client-Side • No Signup • No Watermark
          </div>

          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.45rem)', fontWeight: 800, letterSpacing: '-0.03em',
            lineHeight: 1.14, marginBottom: '20px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #5eead4 55%, #F5C563 100%)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'
          }}>
            Free Bulk Certificate Generator from Excel &amp; CSV
          </h1>

          <p style={{ fontSize: '1.08rem', color: '#cbd5e1', maxWidth: '660px', margin: '0 auto 32px', lineHeight: 1.72 }}>
            Turn any <strong>.xlsx</strong> or <strong>.csv</strong> spreadsheet into hundreds of personalized PDF or PNG certificates in seconds—entirely inside your browser with zero uploads.
          </p>

          <div className="cta-group">
            <button
              type="button"
              className="glass-btn btn-primary"
              onClick={onGetStarted}
              style={{ padding: '14px 30px', fontSize: '1.02rem', borderRadius: '999px' }}
            >
              {hasActiveData ? 'Resume Your Batch' : 'Start Generating Free'} <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="glass-btn"
              onClick={onTrySample}
              style={{ padding: '14px 24px', fontSize: '0.98rem', borderRadius: '999px', color: '#F5C563', borderColor: 'rgba(245, 197, 99, 0.4)' }}
            >
              <Sparkles size={17} aria-hidden="true" /> Try Demo (100 Rows)
            </button>
            <button
              type="button"
              className="glass-btn"
              onClick={onNavigateHowToUse}
              style={{ padding: '14px 22px', fontSize: '0.98rem', borderRadius: '999px' }}
            >
              <BookOpen size={17} aria-hidden="true" /> How to Use
            </button>
          </div>

          {/* Visual Workflow Preview Card */}
          <div className="glass-panel" style={{ padding: '26px', textAlign: 'left', maxWidth: '880px', margin: '0 auto' }}>
            <div className="card-grid-2" style={{ alignItems: 'center' }}>
              <div style={{ background: 'rgba(11, 18, 32, 0.78)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5eead4', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  1. Spreadsheet Input (.xlsx / .csv)
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px' }}>Name | Course | Date</div>
                  <div>Sophia Garcia | AI Bootcamp | Dec 2026</div>
                  <div>Liam Johnson | AI Bootcamp | Dec 2026</div>
                  <div>Amina Khan | AI Bootcamp | Dec 2026</div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, #fffdf7 0%, #fef3c7 100%)',
                border: '4px solid #b45309', borderRadius: '14px', padding: '24px 18px', textAlign: 'center', color: '#0f172a'
              }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', fontWeight: 700, color: '#92400e', letterSpacing: '0.1em', marginBottom: '8px' }}>
                  <Award size={14} aria-hidden="true" /> CERTIFICATE OF ACHIEVEMENT
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, fontFamily: 'Georgia, serif', color: '#0f172a', marginBottom: '6px' }}>
                  Sophia Garcia
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155' }}>AI Bootcamp • December 2026</div>
              </div>
            </div>
          </div>
        </section>

        {/* What Is BatchCert */}
        <section id="features" className="section-block">
          <h2 className="section-heading">What Is BatchCert?</h2>
          <p className="section-lead">
            BatchCert is a browser-based mail-merge certificate generator built for educators, HR teams, bootcamps, and event organizers. It turns spreadsheets into custom certificates without sending sensitive lists to any external server.
          </p>

          <div className="card-grid-2">
            {[
              { icon: FileSpreadsheet, title: 'Excel & CSV Column Mapping', desc: 'Reads .xlsx, .xls, and .csv locally. Toggle columns, preview rows, and keep layouts across re-uploads.' },
              { icon: Upload, title: 'PDF, PNG & Built-In Templates', desc: 'Upload Canva, Figma, or PowerPoint designs (including PDFs via local PDF.js) or use built-in layouts.' },
              { icon: Download, title: 'PNG ZIP & Multi-Page PDF', desc: 'Export high-resolution individual PNGs named after recipients or one print-normalized PDF.' },
              { icon: Shield, title: 'Zero Server Uploads', desc: '100% HTML5 Canvas processing keeps student, employee, and attendee data strictly on your device.' }
            ].map((item, i) => (
              <article key={i} className="glass-panel" style={{ padding: '24px' }}>
                <item.icon size={24} color="#2ABFA4" style={{ marginBottom: '12px' }} aria-hidden="true" />
                <h3 style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: '8px', color: '#f8fafc' }}>{item.title}</h3>
                <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="section-block">
          <h2 className="section-heading" style={{ marginBottom: '28px' }}>
            How to Generate Certificates in 4 Steps
          </h2>
          <div className="card-grid-4">
            {[
              { step: '1', title: 'Import Excel or CSV', desc: 'Upload your recipient list and choose which columns appear on each certificate.' },
              { step: '2', title: 'Load Your Template', desc: 'Drop in a PNG, JPG, or PDF certificate design or choose a built-in preset.' },
              { step: '3', title: 'Drag & Style Text', desc: 'Drag fields on the live canvas, snap to center, and auto-fit long names.' },
              { step: '4', title: 'Batch Export', desc: 'Download all copies at once as a PNG ZIP archive or combined print-ready PDF.' }
            ].map((s) => (
              <div key={s.step} className="glass-panel" style={{ padding: '22px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px', marginBottom: '14px',
                  background: 'linear-gradient(135deg, #1A9E87, #2ABFA4)', color: '#041311',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800
                }}>{s.step}</div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 600, marginBottom: '8px', color: '#f8fafc' }}>{s.title}</h3>
                <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison Table */}
        <section id="compare" className="section-block">
          <h2 className="section-heading" style={{ marginBottom: '24px' }}>
            BatchCert vs. Manual Mail Merge &amp; Paid Tools
          </h2>
          <div className="glass-panel table-scroll" style={{ padding: '8px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Capability</th>
                  <th>BatchCert</th>
                  <th>Word / PowerPoint Mail Merge</th>
                  <th>Paid Certificate SaaS</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Cost &amp; Watermark</td>
                  <td style={{ color: '#5eead4', fontWeight: 600 }}><CheckCircle2 size={14} style={{ verticalAlign: 'middle' }} aria-hidden="true" /> Free, zero watermark</td>
                  <td>Requires Office license</td>
                  <td>Free tier limited or watermarked</td>
                </tr>
                <tr>
                  <td>Data Privacy</td>
                  <td style={{ color: '#5eead4', fontWeight: 600 }}>100% browser-side (no uploads)</td>
                  <td>Local desktop</td>
                  <td>Uploads spreadsheets to cloud</td>
                </tr>
                <tr>
                  <td>Account Required</td>
                  <td style={{ color: '#5eead4', fontWeight: 600 }}>None — instant access</td>
                  <td>Microsoft account</td>
                  <td>Signup &amp; email verification</td>
                </tr>
                <tr>
                  <td>Export Formats</td>
                  <td>Named PNG ZIP + Multi-Page PDF</td>
                  <td>DOCX / manual PDF split</td>
                  <td>PDF / email links (often capped)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Dedicated Guides */}
        <section className="section-block">
          <h2 className="section-heading" style={{ marginBottom: '24px' }}>
            Dedicated Guides by Workflow
          </h2>
          <div className="card-grid-3">
            <a href="/excel-to-certificate/" className="glass-panel" style={{ padding: '22px', textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ fontSize: '1.04rem', fontWeight: 600, color: '#5eead4', marginBottom: '8px' }}>Excel to Certificate (.xlsx) &rarr;</h3>
              <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>Convert native Excel workbooks into certificates without broken date serials.</p>
            </a>
            <a href="/csv-certificate-generator/" className="glass-panel" style={{ padding: '22px', textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ fontSize: '1.04rem', fontWeight: 600, color: '#5eead4', marginBottom: '8px' }}>CSV Certificate Generator &rarr;</h3>
              <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>Turn Google Forms, Google Sheets, and Airtable CSV exports into certificates.</p>
            </a>
            <a href="/event-certificate-generator/" className="glass-panel" style={{ padding: '22px', textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ fontSize: '1.04rem', fontWeight: 600, color: '#5eead4', marginBottom: '8px' }}>Event &amp; Workshop Certificates &rarr;</h3>
              <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>Create hackathon, webinar, and conference attendance certificates in bulk.</p>
            </a>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="glass-panel" style={{ padding: '32px 26px' }}>
          <h2 className="section-heading" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <HelpCircle size={22} color="#2ABFA4" aria-hidden="true" /> Frequently Asked Questions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {FAQS.map((faq, i) => (
              <details key={i} className="faq-item">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-links-row">
          <a href="/excel-to-certificate/" style={{ color: '#5eead4' }}>Excel to Certificate</a>
          <a href="/csv-certificate-generator/" style={{ color: '#5eead4' }}>CSV Certificate Generator</a>
          <a href="/event-certificate-generator/" style={{ color: '#5eead4' }}>Event Certificates</a>
          <a href="/how-to-use/" style={{ color: '#5eead4' }}>How to Use</a>
        </div>
        <div className="footer-links-row">
          <a href="/about/" style={{ color: '#cbd5e1' }}>About</a>
          <a href="/privacy/" style={{ color: '#cbd5e1' }}>Privacy Policy</a>
          <a href="/terms/" style={{ color: '#cbd5e1' }}>Terms of Service</a>
          <a href="/contact/" style={{ color: '#cbd5e1' }}>Contact</a>
        </div>
        <p style={{ marginTop: '8px' }}>&copy; 2026 BatchCert — Free Bulk Certificate Generator. All processing runs locally in your browser.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
