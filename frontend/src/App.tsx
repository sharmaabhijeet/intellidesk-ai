import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Activity, ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen,
  Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3,
  Command, CreditCard, File, FileText, Filter, FolderOpen, Globe2, LayoutDashboard,
  LockKeyhole, LogOut, Mail, MessageSquare, MoreHorizontal, Plus, Search, Send,
  Settings, ShieldCheck, Sparkles, UploadCloud, Users, WandSparkles, X, Zap,
  BarChart3, Bot, SlidersHorizontal, UserRound, Trash2, Download, ExternalLink,
} from 'lucide-react'

type AuthUser = { id: string; email: string; full_name: string; is_active: boolean }
type Workspace = { id: string; name: string; slug: string; role: string }
type DashboardSummary = { documents_total: number; documents_indexed: number; documents_processing: number; documents_failed: number; conversations_total: number; questions_total: number; questions_this_month: number; workspace_members: number; activity: { type: string; title: string; detail: string; created_at: string | null }[]; metrics_note: string }
type TeamMember = { id: string; user_id: string; full_name: string; email: string; role: string; is_active: boolean }
type PageKey = 'Overview' | 'AI assistant' | 'Knowledge base' | 'Documents' | 'Team members' | 'Usage & analytics' | 'Settings'
type Doc = { id?: string; name: string; type: string; size: string; updated: string; status: 'Indexed' | 'Processing' | 'Failed' | 'Needs review'; color: string }
type ApiDocument = { id: string; original_filename: string; content_type: string; file_extension: string; file_size: number; status: string; created_at: string; updated_at: string; extracted_characters: number }
function mapApiDocument(d: ApiDocument): Doc { return { id: d.id, name: d.original_filename, type: d.file_extension.replace('.', '').toUpperCase(), size: `${(d.file_size / 1024 / 1024).toFixed(2)} MB`, updated: new Date(d.updated_at).toLocaleString(), status: d.status === 'indexed' ? 'Indexed' : ['failed','embedding_failed'].includes(d.status) ? 'Failed' : d.status === 'needs_review' ? 'Needs review' : 'Processing', color: d.file_extension === '.pdf' ? 'rose' : d.file_extension === '.docx' ? 'blue' : ['.png','.jpg','.jpeg','.webp'].includes(d.file_extension) ? 'green' : 'violet' } }

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const navigation = [
  { group: 'WORKSPACE', items: [{ label: 'Overview' as PageKey, icon: LayoutDashboard }, { label: 'AI assistant' as PageKey, icon: MessageSquare, badge: 'NEW' }, { label: 'Knowledge base' as PageKey, icon: BookOpen }, { label: 'Documents' as PageKey, icon: FolderOpen }] },
  { group: 'MANAGE', items: [{ label: 'Team members' as PageKey, icon: Users }, { label: 'Usage & analytics' as PageKey, icon: BarChart3 }, { label: 'Settings' as PageKey, icon: Settings }] },
]
const questions = ['Summarize my uploaded documents', 'What policies are available in this workspace?', 'Find key information in my knowledge base']

