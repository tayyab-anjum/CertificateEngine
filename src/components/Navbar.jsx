import React from 'react';
import { FileUp, Users, Download, HelpCircle, Check } from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab, recipientCount, hasTemplate, onOpenHowToUse, onGoHome }) => {
  return (
    <header className="glass-panel workspace-navbar">
      <div className="workspace-top-row">
        <button
          type="button"
          onClick={onGoHome}
          title="Return to BatchCert home (keeps your current data)"
          className="brand-link"
          style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0 }}
        >
          <img
            src="/logo.png"
            alt="BatchCert logo"
            width="40"
            height="40"
            style={{ width: '40px', height: '40px', borderRadius: '10px', objectFit: 'cover' }}
          />
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(to right, #2ABFA4, #F5C563)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              BatchCert
            </span>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0 }}>
              100% private in-browser generator
            </p>
          </div>
        </button>

        <button
          type="button"
          className="glass-btn"
          onClick={onOpenHowToUse}
          style={{ color: '#F5C563', borderColor: 'rgba(245, 197, 99, 0.35)' }}
        >
          <HelpCircle size={16} aria-hidden="true" /> Guide
        </button>
      </div>

      <nav aria-label="Workspace Steps" className="workspace-steps">
        <button
          type="button"
          className={`glass-btn workspace-step-btn ${activeTab === 'recipients' ? 'btn-primary' : ''}`}
          onClick={() => setActiveTab('recipients')}
          aria-current={activeTab === 'recipients' ? 'step' : undefined}
          style={{ border: activeTab === 'recipients' ? 'none' : 'transparent' }}
        >
          {recipientCount > 0 ? <Check size={15} aria-hidden="true" /> : <Users size={15} aria-hidden="true" />}
          <span>1. Data ({recipientCount})</span>
        </button>

        <button
          type="button"
          className={`glass-btn workspace-step-btn ${activeTab === 'editor' ? 'btn-primary' : ''}`}
          onClick={() => setActiveTab('editor')}
          aria-current={activeTab === 'editor' ? 'step' : undefined}
          style={{ border: activeTab === 'editor' ? 'none' : 'transparent' }}
        >
          {hasTemplate ? <Check size={15} aria-hidden="true" /> : <FileUp size={15} aria-hidden="true" />}
          <span>2. Design</span>
        </button>

        <button
          type="button"
          className={`glass-btn workspace-step-btn ${activeTab === 'export' ? 'btn-gold' : ''}`}
          onClick={() => setActiveTab('export')}
          aria-current={activeTab === 'export' ? 'step' : undefined}
          style={{ border: activeTab === 'export' ? 'none' : 'transparent' }}
        >
          <Download size={15} aria-hidden="true" />
          <span>3. Export ({recipientCount})</span>
        </button>
      </nav>
    </header>
  );
};
