import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen,
  Check, ChevronDown, CircleHelp, Clock3, FileText, FolderOpen, LayoutDashboard,
  MessageSquare, MoreHorizontal, Plus, Search, Settings2, Sparkles, UploadCloud,
  Users, Zap, Eye, EyeOff, LockKeyhole, Mail, UserRound,
} from 'lucide-react'

const nav = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'AI assistant', icon: MessageSquare, badge: 'New' },
  { label: 'Knowledge base', icon: BookOpen },
  { label: 'Documents', icon: FolderOpen },
]
const management = [
  { label: 'Team members', icon: Users },
  { label: 'Usage & analytics', icon: Activity },
]
const documents = [
  { name: 'Employee_Handbook_2026.pdf', type: 'PDF', size: '2.4 MB', updated: '2 hours ago', status: 'Indexed', color: 'rose' },
  { name: 'Product_Documentation.pdf', type: 'PDF', size: '5.8 MB', updated: 'Yesterday', status: 'Indexed', color: 'blue' },
  { name: 'Refund_and_Return_Policy.docx', type: 'DOCX', size: '840 KB', updated: 'Yesterday', status: 'Processing', color: 'violet' },
]
const questions = [
  'What is our refund policy for annual plans?',
  'Summarize the employee leave policy',
  'How do I onboard a new team member?',
]

type AuthUser = { id: string; email: string; full_name: string; is_active: boolean }
type Workspace = { id: string; name: string; slug: string; role: string }

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('') || 'U'
}