function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() || '').join('') || 'U' }
function Button({ children, variant = 'secondary', onClick, disabled = false }: { children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost'; onClick?: () => void; disabled?: boolean }) {
  return <button className={'ui-button ' + variant} onClick={onClick} disabled={disabled}>{children}</button>
}
function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{action && <div className="page-heading-action">{action}</div>}</div>
}
function StatCard({ label, value, change, icon: Icon, tone }: { label: string; value: string; change: string; icon: typeof FileText; tone: string }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={'stat-icon ' + tone}><Icon size={18}/></span></div><div className="stat-number">{value}</div><div className="stat-foot"><span className="trend positive"><ArrowUpRight size={13}/>{change}</span><span>vs. last month</span></div></article>
}
function Panel({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={'panel ' + className}>{children}</section> }
function EmptyState({ icon: Icon, title, description, action }: { icon: typeof FileText; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={23}/></div><h3>{title}</h3><p>{description}</p>{action}</div>
}
function Modal({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}><section className="modal-card"><div className="modal-heading"><div><h2>{title}</h2><p>{description}</p></div><button className="icon-action" onClick={onClose}><X size={18}/></button></div>{children}</section></div>
}

function DocumentsTable({ docs, onSelect }: { docs: Doc[]; onSelect: (doc: Doc) => void }) {
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>DOCUMENT</th><th>SIZE</th><th>LAST UPDATED</th><th>STATUS</th><th/></tr></thead><tbody>{docs.map(doc => <tr key={doc.id || doc.name}><td><button className="doc-name-cell" onClick={() => onSelect(doc)}><span className={'file-icon ' + doc.color}><FileText size={17}/></span><span><b>{doc.name}</b><small>{doc.type} document</small></span></button></td><td>{doc.size}</td><td>{doc.updated}</td><td><span className={'status ' + doc.status.toLowerCase()}><i/>{doc.status}</span></td><td><button className="icon-action" onClick={() => onSelect(doc)} aria-label="Document details"><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table></div>
}

function OverviewPage({ user, docs, summary, onNavigate, onUpload, onAsk }: { user: AuthUser; docs: Doc[]; summary: DashboardSummary | null; onNavigate: (page: PageKey) => void; onUpload: () => void; onAsk: (q: string) => void }) {
  const promptId = "overview-question"
  const recentDocs = docs.slice(0, 4)
  return <>
    <PageHeader eyebrow="YOUR WORKSPACE AT A GLANCE" title={"Welcome back, " + user.full_name.split(" ")[0]} description="A live view of your team's knowledge workspace." action={<Button variant="primary" onClick={onUpload}><Plus size={16}/> Add documents</Button>}/>
    <div className="stats-grid">
      <StatCard label="Total documents" value={String(summary?.documents_total ?? docs.length)} change="Live total" icon={FileText} tone="purple"/>
      <StatCard label="AI conversations" value={String(summary?.conversations_total ?? 0)} change="Live total" icon={MessageSquare} tone="blue"/>
      <StatCard label="Questions asked" value={String(summary?.questions_total ?? 0)} change="Live total" icon={CheckCircle2} tone="green"/>
      <StatCard label="Indexed documents" value={String(summary?.documents_indexed ?? docs.filter(d => d.status === "Indexed").length)} change="Ready for search" icon={Zap} tone="amber"/>
    </div>
    <div className="overview-grid">
      <Panel className="assistant-panel"><div className="panel-heading"><div><div className="panel-kicker"><Sparkles size={14}/> AI POWERED</div><h2>Ask your knowledge base</h2><p>Get answers grounded in your actual workspace files.</p></div><span className="online-pill"><i/> AI ready</span></div><div className="prompt-box"><textarea placeholder="Ask anything about your workspace..." rows={3} id={promptId}/><div className="prompt-bottom"><span><BookOpen size={14}/> Grounded in your knowledge base</span><Button variant="primary" onClick={() => { const el = document.getElementById(promptId) as HTMLTextAreaElement | null; const q = el?.value.trim() || ""; if(q){onAsk(q); if(el) el.value = ""} }}><Send size={15}/></Button></div></div><div className="suggestions-label">TRY ASKING</div><div className="suggestion-list">{questions.map(q => <button className="suggestion" key={q} onClick={() => onAsk(q)}>{q}<ArrowUpRight size={13}/></button>)}</div></Panel>
      <Panel><div className="panel-title-row"><div><h2>Recent activity</h2><p>Latest workspace updates</p></div><button className="text-button" onClick={() => onNavigate("Documents")}>View documents <ArrowRight size={14}/></button></div>
        {(summary?.activity || []).length ? <div className="activity-list">{summary!.activity.slice(0,5).map((item,i)=><ActivityItem key={item.type+item.title+i} icon={item.type === "document" ? UploadCloud : MessageSquare} tone={item.type === "document" ? "purple" : "blue"} title={item.title} detail={item.detail} time={item.created_at ? new Date(item.created_at).toLocaleString() : "—"}/>)}</div> : <EmptyState icon={Activity} title="No activity yet" description="Uploaded documents and conversations will appear here."/>}
      </Panel>
    </div>
    <Panel className="documents-panel"><div className="panel-title-row"><div><h2>Recently added documents</h2><p>Your latest knowledge sources</p></div><button className="text-button" onClick={() => onNavigate("Documents")}>All documents <ArrowRight size={14}/></button></div>{recentDocs.length ? <DocumentsTable docs={recentDocs} onSelect={() => onNavigate("Documents")}/> : <EmptyState icon={FileText} title="No documents yet" description="Upload a PDF, Word file, text file or image to get started." action={<Button variant="primary" onClick={onUpload}>Upload a source</Button>}/>}</Panel>
  </>
}
function ActivityItem({ icon: Icon, tone, title, detail, time }: { icon: typeof FileText; tone: string; title: string; detail: string; time: string }) {
  return <div className="activity-item"><span className={'activity-icon ' + tone}><Icon size={16}/></span><div><b>{title}</b><p>{detail}</p><small>{time}</small></div></div>
}
type SearchResult = {
  chunk_id: string
  document_id: string
  document_name: string
  chunk_index: number
  content: string
  similarity: number
}
type SearchResponse = { query: string; results: SearchResult[]; total: number }
type ChatSource = { citation: number; document_id: string; document_name: string; chunk_id: string; chunk_index: number; excerpt: string; similarity: number }
type ChatResponse = { question: string; answer: string; sources: ChatSource[]; model: string; conversation_id: string; user_message_id: string; assistant_message_id: string }
type ChatMessage = { id: string; role: 'user' | 'assistant'; content: string; created_at: string | null; sources: ChatSource[] }
type ChatConversation = { id: string; title: string; created_at: string | null; updated_at: string | null }

function AssistantPage({
  initialQuestion, onAsk, loading, answer, sources, error, docs, onUpload,
  messages, conversations, activeConversationId, onSelectConversation, onNewConversation,
}: {
  initialQuestion: string
  onAsk: (q: string, documentId?: string) => void
  loading: boolean
  results: SearchResult[]
  answer: string
  sources: ChatSource[]
  error: string
  docs: Doc[]
  onUpload: () => void
  messages: ChatMessage[]
  conversations: ChatConversation[]
  activeConversationId: string
  onSelectConversation: (id: string) => void
  onNewConversation: () => void
}) {
  const [question, setQuestion] = useState(initialQuestion)
  const [documentMenuOpen, setDocumentMenuOpen] = useState(false)
  const [selectedDocumentId, setSelectedDocumentId] = useState('')
  useEffect(() => { if (initialQuestion) setQuestion(initialQuestion) }, [initialQuestion])
  return <>
    <PageHeader eyebrow="INTELLIGENT SEARCH" title="AI assistant" description="Ask questions and get grounded answers from your team's documents." action={<span className="online-pill"><i/> AI assistant ready</span>}/>
    <div className="assistant-layout">
      <Panel className="chat-panel">
        <div className="chat-top"><div className="chat-avatar"><Sparkles size={18}/></div><div><b>IntelliDesk AI</b><small>Answers grounded in your workspace knowledge</small></div><span className="online-pill"><i/> Connected</span></div>
        {messages.length === 0 && !loading && !error ? <div className="chat-empty"><div className="chat-orb"><WandSparkles size={27}/></div><h2>Ask your knowledge base</h2><p>Ask a question and IntelliDesk will search your workspace, then write an answer with references to the original documents.</p><div className="chat-suggestions">{questions.map(q => <button key={q} onClick={() => { setQuestion(q); onAsk(q, selectedDocumentId || undefined) }}>{q}<ArrowUpRight size={14}/></button>)}</div></div> : <div className="conversation-area">
          {messages.map(message => <div className={"conversation-message " + (message.role === 'user' ? 'user-message' : 'assistant-message')} key={message.id}>
            <div className={"message-avatar " + (message.role === 'user' ? 'user-message-avatar' : 'assistant-message-avatar')}>{message.role === 'user' ? <UserRound size={16}/> : <Sparkles size={16}/>}</div>
            <div className="message-body">
              {message.role === 'user' ? <><span className="message-label">YOU</span><div className="user-bubble">{message.content}</div></> : <>
                <div className="assistant-answer-heading"><span className="message-label">INTELLIDESK AI</span><span className="answer-status"><CheckCircle2 size={12}/> Grounded answer</span></div>
                <article className="answer-bubble markdown-answer"><ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown></article>
                {message.sources.length > 0 && <section className="source-section"><div className="source-section-heading"><span><FileText size={14}/> Sources used</span><small>{message.sources.length} {message.sources.length === 1 ? "document passage" : "document passages"}</small></div>{message.sources.map(source => <article className="source-card" key={source.chunk_id}><div className="source-card-top"><span className="source-number">[{source.citation}]</span><FileText size={15}/><b>{source.document_name}</b><span className="similarity-pill">Similarity: {Math.round(source.similarity * 100)}%</span></div><p>{source.excerpt}</p><small>Passage {source.chunk_index + 1}</small></article>)}</section>}
              </>}
            </div>
          </div>)}
          {loading && <div className="conversation-message assistant-message"><div className="message-avatar assistant-message-avatar"><Sparkles size={16}/></div><div className="message-body"><span className="message-label">INTELLIDESK AI</span><div className="thinking-bubble"><span className="loading-spinner"/><div><b>Finding the best answer...</b><small>Searching your documents and preparing a response.</small></div></div></div></div>}
          {error && <div className="search-error"><b>We could not complete your request</b><p>{error}</p></div>}
        </div>}
        <form className="chat-composer" onSubmit={e => { e.preventDefault(); const submitted = question.trim(); if (submitted && !loading) { onAsk(submitted, selectedDocumentId || undefined); setQuestion("") } }}>
          <textarea value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); const submitted = question.trim(); if (submitted && !loading) { onAsk(submitted, selectedDocumentId || undefined); setQuestion("") } } }} placeholder="Ask a question about your workspace..." rows={2}/>
          <div className="composer-toolbar"><div className="composer-tools"><button type="button" className={"attach-document-button " + (documentMenuOpen ? "active" : "")} onClick={() => setDocumentMenuOpen(v => !v)} aria-label="Attach or select a document" title="Ask about a specific document"><Plus size={18}/></button><span><LockKeyhole size={12}/> {selectedDocumentId ? "Searching selected document only" : "Searching your workspace knowledge"}</span></div><Button variant="primary" disabled={!question.trim() || loading}><Send size={15}/>{loading ? 'Thinking...' : 'Ask IntelliDesk'}</Button></div>
          {documentMenuOpen && <div className="document-context-menu"><div className="document-context-heading"><b>Choose a knowledge source</b><small>Search your whole workspace or focus on one file.</small></div><button type="button" className={"document-context-option " + (!selectedDocumentId ? "selected" : "")} onClick={() => { setSelectedDocumentId(""); setDocumentMenuOpen(false) }}><FolderOpen size={16}/><span>All workspace documents</span>{!selectedDocumentId && <Check size={14}/>}</button>{docs.filter(doc => doc.id).map(doc => <button type="button" key={doc.id} className={"document-context-option " + (selectedDocumentId === doc.id ? "selected" : "")} onClick={() => { setSelectedDocumentId(doc.id || ""); setDocumentMenuOpen(false) }}><FileText size={16}/><span className="document-option-name">{doc.name}</span><small className={"document-option-status " + (doc.status.toLowerCase() === "indexed" ? "ready" : "")}>{doc.status}</small>{selectedDocumentId === doc.id && <Check size={14}/>}</button>)}<button type="button" className="document-context-upload" onClick={() => { setDocumentMenuOpen(false); onUpload() }}><UploadCloud size={16}/> Upload a new document</button></div>}
        </form>
      </Panel>
      <div className="chat-sidebar-stack">
        <Panel className="chat-history-panel"><div className="chat-history-heading"><div><h3>Conversations</h3><p>Your recent chats</p></div><button className="new-chat-button" onClick={onNewConversation}><Plus size={14}/> New</button></div>
          <div className="chat-history-list">{conversations.length === 0 ? <p className="chat-history-empty">Your conversations will appear here.</p> : conversations.map(item => <button key={item.id} className={"chat-history-item " + (activeConversationId === item.id ? 'active' : '')} onClick={() => onSelectConversation(item.id)}><MessageSquare size={14}/><span>{item.title}</span></button>)}</div>
        </Panel>
        <Panel className="chat-side"><h3>Search tips</h3><p className="muted">Ask specific questions using the terms your documents are likely to contain.</p><div className="search-tip-list"><div><b>Be specific</b><p>Ask “What are our office hours?” instead of “hours”.</p></div><div><b>Use natural language</b><p>Phrase questions as you would ask a teammate.</p></div><div><b>Check the citations</b><p>Every answer includes the document passages used to support it.</p></div></div></Panel>
      </div>
    </div>
  </>
}

