import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen,
  Check, ChevronDown, CircleHelp, Clock3, FileText, FolderOpen, LayoutDashboard,
  MessageSquare, MoreHorizontal, Plus, Search, Settings2, Sparkles, UploadCloud,
  Users, Zap,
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

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><Sparkles size={19} /></span><span>intellidesk<span className="brand-ai">.ai</span></span></a>
        <button className="workspace-switch"><span className="workspace-avatar">A</span><span className="workspace-copy"><b>Acme workspace</b><small>Free plan</small></span><ChevronDown size={15} /></button>
        <div className="nav-label">WORKSPACE</div>
        <nav>{nav.map(({ label, icon: Icon, active, badge }) => <a key={label} className={active ? 'nav-item active' : 'nav-item'} href="#"><Icon size={18}/><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</a>)}</nav>
        <div className="nav-label management-label">MANAGE</div>
        <nav>{management.map(({ label, icon: Icon }) => <a key={label} className="nav-item" href="#"><Icon size={18}/><span>{label}</span></a>)}</nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore our quick guides to get the most out of IntelliDesk.</p><a href="#">View help center <ArrowRight size={13}/></a></div>
          <a className="nav-item" href="#"><Settings2 size={18}/><span>Settings</span></a>
          <div className="profile-row"><div className="profile-avatar">AS</div><div className="profile-copy"><b>Alex Smith</b><small>Admin account</small></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <b>Overview</b></div>
          <div className="top-actions"><button className="search-button"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-button notification"><Bell size={18}/><i/></button><div className="top-avatar">AS</div></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot"/> YOUR WORKSPACE AT A GLANCE</div><h1>Good morning, Alex <span>✦</span></h1><p>Here's what's happening with your team's knowledge today.</p></div>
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

export default App
