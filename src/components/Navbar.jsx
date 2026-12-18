import React from 'react';
import { FileUp, Users, Download, HelpCircle, Sparkles, Check } from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab, recipientCount, hasTemplate, onOpenHowToUse, onGoHome }) => {
  return (
    <header className="glass-panel" style={{ borderRadius: '0 0 16px 16px', marginBottom: '24px', padding: '14px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>

        {/* Logo & Title — returns to landing page without losing workspace state */}
        <button
          type="button"
          onClick={onGoHome}
          title="Return to BatchCert home (keeps your current data)"
          style={{
            display: 'flex', alignItems: 'center', gap: '14px', textDecoration: 'none',
            color: 'inherit', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0
          }}
        >
          <img
            src="/logo.png"
            alt="BatchCert logo"
            style={{ width: '44px', height: '44px', borderRadius: '12px', objectFit: 'cover' }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: '700', letterSpacing: '-0.02em', background: 'linear-gradient(to right, #2ABFA4, #F5C563)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                BatchCert
              </span>
              <span className="badge badge-teal" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles size={12} aria-hidden="true" /> Batch Generator
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '2px 0 0 0' }}>
              100% private in-browser certificate generator
            </p>
          </div>
        </button>

        {/* Tab Buttons */}
        <nav aria-label="Workspace Steps" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', background: 'rgba(15, 23, 42, 0.6)', padding: '6px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <button
            type="button"
            className={`glass-btn ${activeTab === 'recipients' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('recipients')}
            aria-current={activeTab === 'recipients' ? 'step' : undefined}
            style={{ border: activeTab === 'recipients' ? 'none' : 'transparent' }}
          >
            {recipientCount > 0 ? <Check size={15} aria-hidden="true" /> : <Users size={16} aria-hidden="true" />}
            1. Import Data ({recipientCount})
          </button>

          <button
            type="button"
            className={`glass-btn ${activeTab === 'editor' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('editor')}
            aria-current={activeTab === 'editor' ? 'step' : undefined}
            style={{ border: activeTab === 'editor' ? 'none' : 'transparent' }}
          >
            {hasTemplate ? <Check size={15} aria-hidden="true" /> : <FileUp size={16} aria-hidden="true" />}
            2. Template &amp; Design
          </button>

          <button
            type="button"
            className={`glass-btn ${activeTab === 'export' ? 'btn-gold' : ''}`}
            onClick={() => setActiveTab('export')}
            aria-current={activeTab === 'export' ? 'step' : undefined}
            style={{ border: activeTab === 'export' ? 'none' : 'transparent' }}
          >
            <Download size={16} aria-hidden="true" />
            3. Generate {recipientCount} Copies
          </button>
        </nav>

        {/* How to Use button */}
        <button type="button" className="glass-btn" onClick={onOpenHowToUse} style={{ color: '#F5C563', borderColor: 'rgba(245, 197, 99, 0.3)' }}>
          <HelpCircle size={16} aria-hidden="true" /> How to Use
        </button>

      </div>
    </header>
  );
};