function KnowledgePage({ docs, onNavigate, onUpload }: { docs: Doc[]; onNavigate: (p: PageKey) => void; onUpload: () => void }) {
  return <><PageHeader eyebrow="ORGANIZE YOUR COMPANY KNOWLEDGE" title="Knowledge base" description="Manage the information your AI assistant can use to answer questions." action={<Button variant="primary" onClick={onUpload}><Plus size={16}/> Add source</Button>}/><div className="knowledge-cards"><div className="knowledge-card"><span className="knowledge-icon purple"><FolderOpen size={20}/></span><div><b>All knowledge</b><strong>{docs.length}</strong><small>Documents and sources</small></div><ArrowRight size={16}/></div><div className="knowledge-card"><span className="knowledge-icon blue"><FileText size={20}/></span><div><b>Indexed content</b><strong>{docs.filter(d => d.status === 'Indexed').length}</strong><small>Ready for AI search</small></div><ArrowRight size={16}/></div><div className="knowledge-card"><span className="knowledge-icon amber"><Clock3 size={20}/></span><div><b>Processing</b><strong>{docs.filter(d => d.status === 'Processing').length}</strong><small>Being prepared</small></div><ArrowRight size={16}/></div></div><Panel><div className="panel-title-row"><div><h2>Knowledge sources</h2><p>Browse all content connected to your workspace.</p></div><Button onClick={() => onNavigate('Documents')}>Manage documents <ArrowRight size={14}/></Button></div><DocumentsTable docs={docs} onSelect={() => onNavigate('Documents')}/></Panel><Panel className="knowledge-tip"><div className="tip-icon"><Sparkles size={19}/></div><div><b>Build a better knowledge base</b><p>Use clear, current documents with descriptive titles. Your assistant can only answer from content that has been added and indexed.</p></div></Panel></>
}
function DocumentsPage({ docs, onUpload, onSelect }: { docs: Doc[]; onUpload: () => void; onSelect: (d: Doc) => void }) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const visible = docs.filter(d => (filter === 'All' || d.status === filter) && d.name.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeader eyebrow="CONTENT LIBRARY" title="Documents" description="Upload, organize, and monitor the files in your knowledge base." action={<Button variant="primary" onClick={onUpload}><UploadCloud size={16}/> Upload documents</Button>}/><div className="document-summary"><div><span>Total files</span><b>{docs.length}</b></div><div><span>Indexed</span><b>{docs.filter(d => d.status === 'Indexed').length}</b></div><div><span>Processing</span><b>{docs.filter(d => d.status === 'Processing').length}</b></div><div><span>Failed</span><b>{docs.filter(d => d.status === 'Failed').length}</b></div></div><Panel><div className="toolbar"><div className="inline-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search documents..."/></div><div className="toolbar-actions"><div className="filter-control"><Filter size={14}/><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Indexed</option><option>Processing</option><option>Failed</option></select></div><Button><SlidersHorizontal size={15}/> Filters</Button></div></div>{visible.length ? <DocumentsTable docs={visible} onSelect={onSelect}/> : <EmptyState icon={FileText} title="No documents found" description="Try changing your search or status filter."/>}</Panel><div className="upload-guidance"><div><ShieldCheck size={18}/><span><b>Supported formats</b><small>PDF, DOCX, TXT and images · Maximum 20 MB per file</small></span></div><span>Secure workspace storage</span></div></>
}
function TeamPage({ members, loading, error }: { members: TeamMember[]; loading: boolean; error: string }) {
  return <>
    <PageHeader eyebrow="COLLABORATION" title="Team members" description="People who currently have access to this workspace."/>
    <div className="team-summary"><div><Users size={18}/><span><b>{members.length} members</b><small>Live workspace membership</small></span></div><div><ShieldCheck size={18}/><span><b>Workspace roles</b><small>Assigned membership roles</small></span></div></div>
    <Panel><div className="panel-title-row"><div><h2>Workspace members</h2><p>Live members from your workspace.</p></div><span className="count-pill">{members.length} total</span></div>
      {loading ? <div className="loading-row"><span className="loading-spinner"/> Loading members...</div> : error ? <div className="search-error">{error}</div> : members.length ? members.map(member=><div className="member-row" key={member.id}><div className="member-avatar">{initials(member.full_name)}</div><div className="member-info"><b>{member.full_name}</b><small>{member.email}</small></div><span className="role-pill">{member.role}</span><span className={member.is_active ? "member-state" : "pending-pill"}>{member.is_active ? "Active" : "Inactive"}</span></div>) : <EmptyState icon={Users} title="No members found" description="Workspace memberships will appear here."/>}
    </Panel>
  </>
}
function AnalyticsPage({ summary, loading, error }: { summary: DashboardSummary | null; loading: boolean; error: string }) {
  return <>
    <PageHeader eyebrow="WORKSPACE PERFORMANCE" title="Usage & analytics" description="Live usage counts based on saved workspace records."/>
    {loading ? <Panel><div className="loading-row"><span className="loading-spinner"/> Loading analytics...</div></Panel> : error ? <Panel><div className="search-error">{error}</div></Panel> : <>
      <div className="stats-grid"><StatCard label="Questions this month" value={String(summary?.questions_this_month ?? 0)} change="Current month" icon={MessageSquare} tone="purple"/><StatCard label="Workspace members" value={String(summary?.workspace_members ?? 0)} change="Current total" icon={Users} tone="blue"/><StatCard label="All conversations" value={String(summary?.conversations_total ?? 0)} change="Current total" icon={CheckCircle2} tone="green"/><StatCard label="Indexed documents" value={String(summary?.documents_indexed ?? 0)} change="Ready for search" icon={Zap} tone="amber"/></div>
      <Panel><div className="panel-title-row"><div><h2>Usage summary</h2><p>Counts from conversations, messages and documents currently stored in your workspace.</p></div></div><div className="document-summary"><div><span>Total questions</span><b>{summary?.questions_total ?? 0}</b></div><div><span>Documents</span><b>{summary?.documents_total ?? 0}</b></div><div><span>Processing</span><b>{summary?.documents_processing ?? 0}</b></div><div><span>Needs attention</span><b>{summary?.documents_failed ?? 0}</b></div></div></Panel>
      <div className="demo-banner"><Activity size={16}/> {summary?.metrics_note || "Answer quality, coverage and response time are not currently measured. No illustrative metrics are shown."}</div>
    </>}
  </>
}
function SettingsPage({ user, workspace, onLogout }: { user: AuthUser; workspace: Workspace | null; onLogout: () => void }) {
  const [tab, setTab] = useState('General')
  return <><PageHeader eyebrow="PREFERENCES" title="Settings" description="Manage your personal profile and workspace preferences."/><div className="settings-layout"><nav className="settings-nav">{['General','Profile','Security','Notifications'].map(item => <button className={tab === item ? 'selected' : ''} key={item} onClick={() => setTab(item)}>{item}</button>)}</nav><Panel className="settings-panel"><div className="panel-title-row"><div><h2>{tab} settings</h2><p>Update your {tab.toLowerCase()} preferences.</p></div></div>{tab === 'General' && <div className="settings-fields"><label>Workspace name<input value={workspace?.name || '—'} readOnly/></label><label>Workspace URL<input value={workspace?.slug || '—'} readOnly/></label><label>Workspace role<input value={workspace?.role || '—'} readOnly/></label><label>Account email<input value={user.email} readOnly/></label></div>}{tab === 'Profile' && <div className="profile-settings"><div className="member-avatar large">{initials(user.full_name)}</div><div><b>{user.full_name}</b><p>{user.email}</p><span className="role-pill">{user.is_active ? 'Active account' : 'Inactive'}</span></div></div>}{tab === 'Security' && <div className="security-card"><ShieldCheck size={23}/><div><b>Account security</b><p>Your account is protected with password hashing and JWT-based authentication.</p><small>Session token is stored in this browser for this development build.</small></div></div>}{tab === 'Notifications' && <div className="empty-state"><div className="empty-icon"><Bell size={22}/></div><h3>Notifications are not connected yet</h3><p>There are no saved notification preferences or delivery service configured in this development build.</p></div>}{tab === 'Security' && <div className="settings-footer"><Button variant="primary" onClick={onLogout}><LogOut size={15}/> Sign out</Button></div>}</Panel></div></>
}

