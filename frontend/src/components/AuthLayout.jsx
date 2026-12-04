import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TrendingUp, ArrowLeft, Shield, Globe, Lock, Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useTranslation } from 'react-i18next'

// Auth Header — responds to theme 
export function AuthHeader() {
  const navigate = useNavigate()
  const { darkMode, setDarkMode } = useTheme()
  const { t } = useTranslation()

  return (
    <header
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: darkMode ? 'rgba(2,6,23,0.88)' : 'rgba(248,250,252,0.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${darkMode ? 'rgba(245,158,11,0.12)' : 'rgba(0,0,0,0.08)'}`,
        padding: '0 24px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        transition: 'background 0.3s, border-color 0.3s',
      }}
    >
      {/* Logo */}
         <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
               <img src="/android-chrome-192x192.png" alt="10xUprunDigitalBase" style={{ width: 38, height: 38, flexShrink: 0, objectFit: 'contain' }} />
                <span style={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 800, letterSpacing: '-0.02em', fontSize: '1.1rem', color: darkMode ? '#f1f5f9' : '#0f172a' }}>
                  Uprun<span className="gold-text">Digital</span><span style={{ color: darkMode ? "#ffffff" : "#0f172a" }}>Base</span> 
        </span>
      </Link>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Theme toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          title={t('toggle_theme')}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: darkMode ? 'rgba(15,23,42,0.65)' : 'rgba(255,255,255,0.8)',
            border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: darkMode ? '#94a3b8' : '#475569', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#f59e0b' }}
          onMouseLeave={e => { e.currentTarget.style.color = darkMode ? '#94a3b8' : '#475569' }}
        >
          {darkMode ? <Sun style={{ width: 15, height: 15 }} /> : <Moon style={{ width: 15, height: 15 }} />}
        </button>

            {/* Back to home */}
        <button
          onClick={() => navigate('/')}
          title={t('back_to_home')}
          aria-label={t('back_to_home')}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, rgba(245,158,11,0.18), rgba(217,119,6,0.08))',
            border: '1px solid rgba(245,158,11,0.35)',
            color: '#f59e0b', cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(245,158,11,0.12)',
            transition: 'all 0.25s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)'
            e.currentTarget.style.color = '#0f172a'
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(245,158,11,0.35)'
            e.currentTarget.firstChild.style.transform = 'translateX(-2px)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.18), rgba(217,119,6,0.08))'
            e.currentTarget.style.color = '#f59e0b'
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(245,158,11,0.12)'
            e.currentTarget.firstChild.style.transform = 'translateX(0)'
          }}
        >
          <ArrowLeft style={{ width: 16, height: 16, strokeWidth: 2.5, transition: 'transform 0.25s ease' }} />
        </button>
      </div>
    </header>
  )
}

//  Auth Footer — ALWAYS DARK (same as landing footer) ─
export function AuthFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  const regulations = [
    { icon: Shield, text: t('fca_regulated'),     sub: t('fca_authority')     },
    { icon: Globe,  text: t('sec_compliant'),     sub: t('sec_authority')     },
    { icon: Lock,   text: t('auth_gdpr_compliant'), sub: t('gdpr_regulation') },
    { icon: Shield, text: t('aml_kyc_certified'), sub: t('aml_policy_full')   },
  ]

  return (
    <footer style={{
      background: '#020617',
      borderTop: '1px solid rgba(245,158,11,0.1)',
      padding: '32px 24px 24px',
      marginTop: 'auto',
    }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Regulation badges */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 28 }}>
          {regulations.map(({ icon: Icon, text, sub }) => (
            <div key={text} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(245,158,11,0.05)',
              border: '1px solid rgba(245,158,11,0.12)',
              borderRadius: 12, padding: '10px 14px',
            }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(245,158,11,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon style={{ width: 15, height: 15, color: '#f59e0b' }} />
              </div>
              <div>
                <div style={{ color: '#f1f5f9', fontSize: '0.78rem', fontWeight: 600 }}>{text}</div>
                <div style={{ color: '#475569', fontSize: '0.68rem', marginTop: 1 }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Legal links */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 20px', marginBottom: 16 }}>
          {[['Privacy Policy', 'privacy_policy'], ['Terms of Service', 'terms_of_service'], ['Cookie Policy', 'cookie_policy'], ['AML Policy', 'aml_policy'], ['Risk Disclosure', 'risk_disclosure'], ['Regulatory Info', 'regulatory_info']].map(([link, labelKey]) => (
            <Link
              key={link}
              to={`/${link.toLowerCase().replace(/\s+/g, '-')}`}
              style={{ color: '#475569', fontSize: '0.75rem', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#f59e0b' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#475569' }}
            >
              {t(labelKey)}
            </Link>
          ))}
        </div>

        {/* Risk warning */}
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '10px 16px', marginBottom: 20 }}>
          <p style={{ color: '#94a3b8', fontSize: '0.72rem', lineHeight: 1.7, textAlign: 'center' }}>
            <span style={{ color: '#f59e0b', fontWeight: 600 }}>{t('risk_warning_label')} </span>
            {t('auth_risk_warning')}
          </p>
        </div>

        {/* Bottom bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <p style={{ color: '#64748b', fontSize: '0.75rem' }}>© {year} 10xUprunDigitalBase Ltd. {t('all_rights_reserved')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
            {[t('badge_fca_no'), t('badge_sec_registered'), t('badge_ssl'), t('badge_segregated')].map(badge => (
              <span key={badge} style={{ color: '#64748b', fontSize: '0.72rem' }}>{badge}</span>
            ))}
          </div>
        </div>

      </div>
    </footer>
  )
}