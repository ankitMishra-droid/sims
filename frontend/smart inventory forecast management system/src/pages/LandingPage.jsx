import { Navigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ArrowRight, Boxes, ClipboardCheck, TrendingUp, ShieldCheck } from 'lucide-react'
import faviconImg from '../assets/images/favicon.png'

export default function LandingPage() {
  const { isAuthenticated, workspacesLoaded, currentWorkspace } = useSelector((state) => state.auth)

  if (isAuthenticated) {
    if (!workspacesLoaded) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--erp-text-muted)',
            backgroundColor: 'var(--erp-bg)',
          }}
        >
          Loading workspace session...
        </div>
      )
    }
    if (!currentWorkspace?.business?.id) {
      return <Navigate to="/workspaces" replace />
    }
    if (!currentWorkspace.business.onboarding_completed) {
      return <Navigate to="/onboarding" replace />
    }
    if (currentWorkspace.business.business_type === 'supplier') {
      return <Navigate to="/supplier-portal" replace />
    }
    return <Navigate to="/dashboard" replace />
  }

  const pillars = [
    {
      icon: ClipboardCheck,
      title: 'Procurement to Goods Receipt',
      desc: 'Track purchase orders from draft and supplier dispatch through partial and full goods receipts.',
    },
    {
      icon: Boxes,
      title: 'Traceable Stock Ledger',
      desc: 'Every sale, receipt, opening balance, and stock adjustment writes an auditable inventory movement.',
    },
    {
      icon: TrendingUp,
      title: 'Explainable Replenishment',
      desc: 'Combine on-hand stock, incoming purchase orders, lead times, and historical demand signals.',
    },
  ]

  return (
    <div className="landing-shell">
      <header className="landing-topbar">
        <div className="landing-brand">
          <img src={faviconImg} alt="StockSangati" style={{ width: '32px', height: '32px', borderRadius: '7px', flexShrink: 0 }} />
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--text-lg)', color: 'var(--erp-text-main)', letterSpacing: 'var(--tracking-tight)' }}>
            StockSangati
          </span>
        </div>
        <div className="landing-nav-actions">
          <Link to="/login" className="btn btn-secondary">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary">
            Create Account
          </Link>
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              width: 'fit-content',
              padding: '0.25rem 0.65rem',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--erp-brand-subtle)',
              color: 'var(--erp-brand)',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            <ShieldCheck size={14} />
            <span>Smart Inventory Management System</span>
          </div>

          <h1 className="landing-title">
            Connected inventory, procurement, and sales operations.
          </h1>

          <p style={{ fontSize: '1rem', color: 'var(--erp-text-muted)', lineHeight: 1.6 }}>
            Manage suppliers, purchase orders, partial goods receipts, stock movements, and sales
            from one workspace designed for retailers and wholesalers.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <Link to="/login" className="btn btn-primary">
              <span>Sign In to Workspace</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="btn btn-secondary">
              Create New Account
            </Link>
          </div>
        </section>

        <section className="landing-pillars">
          {pillars.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="section-card">
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--erp-brand-subtle)',
                    color: 'var(--erp-brand)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Icon size={18} />
                </div>
                <h2 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>{item.title}</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--erp-text-muted)', lineHeight: 1.5 }}>
                  {item.desc}
                </p>
              </div>
            )
          })}
        </section>
      </main>
    </div>
  )
}
