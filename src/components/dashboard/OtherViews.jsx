import { useState } from 'react';
import { Network, Play, BarChart3, FileText, Settings, Key, Shield, HardDrive, Plus, Trash2, Download } from 'lucide-react';









export function SettingsView() {
  return (
    <div className="db-body">
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
          Optimizer System Settings
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Manage your QPU API access tokens, redundancy fallbacks, and security protocols.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="circuit-layout">
        
        {/* API Credentials */}
        <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={18} color="var(--color-cyan)" />
            API Keys & Integrations
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>IBM Quantum API Token</span>
              <input
                type="password"
                value="••••••••••••••••••••••••••••••••"
                disabled
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: 'var(--border-glass)',
                  padding: '10px',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Default QPU Channel</span>
              <input
                type="text"
                value="ibm-q/open/main/eagle-v3"
                disabled
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: 'var(--border-glass)',
                  padding: '10px',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>
          </div>
        </div>

        {/* Security & System Info */}
        <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color="#a855f7" />
            Redundancy & Security
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Enable Classical Hybrid Fallback</span>
              <input type="checkbox" defaultChecked style={{ accentColor: 'var(--color-cyan)', width: '16px', height: '16px' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Encrypt manifests on delivery (AES-256)</span>
              <input type="checkbox" defaultChecked style={{ accentColor: 'var(--color-cyan)', width: '16px', height: '16px' }} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