function AppShell({ user, workspace, onLogout }: { user: AuthUser; workspace: Workspace | null; onLogout: () => void }) {
  const [page, setPage] = useState<PageKey>('Overview')
  const [docs, setDocs] = useState<Doc[]>([])
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(null)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [teamLoading, setTeamLoading] = useState(false)
  const [teamError, setTeamError] = useState('')
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [selectedDoc, setSelectedDoc] = useState<Doc | null>(null)
  const [toast, setToast] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [chatQuestion, setChatQuestion] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [chatAnswer, setChatAnswer] = useState('')
  const [chatSources, setChatSources] = useState<ChatSource[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatConversations, setChatConversations] = useState<ChatConversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [uploadName, setUploadName] = useState('')
  const token = localStorage.getItem('intellidesk_token') || ''
  async function loadDocuments() {
    setDocumentsLoading(true)
    try { const response = await apiFetch(API_URL + '/api/v1/documents', { headers: { Authorization: 'Bearer ' + token } }); if (!response.ok) throw new Error('Could not load documents'); const data = await response.json() as { items: ApiDocument[] }; setDocs(data.items.map(mapApiDocument)) }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not load documents') }
    finally { setDocumentsLoading(false) }
  }
  useEffect(() => { void loadDocuments() }, [])
  async function loadDashboardSummary() {
    setDashboardLoading(true)
    try {
      const response = await apiFetch(API_URL + '/api/v1/dashboard/summary', { headers: { Authorization: 'Bearer ' + token } })
      if (!response.ok) throw new Error('Could not load live workspace metrics')
      setDashboardSummary(await response.json() as DashboardSummary)
      setDashboardError('')
    } catch (error) { setDashboardError(error instanceof Error ? error.message : 'Could not load dashboard') }
    finally { setDashboardLoading(false) }
  }
  async function loadTeamMembers() {
    setTeamLoading(true)
    try {
      const response = await apiFetch(API_URL + '/api/v1/team/members', { headers: { Authorization: 'Bearer ' + token } })
      if (!response.ok) throw new Error('Could not load workspace members')
      const data = await response.json() as { items: TeamMember[] }
      setTeamMembers(data.items)
      setTeamError('')
    } catch (error) { setTeamError(error instanceof Error ? error.message : 'Could not load members') }
    finally { setTeamLoading(false) }
  }
  useEffect(() => { void loadDashboardSummary(); void loadTeamMembers() }, [])
  async function loadConversations() {
    try {
      const response = await apiFetch(API_URL + '/api/v1/chat/conversations', { headers: { Authorization: 'Bearer ' + token } })
      if (!response.ok) throw new Error('Could not load chat history')
      const data = await response.json() as { items: ChatConversation[] }
      setChatConversations(data.items)
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not load chat history') }
  }
  useEffect(() => { void loadConversations() }, [])
  function startNewConversation() {
    setActiveConversationId('')
    setChatMessages([])
    setChatQuestion('')
    setChatAnswer('')
    setChatSources([])
    setSearchError('')
    setPage('AI assistant')
  }
  async function selectConversation(id: string) {
    setActiveConversationId(id)
    setChatMessages([])
    setChatAnswer('')
    setChatSources([])
    setSearchError('')
    setPage('AI assistant')
    try {
      const response = await apiFetch(API_URL + '/api/v1/chat/conversations/' + id, { headers: { Authorization: 'Bearer ' + token } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Could not load conversation')
      setChatMessages(data.messages as ChatMessage[])
    } catch (error) { setSearchError(error instanceof Error ? error.message : 'Could not load conversation') }
  }
  async function uploadSelectedFile() {
    if (!selectedFile) return
    setUploading(true)
    try { const body = new FormData(); body.append('file', selectedFile); const response = await apiFetch(API_URL + '/api/v1/documents', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body }); const data = await response.json(); if (!response.ok) throw new Error(data.detail || 'Upload failed'); setDocs(old => [mapApiDocument(data as ApiDocument), ...old]); setSelectedFile(null); setUploadOpen(false); void loadDashboardSummary(); notify('File uploaded and processed successfully') }
    catch (error) { notify(error instanceof Error ? error.message : 'Upload failed') }
    finally { setUploading(false) }
  }
  async function removeDocument(doc: Doc) {
    if (!doc.id) return
    try { const response = await apiFetch(API_URL + '/api/v1/documents/' + doc.id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } }); if (!response.ok) throw new Error('Could not delete document'); setDocs(old => old.filter(item => item.id !== doc.id)); setSelectedDoc(null); void loadDashboardSummary(); notify('Document deleted') }
    catch (error) { notify(error instanceof Error ? error.message : 'Delete failed') }
  }
  const currentPage = page
  const allItems = useMemo(() => navigation.flatMap(g => g.items), [])
  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(''), 2800) }
  function navigate(next: PageKey) { setPage(next); setMobileNav(false) }
  async function openAssistant(q: string, documentId?: string) {
    const cleanQuestion = q.trim()
    setPage('AI assistant')
    if (!cleanQuestion || searchLoading) return
    // Only prefill when navigating into chat from another page. A question
    // submitted inside the chat must not be copied back into the cleared composer.
    if (page !== 'AI assistant') setChatQuestion(cleanQuestion)
    setSearchLoading(true)
    setSearchError('')
    setChatAnswer('')
    setChatSources([])
    try {
      const response = await apiFetch(API_URL + '/api/v1/chat/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ question: cleanQuestion, top_k: 5, conversation_id: activeConversationId || null, document_id: documentId || null }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Could not generate an answer')
      const chat = data as ChatResponse
      setActiveConversationId(chat.conversation_id)
      setChatAnswer(chat.answer || '')
      setChatSources(chat.sources || [])
      const userMessage: ChatMessage = { id: chat.user_message_id, role: 'user', content: cleanQuestion, created_at: new Date().toISOString(), sources: [] }
      const assistantMessage: ChatMessage = { id: chat.assistant_message_id, role: 'assistant', content: chat.answer, created_at: new Date().toISOString(), sources: chat.sources || [] }
      setChatMessages(old => [...old, userMessage, assistantMessage])
      await loadConversations()
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'Could not answer your question')
    } finally {
      setSearchLoading(false)
    }
  }
  function renderPage() {
    switch (page) {
      case 'Overview': return <OverviewPage user={user} docs={docs} summary={dashboardSummary} onNavigate={navigate} onUpload={() => setUploadOpen(true)} onAsk={openAssistant}/>
      case 'AI assistant': return <AssistantPage initialQuestion={chatQuestion} onAsk={openAssistant} loading={searchLoading} results={searchResults} answer={chatAnswer} sources={chatSources} error={searchError} docs={docs} onUpload={() => setUploadOpen(true)} messages={chatMessages} conversations={chatConversations} activeConversationId={activeConversationId} onSelectConversation={selectConversation} onNewConversation={startNewConversation}/>
      case 'Knowledge base': return <KnowledgePage docs={docs} onNavigate={navigate} onUpload={() => setUploadOpen(true)}/>
      case 'Documents': return <DocumentsPage docs={docs} onUpload={() => setUploadOpen(true)} onSelect={setSelectedDoc}/>
      case 'Team members': return <TeamPage members={teamMembers} loading={teamLoading} error={teamError}/>
      case 'Usage & analytics': return <AnalyticsPage summary={dashboardSummary} loading={dashboardLoading} error={dashboardError}/>
      case 'Settings': return <SettingsPage user={user} workspace={workspace} onLogout={onLogout}/>
    }
  }
  return <div className="product-shell">
    <aside className={'sidebar ' + (mobileNav ? 'mobile-open' : '')}>
      <a className="brand" href="#" onClick={e => { e.preventDefault(); navigate('Overview') }}><span className="brand-mark"><Sparkles size={19}/></span><span>intellidesk<span className="brand-ai">.ai</span></span></a>
      <button className="workspace-switch"><span className="workspace-avatar">{initials(workspace?.name || user.full_name)}</span><span className="workspace-copy"><b>{workspace?.name || 'My workspace'}</b><small>{workspace?.role || 'Workspace member'}</small></span><ChevronDown size={15}/></button>
      {navigation.map(group => <div key={group.group}><div className="nav-label">{group.group}</div><nav>{group.items.map(({ label, icon: Icon, badge }) => <button key={label} className={'nav-item ' + (page === label ? 'active' : '')} onClick={() => navigate(label)}><Icon size={18}/><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</button>)}</nav></div>)}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore quick guides to get the most out of IntelliDesk.</p><button onClick={() => notify('Help center coming soon')}>View help center <ArrowRight size={13}/></button></div><div className="profile-row"><div className="profile-avatar">{initials(user.full_name)}</div><div className="profile-copy"><b>{user.full_name}</b><small>{user.email}</small></div><button className="icon-action logout-action" onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={16}/><span>Sign out</span></button></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
    <main className="main-content"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Command size={18}/></button><div className="breadcrumbs">{workspace?.name || 'Workspace'} <span>/</span> <b>{currentPage}</b></div></div><div className="top-actions"><button className="search-button" onClick={() => setSearchOpen(true)}><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-button notification" onClick={() => notify('You are all caught up')}><Bell size={18}/><i/></button><div className="top-avatar">{initials(user.full_name)}</div></div></header>
      <div className="page-wrap">{documentsLoading && <div className="demo-banner">Loading your workspace documents...</div>}{renderPage()}<footer>© 2026 IntelliDesk AI <span>Built for teams that know more, together.</span></footer></div>
    </main>
    {uploadOpen && <Modal title="Upload documents" description="Add a PDF, DOCX or TXT file to your workspace." onClose={() => { setUploadOpen(false); setSelectedFile(null) }}><div className="upload-dropzone"><UploadCloud size={28}/><b>{selectedFile ? selectedFile.name : 'Choose a document'}</b><p>PDF, DOCX, TXT, PNG, JPG, JPEG, WEBP · Maximum 20 MB</p><input type="file" accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg,image/webp" onChange={e => setSelectedFile(e.target.files?.[0] || null)}/><Button variant="primary" disabled={!selectedFile || uploading} onClick={() => void uploadSelectedFile()}>{uploading ? 'Uploading...' : 'Upload document'}</Button></div><p className="demo-note">Files are stored in your workspace. Images are analyzed with NVIDIA vision and indexed so you can ask questions about their contents.</p></Modal>}
    {selectedDoc && <Modal title="Document details" description="Review the file's current workspace status." onClose={() => setSelectedDoc(null)}><div className="document-detail"><div className="file-icon blue"><FileText size={22}/></div><div><b>{selectedDoc.name}</b><small>{selectedDoc.type} · {selectedDoc.size}</small></div></div><div className="detail-list"><div><span>Status</span><b>{selectedDoc.status}</b></div><div><span>Last updated</span><b>{selectedDoc.updated}</b></div><div><span>Workspace</span><b>{workspace?.name || 'My workspace'}</b></div></div><div className="modal-actions"><Button onClick={() => setSelectedDoc(null)}>Close</Button><Button variant="primary" onClick={() => void removeDocument(selectedDoc)}><Trash2 size={14}/> Delete document</Button></div></Modal>}
    {searchOpen && <Modal title="Search workspace" description="Find a page or document in your workspace." onClose={() => setSearchOpen(false)}><div className="inline-search search-modal"><Search size={17}/><input autoFocus placeholder="Search pages and documents..." onChange={e => setUploadName(e.target.value)}/></div><div className="quick-links">{allItems.filter(item => item.label.toLowerCase().includes(uploadName.toLowerCase())).map(item => <button key={item.label} onClick={() => { navigate(item.label); setSearchOpen(false); setUploadName('') }}><item.icon size={17}/>{item.label}<ArrowRight size={14}/></button>)}</div></Modal>}
    {toast && <div className="toast"><CheckCircle2 size={16}/>{toast}</div>}
  </div>
}

