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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation */}
      <header style={{
        maxWidth: '1120px', width: '100%', margin: '0 auto', padding: '18px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px'
      }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: '#f8fafc' }}>
          <img src="/logo.png" alt="BatchCert logo" width="42" height="42" style={{ borderRadius: '10px', objectFit: 'cover' }} />
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>BatchCert</span>
        </a>

        <nav aria-label="Main Navigation" style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
          <a href="#how-it-works" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 500 }}>How It Works</a>
          <a href="#compare" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 500 }}>Compare</a>
          <a href="#faq" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 500 }}>FAQ</a>
          <a href="/how-to-use/" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 500 }}>Guide</a>
          <button type="button" className="glass-btn btn-primary" onClick={onGetStarted} style={{ borderRadius: '999px', padding: '9px 20px' }}>
            {hasActiveData ? 'Resume Workspace' : 'Open Generator'} <ArrowRight size={16} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <main style={{ maxWidth: '1040px', width: '100%', margin: '0 auto', padding: '24px 20px 60px', flex: 1 }}>
        {/* Hero */}
        <section style={{ textAlign: 'center', padding: '24px 0 44px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '6px 14px', borderRadius: '999px', marginBottom: '20px',
            background: 'rgba(42, 191, 164, 0.12)', border: '1px solid rgba(42, 191, 164, 0.3)',
            color: '#5eead4', fontSize: '0.85rem', fontWeight: 600
          }}>
            <Shield size={15} aria-hidden="true" /> 100% Client-Side • No Signup • No Watermark
          </div>

          <h1 style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', fontWeight: 800, letterSpacing: '-0.03em',
            lineHeight: 1.12, marginBottom: '18px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #5eead4 55%, #F5C563 100%)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'
          }}>
            Free Bulk Certificate Generator from Excel &amp; CSV
          </h1>

          <p style={{ fontSize: '1.12rem', color: '#cbd5e1', maxWidth: '680px', margin: '0 auto 28px', lineHeight: 1.68 }}>
            BatchCert turns any <strong>.xlsx</strong> or <strong>.csv</strong> spreadsheet into hundreds of personalized PDF or PNG certificates in seconds—entirely inside your browser with zero uploads and zero watermarks.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '36px' }}>
            <button
              type="button"
              className="glass-btn btn-primary"
              onClick={onGetStarted}
              style={{ padding: '14px 30px', fontSize: '1.05rem', borderRadius: '999px' }}
            >
              {hasActiveData ? 'Resume Your Batch' : 'Start Generating Free'} <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="glass-btn"
              onClick={onTrySample}
              style={{ padding: '14px 24px', fontSize: '1rem', borderRadius: '999px', color: '#F5C563', borderColor: 'rgba(245, 197, 99, 0.4)' }}
            >
              <Sparkles size={17} aria-hidden="true" /> Try Demo (100 Rows)
            </button>
            <button
              type="button"
              className="glass-btn"
              onClick={onNavigateHowToUse}
              style={{ padding: '14px 22px', fontSize: '1rem', borderRadius: '999px' }}
            >
              <BookOpen size={17} aria-hidden="true" /> How to Use
            </button>
          </div>

          {/* Visual Workflow Preview Card */}
          <div className="glass-panel" style={{ padding: '24px', textAlign: 'left', maxWidth: '880px', margin: '0 auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', alignItems: 'center' }}>
              <div style={{ background: 'rgba(11, 18, 32, 0.75)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5eead4', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Spreadsheet Input (.xlsx / .csv)
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '4px' }}>Name | Course | Date</div>
                  <div>Sophia Garcia | AI Bootcamp | Dec 2026</div>
                  <div>Liam Johnson | AI Bootcamp | Dec 2026</div>
                  <div>Amina Khan | AI Bootcamp | Dec 2026</div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, #fffdf7 0%, #fef3c7 100%)',
                border: '4px solid #b45309', borderRadius: '12px', padding: '20px', textAlign: 'center', color: '#0f172a'
              }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 700, color: '#92400e', letterSpacing: '0.1em', marginBottom: '6px' }}>
                  <Award size={14} aria-hidden="true" /> CERTIFICATE OF ACHIEVEMENT
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, fontFamily: 'Georgia, serif', color: '#0f172a', marginBottom: '4px' }}>
                  Sophia Garcia
                </div>
                <div style={{ fontSize: '0.82rem', color: '#334155' }}>AI Bootcamp • December 2026</div>
              </div>
            </div>
          </div>
        </section>

        {/* Direct Definition & Core Features */}
        <section id="features" style={{ marginBottom: '52px' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 700, textAlign: 'center', marginBottom: '12px' }}>
            What Is BatchCert?
          </h2>
          <p style={{ color: '#cbd5e1', textAlign: 'center', maxWidth: '760px', margin: '0 auto 28px', fontSize: '0.98rem' }}>
            BatchCert is a browser-based mail-merge certificate generator built for educators, HR departments, bootcamps, and event organizers. It connects Excel or CSV columns directly to custom typography on your certificate design without sending sensitive recipient lists to any external server.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            {[
              { icon: FileSpreadsheet, title: 'Excel & CSV Column Mapping', desc: 'Reads .xlsx, .xls, and .csv locally. Toggle columns, preview rows, and keep layouts across re-uploads.' },
              { icon: Upload, title: 'PDF, PNG & Built-In Templates', desc: 'Upload Canva/Figma/PowerPoint exports (including PDFs via local PDF.js) or use built-in layouts.' },
              { icon: Download, title: 'PNG ZIP & Multi-Page PDF', desc: 'Export high-resolution individual PNGs named after recipients or one print-normalized PDF.' },
              { icon: Shield, title: 'Zero Server Uploads', desc: '100% HTML5 Canvas processing keeps student, employee, and attendee data strictly on your device.' }
            ].map((item, i) => (
              <article key={i} className="glass-panel" style={{ padding: '20px' }}>
                <item.icon size={24} color="#2ABFA4" style={{ marginBottom: '10px' }} aria-hidden="true" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px', color: '#f8fafc' }}>{item.title}</h3>
                <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" style={{ marginBottom: '52px' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 700, textAlign: 'center', marginBottom: '24px' }}>
            How to Generate Certificates in Bulk in 4 Steps
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
            {[
              { step: '1', title: 'Import Excel or CSV', desc: 'Upload your recipient list and choose which columns appear on each certificate.' },
              { step: '2', title: 'Load Your Template', desc: 'Drop in a PNG, JPG, or PDF certificate background or choose a built-in preset.' },
              { step: '3', title: 'Drag & Style Text', desc: 'Drag fields on the live canvas, snap to center, pick Google Fonts, and auto-fit long names.' },
              { step: '4', title: 'Batch Export', desc: 'Download all copies at once as a PNG ZIP archive or combined print-ready PDF.' }
            ].map((s) => (
              <div key={s.step} className="glass-panel" style={{ padding: '20px' }}>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '9px', marginBottom: '12px',
                  background: 'linear-gradient(135deg, #1A9E87, #2ABFA4)', color: '#041311',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800
                }}>{s.step}</div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', color: '#f8fafc' }}>{s.title}</h3>
                <p style={{ fontSize: '0.86rem', color: '#cbd5e1' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison Table (GEO / AI Overview Friendly) */}
        <section id="compare" style={{ marginBottom: '52px' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 700, textAlign: 'center', marginBottom: '18px' }}>
            BatchCert vs. Manual Mail Merge &amp; Paid Tools
          </h2>
          <div className="glass-panel" style={{ padding: '8px', overflowX: 'auto' }}>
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

        {/* Use-Case Workflows */}
        <section style={{ marginBottom: '52px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, textAlign: 'center', marginBottom: '18px' }}>
            Dedicated Guides by Workflow
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            <a href="/excel-to-certificate/" className="glass-panel" style={{ padding: '18px', textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#5eead4', marginBottom: '6px' }}>Excel to Certificate (.xlsx) →</h3>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1' }}>Convert native Excel workbooks into certificates without broken date serials.</p>
            </a>
            <a href="/csv-certificate-generator/" className="glass-panel" style={{ padding: '18px', textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#5eead4', marginBottom: '6px' }}>CSV Certificate Generator →</h3>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1' }}>Turn Google Forms, Google Sheets, and Airtable CSV exports into certificates.</p>
            </a>
            <a href="/event-certificate-generator/" className="glass-panel" style={{ padding: '18px', textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#5eead4', marginBottom: '6px' }}>Event &amp; Workshop Certificates →</h3>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1' }}>Create hackathon, webinar, and conference attendance certificates in bulk.</p>
            </a>
          </div>
        </section>

        {/* Native Details/Summary FAQ Section */}
        <section id="faq" className="glass-panel" style={{ padding: '28px 24px', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 700, textAlign: 'center', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <HelpCircle size={22} color="#2ABFA4" aria-hidden="true" /> Frequently Asked Questions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {FAQS.map((faq, i) => (
              <details key={i} className="faq-item">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* Footer with Use-Case + Policy Pages */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.08)', padding: '28px 20px',
        textAlign: 'center', fontSize: '0.86rem', color: '#94a3b8'
      }}>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '12px' }}>
          <a href="/excel-to-certificate/" style={{ color: '#5eead4', textDecoration: 'none' }}>Excel to Certificate</a>
          <a href="/csv-certificate-generator/" style={{ color: '#5eead4', textDecoration: 'none' }}>CSV Certificate Generator</a>
          <a href="/event-certificate-generator/" style={{ color: '#5eead4', textDecoration: 'none' }}>Event Certificates</a>
          <a href="/how-to-use/" style={{ color: '#5eead4', textDecoration: 'none' }}>How to Use</a>
        </div>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '12px' }}>
          <a href="/about/" style={{ color: '#cbd5e1', textDecoration: 'none' }}>About</a>
          <a href="/privacy/" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Privacy Policy</a>
          <a href="/terms/" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Terms of Service</a>
          <a href="/contact/" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Contact</a>
        </div>
        <p>&copy; 2026 BatchCert — Free Bulk Certificate Generator. All processing runs locally in your browser.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