function Dashboard({ user, workspace, onLogout }: { user: AuthUser; workspace: Workspace | null; onLogout: () => void }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><Sparkles size={19} /></span><span>intellidesk<span className="brand-ai">.ai</span></span></a>
        <button className="workspace-switch"><span className="workspace-avatar">A</span><span className="workspace-copy"><b>{workspace?.name || 'Loading workspace...'}</b><small>{workspace?.role || 'Workspace member'}</small></span><ChevronDown size={15} /></button>
        <div className="nav-label">WORKSPACE</div>
        <nav>{nav.map(({ label, icon: Icon, active, badge }) => <a key={label} className={active ? 'nav-item active' : 'nav-item'} href="#"><Icon size={18}/><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</a>)}</nav>
        <div className="nav-label management-label">MANAGE</div>
        <nav>{management.map(({ label, icon: Icon }) => <a key={label} className="nav-item" href="#"><Icon size={18}/><span>{label}</span></a>)}</nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore our quick guides to get the most out of IntelliDesk.</p><a href="#">View help center <ArrowRight size={13}/></a></div>
          <a className="nav-item" href="#"><Settings2 size={18}/><span>Settings</span></a>
          <div className="profile-row"><div className="profile-avatar">{getInitials(user.full_name)}</div><div className="profile-copy"><b>{user.full_name}</b><small>{user.email}</small></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <b>Overview</b></div>
          <div className="top-actions"><button className="search-button"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-button notification"><Bell size={18}/><i/></button><div className="top-avatar">{getInitials(user.full_name)}</div></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot"/> YOUR WORKSPACE AT A GLANCE</div><h1>Welcome, {user.full_name.split(' ')[0]} <span>✦</span></h1><p>Here's what's happening with your team's knowledge today.</p></div>
            <button className="primary-button"><Plus size={17}/> Add documents</button>
          </section>

          <section className="stats-grid">
            <article className="stat-card"><div className="stat-top"><span>Total documents</span><span className="stat-icon purple"><FileText size={18}/></span></div><div className="stat-number">128</div><div className="stat-foot"><span className="trend positive"><ArrowUpRight size={14}/> 12.8%</span><span>vs. last month</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>AI conversations</span><span className="stat-icon blue"><MessageSquare size={18}/></span></div><div className="stat-number">1,284</div><div className="stat-foot"><span className="trend positive"><ArrowUpRight size={14}/> 18.2%</span><span>vs. last month</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>Questions answered</span><span className="stat-icon green"><Check size={18}/></span></div><div className="stat-number">3,642</div><div className="stat-foot"><span className="trend positive"><ArrowUpRight size={14}/> 8.4%</span><span>vs. last month</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>Knowledge coverage</span><span className="stat-icon amber"><Zap size={18}/></span></div><div className="stat-number">94.6<span className="percent">%</span></div><div className="stat-foot"><span className="trend positive"><ArrowUpRight size={14}/> 2.4%</span><span>vs. last month</span></div></article>
          </section>

          <section className="content-grid">
            <article className="panel assistant-panel">
              <div className="panel-heading"><div><div className="panel-kicker"><Sparkles size={14}/> AI POWERED</div><h2>Ask your knowledge base</h2><p>Get instant answers from your team's documents.</p></div><span className="online-pill"><i/> AI ready</span></div>
              <div className="prompt-box"><textarea placeholder="Ask anything about your workspace..." rows={3}/><div className="prompt-bottom"><span><BookOpen size={14}/> Searching 128 documents</span><button aria-label="Send question"><ArrowUpRight size={17}/></button></div></div>
              <div className="suggestions-label">TRY ASKING</div>
              <div className="suggestion-list">{questions.map(q => <button key={q} className="suggestion">{q}<ArrowUpRight size={14}/></button>)}</div>
            </article>
            <article className="panel activity-panel">
              <div className="panel-title-row"><div><h2>Recent activity</h2><p>Latest updates across your workspace</p></div><button className="text-button">View all <ArrowRight size={14}/></button></div>
              <div className="activity-list">
                <div className="activity-item"><span className="activity-icon purple"><UploadCloud size={16}/></span><div><b>New document uploaded</b><p>Employee Handbook 2026</p><small>Alex Smith · 2 hours ago</small></div></div>
                <div className="activity-item"><span className="activity-icon blue"><MessageSquare size={16}/></span><div><b>AI conversation started</b><p>Refund policy clarification</p><small>Sarah Johnson · 4 hours ago</small></div></div>
                <div className="activity-item"><span className="activity-icon green"><Check size={16}/></span><div><b>Document indexed</b><p>Product Documentation</p><small>System · Yesterday</small></div></div>
              </div>
            </article>
          </section>

          <section className="panel documents-panel">
            <div className="panel-title-row"><div><h2>Recently added documents</h2><p>Keep track of your team's knowledge sources.</p></div><button className="text-button">All documents <ArrowRight size={14}/></button></div>
            <div className="table-wrap"><table><thead><tr><th>DOCUMENT</th><th>SIZE</th><th>LAST UPDATED</th><th>STATUS</th><th/></tr></thead><tbody>{documents.map(doc => <tr key={doc.name}><td><div className="file-cell"><span className={'file-icon '+doc.color}><FileText size={17}/></span><span><b>{doc.name}</b><small>{doc.type} document</small></span></div></td><td>{doc.size}</td><td><span className="updated-cell"><Clock3 size={14}/>{doc.updated}</span></td><td><span className={doc.status === 'Indexed' ? 'status indexed' : 'status processing'}><i/>{doc.status}</span></td><td><button className="more-button" aria-label="More options"><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table></div>
          </section>

          <section className="bottom-banner"><div className="banner-icon"><Sparkles size={20}/></div><div><b>Your knowledge base is getting smarter.</b><p>Add more documents to help your AI assistant give even better answers.</p></div><button className="banner-button">Upload documents <ArrowRight size={15}/></button></section>
          <footer>© 2026 IntelliDesk AI <span>Built for teams that know more, together.</span></footer>
        </div>
      </main>
    </div>
  )
}


type AuthResponse = { access_token: string; token_type: string; user: AuthUser }

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function App() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('intellidesk_token')
    if (!token) { setCheckingSession(false); return }
    const headers = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch(API_URL + '/api/v1/auth/me', { headers }),
      fetch(API_URL + '/api/v1/auth/workspace', { headers }),
    ]).then(async ([userResponse, workspaceResponse]) => {
      if (!userResponse.ok) throw new Error('Session expired')
      const currentUser = await userResponse.json() as AuthUser
      const currentWorkspace = workspaceResponse.ok ? await workspaceResponse.json() as Workspace : null
      setUser(currentUser)
      setWorkspace(currentWorkspace)
      localStorage.setItem('intellidesk_user', JSON.stringify(currentUser))
    }).catch(() => {
      localStorage.removeItem('intellidesk_token')
      localStorage.removeItem('intellidesk_user')
      setUser(null)
      setWorkspace(null)
    }).finally(() => setCheckingSession(false))
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register'
      const payload = mode === 'login'
        ? { email, password }
        : { email, full_name: fullName, password }
      const response = await fetch(API_URL + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json() as AuthResponse | { detail?: string }
      if (!response.ok) {
        throw new Error('detail' in data ? data.detail || 'Unable to authenticate' : 'Unable to authenticate')
      }
      const auth = data as AuthResponse
      localStorage.setItem('intellidesk_token', auth.access_token)
      localStorage.setItem('intellidesk_user', JSON.stringify(auth.user))
      setUser(auth.user)
      const workspaceResponse = await fetch(API_URL + '/api/v1/auth/workspace', { headers: { Authorization: `Bearer ${auth.access_token}` } })
      if (workspaceResponse.ok) setWorkspace(await workspaceResponse.json() as Workspace)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('intellidesk_token')
    localStorage.removeItem('intellidesk_user')
    setUser(null)
    setWorkspace(null)
    setPassword('')
  }

  if (checkingSession) return <main className="auth-page"><div className="auth-form-wrap">Checking your session...</div></main>

  if (user) {
    return <div className="authenticated-app">
      <div className="auth-session-bar">
        <span>Signed in as <b>{user.full_name}</b></span>
        <button onClick={handleLogout}>Sign out</button>
      </div>
      <Dashboard user={user} workspace={workspace} onLogout={handleLogout} />
    </div>
  }

  return <main className="auth-page">
    <section className="auth-brand-panel">
      <a className="auth-brand" href="#"><span className="brand-mark"><Sparkles size={19}/></span>intellidesk<span>.ai</span></a>
      <div className="auth-hero">
        <div className="auth-eyebrow"><span/> YOUR TEAM'S KNOWLEDGE, CONNECTED</div>
        <h1>Everything your team knows.<br/><em>One intelligent place.</em></h1>
        <p>Bring your company knowledge together and get reliable answers in seconds, powered by AI.</p>
        <div className="auth-quote"><Sparkles size={17}/><span>Less searching. More doing. Better answers for everyone.</span></div>
      </div>
      <div className="auth-brand-footer">© 2026 IntelliDesk AI <span>Knowledge that works for you.</span></div>
    </section>
    <section className="auth-form-panel">
      <div className="auth-form-wrap">
        <div className="auth-mobile-brand"><span className="brand-mark"><Sparkles size={18}/></span> intellidesk.ai</div>
        <div className="auth-heading">
          <div className="auth-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</div>
          <h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2>
          <p>{mode === 'login' ? 'Enter your details to access your knowledge hub.' : 'Start building a smarter knowledge workspace.'}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && <label>Full name<div className="auth-input"><UserRound size={17}/><input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" minLength={2} required/></div></label>}
          <label>Work email<div className="auth-input"><Mail size={17}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required/></div></label>
          <label>Password<div className="auth-input"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={mode === 'register' ? 8 : 1} required/><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'} {!loading && <ArrowRight size={17}/>}</button>
        </form>
        <div className="auth-switch">{mode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div>
        <div className="auth-secure"><LockKeyhole size={13}/> Your workspace is private and secure</div>
      </div>
    </section>
  </main>
}

export default App