type AuthResponse = { access_token: string; refresh_token: string; token_type: string; expires_in: number; user: AuthUser }

let refreshInFlight: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight
  refreshInFlight = (async () => {
    const refreshToken = localStorage.getItem('intellidesk_refresh_token')
    if (!refreshToken) return false
    try {
      const response = await fetch(API_URL + '/api/v1/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })
      if (!response.ok) return false
      const data = await response.json() as AuthResponse
      localStorage.setItem('intellidesk_token', data.access_token)
      localStorage.setItem('intellidesk_refresh_token', data.refresh_token)
      return true
    } catch { return false }
  })()
  try { return await refreshInFlight }
  finally { refreshInFlight = null }
}

async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {})
  const token = localStorage.getItem('intellidesk_token')
  if (token) headers.set('Authorization', 'Bearer ' + token)
  let response = await fetch(input, { ...init, headers })
  if (response.status !== 401) return response

  const refreshed = await refreshSession()
  if (!refreshed) {
    localStorage.removeItem('intellidesk_token')
    localStorage.removeItem('intellidesk_refresh_token')
    window.dispatchEvent(new Event('intellidesk:session-expired'))
    return response
  }
  const retryHeaders = new Headers(init.headers || {})
  const newToken = localStorage.getItem('intellidesk_token')
  if (newToken) retryHeaders.set('Authorization', 'Bearer ' + newToken)
  return fetch(input, { ...init, headers: retryHeaders })
}
function AuthPage({ onAuthenticated }: { onAuthenticated: (user: AuthUser, workspace: Workspace | null, token: string, refreshToken: string) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register'
      const payload = mode === 'login' ? { email, password } : { email, full_name: fullName, password }
      const response = await fetch(API_URL + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await response.json() as AuthResponse | { detail?: string }
      if (!response.ok) throw new Error('detail' in data ? data.detail || 'Unable to authenticate' : 'Unable to authenticate')
      const auth = data as AuthResponse
      localStorage.setItem('intellidesk_token', auth.access_token)
      const wr = await fetch(API_URL + '/api/v1/auth/workspace', { headers: { Authorization: 'Bearer ' + auth.access_token } })
      const ws = wr.ok ? await wr.json() as Workspace : null
      onAuthenticated(auth.user, ws, auth.access_token, auth.refresh_token)
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.') }
    finally { setLoading(false) }
  }
  return <main className="auth-page"><section className="auth-brand-panel"><a className="auth-brand" href="#"><span className="brand-mark"><Sparkles size={19}/></span>intellidesk<span>.ai</span></a><div className="auth-hero"><div className="auth-eyebrow"><span/> YOUR TEAM'S KNOWLEDGE, CONNECTED</div><h1>Everything your team knows.<br/><em>One intelligent place.</em></h1><p>Bring your company knowledge together and get reliable answers in seconds, powered by AI.</p><div className="auth-quote"><Sparkles size={17}/><span>Less searching. More doing. Better answers for everyone.</span></div></div><div className="auth-brand-footer">© 2026 IntelliDesk AI <span>Knowledge that works for you.</span></div></section><section className="auth-form-panel"><div className="auth-form-wrap"><div className="auth-mobile-brand"><span className="brand-mark"><Sparkles size={18}/></span> intellidesk.ai</div><div className="auth-heading"><div className="auth-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</div><h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2><p>{mode === 'login' ? 'Enter your details to access your knowledge hub.' : 'Start building a smarter knowledge workspace.'}</p></div><form className="auth-form" onSubmit={handleSubmit}>{mode === 'register' && <label>Full name<div className="auth-input"><UserRound size={17}/><input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" minLength={2} required/></div></label>}<label>Work email<div className="auth-input"><Mail size={17}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required/></div></label><label>Password<div className="auth-input"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={mode === 'register' ? 8 : 1} required/><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? 'Hide' : 'Show'}</button></div></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17}/></button></form><div className="auth-switch">{mode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div><div className="auth-secure"><LockKeyhole size={13}/> Your workspace is private and secure</div></div></section></main>
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [checking, setChecking] = useState(true)
  useEffect(() => {
    const token = localStorage.getItem('intellidesk_token')
    if (!token) { setChecking(false); return }
    Promise.all([apiFetch(API_URL + '/api/v1/auth/me'), apiFetch(API_URL + '/api/v1/auth/workspace')])
      .then(async ([ur, wr]) => { if (!ur.ok) throw new Error('Session expired'); const u = await ur.json() as AuthUser; const w = wr.ok ? await wr.json() as Workspace : null; setUser(u); setWorkspace(w) })
      .catch(() => { localStorage.removeItem('intellidesk_token'); localStorage.removeItem('intellidesk_refresh_token'); setUser(null); setWorkspace(null) })
      .finally(() => setChecking(false))
    const onExpired = () => { localStorage.removeItem('intellidesk_token'); localStorage.removeItem('intellidesk_refresh_token'); setUser(null); setWorkspace(null) }
    window.addEventListener('intellidesk:session-expired', onExpired)
    return () => window.removeEventListener('intellidesk:session-expired', onExpired)
  }, [])
  function logout() { localStorage.removeItem('intellidesk_token'); localStorage.removeItem('intellidesk_refresh_token'); setUser(null); setWorkspace(null) }
  if (checking) return <main className="auth-page"><div className="session-loading"><span className="loading-spinner"/> Checking your secure session...</div></main>
  if (!user) return <AuthPage onAuthenticated={(u, w, token, refreshToken) => { localStorage.setItem('intellidesk_token', token); localStorage.setItem('intellidesk_refresh_token', refreshToken); setUser(u); setWorkspace(w) }}/>
  return <AppShell user={user} workspace={workspace} onLogout={logout}/>
}
