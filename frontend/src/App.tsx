import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Activity, ArrowRight, ArrowUpRight, BookOpen, Check, CheckCircle2, Clock3, File, FileText, Filter, FolderOpen, LockKeyhole, LogOut, Mail, MessageSquare, MoreHorizontal, Plus, Search, Send, Settings, ShieldCheck, Sparkles, UploadCloud, Users, WandSparkles, X, Zap, BarChart3, Bell, SlidersHorizontal, UserRound, Trash2, ChevronDown, Command, CircleHelp } from 'lucide-react'
import type { AuthUser, Workspace, DashboardSummary, TeamMember, PageKey, Doc, ApiDocument, SearchResult, ChatSource, ChatResponse, ChatMessage, ChatConversation } from './types'
import { Button, PageHeader, StatCard, Panel, EmptyState, Modal, DocumentsTable, initials, questions } from './components/common'
import { OverviewPage } from './pages/Overview'
import { AssistantPage } from './pages/Assistant'
import { KnowledgePage } from './pages/KnowledgeBase'
import { DocumentsPage } from './pages/Documents'
import { TeamPage } from './pages/TeamMembers'
import { AnalyticsPage } from './pages/Analytics'
import { SettingsPage } from './pages/Settings'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'

const navigation = [
  {
    group: 'WORKSPACE',
    items: [
      { label: 'Overview' as PageKey, icon: Activity },
      { label: 'AI assistant' as PageKey, icon: Sparkles },
      { label: 'Knowledge base' as PageKey, icon: BookOpen },
      { label: 'Documents' as PageKey, icon: FileText },
    ],
  },
  {
    group: 'MANAGE',
    items: [
      { label: 'Team members' as PageKey, icon: Users },
      { label: 'Usage & analytics' as PageKey, icon: BarChart3 },
      { label: 'Settings' as PageKey, icon: Settings },
    ],
  },
]

// Backend API base URL. Override with VITE_API_URL in frontend/.env when needed.
const API_URL = ((import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')
function mapApiDocument(d: ApiDocument): Doc { return { id: d.id, name: d.original_filename, type: d.file_extension.replace('.', '').toUpperCase(), size: `${(d.file_size / 1024 / 1024).toFixed(2)} MB`, updated: new Date(d.updated_at).toLocaleString(), status: d.status === 'indexed' ? 'Indexed' : ['failed','embedding_failed'].includes(d.status) ? 'Failed' : d.status === 'needs_review' ? 'Needs review' : 'Processing', color: d.file_extension === '.pdf' ? 'rose' : d.file_extension === '.docx' ? 'blue' : ['.png','.jpg','.jpeg','.webp'].includes(d.file_extension) ? 'green' : 'violet' } }
function AppShell({ user, workspace, onLogout }: { user: AuthUser; workspace: Workspace | null; onLogout: () => void }) {
  const routerNavigate = useNavigate()
  const location = useLocation()
  const pagePaths: Record<PageKey, string> = { 'Overview': '/dashboard', 'AI assistant': '/assistant', 'Knowledge base': '/knowledge-base', 'Documents': '/documents', 'Team members': '/team', 'Usage & analytics': '/analytics', 'Settings': '/settings' }
  const page = (Object.entries(pagePaths).find(([, path]) => path === location.pathname)?.[0] || 'Overview') as PageKey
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
    routerNavigate('/assistant')
  }
  async function selectConversation(id: string) {
    setActiveConversationId(id)
    setChatMessages([])
    setChatAnswer('')
    setChatSources([])
    setSearchError('')
    routerNavigate('/assistant')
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
  function navigate(next: PageKey) { routerNavigate(pagePaths[next]); setMobileNav(false) }
  async function openAssistant(q: string, documentId?: string) {
    const cleanQuestion = q.trim()
    routerNavigate('/assistant')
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

  return <div className="product-shell">
    <aside className={'sidebar ' + (mobileNav ? 'mobile-open' : '')}>
      <a className="brand" href="#" onClick={e => { e.preventDefault(); navigate('Overview') }}><span className="brand-mark"><Sparkles size={19}/></span><span>intellidesk<span className="brand-ai">.ai</span></span></a>
      <button className="workspace-switch"><span className="workspace-avatar">{initials(workspace?.name || user.full_name)}</span><span className="workspace-copy"><b>{workspace?.name || 'My workspace'}</b><small>{workspace?.role || 'Workspace member'}</small></span><ChevronDown size={15}/></button>
      {navigation.map(group => <div key={group.group}><div className="nav-label">{group.group}</div><nav>{group.items.map(({ label, icon: Icon, badge }) => <button key={label} className={'nav-item ' + (page === label ? 'active' : '')} onClick={() => navigate(label)}><Icon size={18}/><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</button>)}</nav></div>)}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore quick guides to get the most out of IntelliDesk.</p><button onClick={() => notify('Help center coming soon')}>View help center <ArrowRight size={13}/></button></div><div className="profile-row"><div className="profile-avatar">{initials(user.full_name)}</div><div className="profile-copy"><b>{user.full_name}</b><small>{user.email}</small></div><button className="icon-action logout-action" onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={16}/><span>Sign out</span></button></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
    <main className="main-content"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Command size={18}/></button><div className="breadcrumbs">{workspace?.name || 'Workspace'} <span>/</span> <b>{currentPage}</b></div></div><div className="top-actions"><button className="search-button" onClick={() => setSearchOpen(true)}><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-button notification" onClick={() => notify('You are all caught up')}><Bell size={18}/><i/></button><div className="top-avatar">{initials(user.full_name)}</div></div></header>
      <div className="page-wrap">{documentsLoading && <div className="demo-banner">Loading your workspace documents...</div>}<Routes><Route path="/dashboard" element={<OverviewPage user={user} docs={docs} summary={dashboardSummary} onNavigate={navigate} onUpload={() => setUploadOpen(true)} onAsk={openAssistant}/>}/><Route path="/assistant" element={<AssistantPage initialQuestion={chatQuestion} onAsk={openAssistant} loading={searchLoading} results={searchResults} answer={chatAnswer} sources={chatSources} error={searchError} docs={docs} onUpload={() => setUploadOpen(true)} messages={chatMessages} conversations={chatConversations} activeConversationId={activeConversationId} onSelectConversation={selectConversation} onNewConversation={startNewConversation}/>}/><Route path="/knowledge-base" element={<KnowledgePage docs={docs} onNavigate={navigate} onUpload={() => setUploadOpen(true)}/>}/><Route path="/documents" element={<DocumentsPage docs={docs} onUpload={() => setUploadOpen(true)} onSelect={setSelectedDoc}/>}/><Route path="/team" element={<TeamPage members={teamMembers} loading={teamLoading} error={teamError}/>}/><Route path="/analytics" element={<AnalyticsPage summary={dashboardSummary} loading={dashboardLoading} error={dashboardError}/>}/><Route path="/settings" element={<SettingsPage user={user} workspace={workspace} onLogout={onLogout}/>}/><Route path="*" element={<Navigate to="/dashboard" replace/>}/></Routes><footer>© 2026 IntelliDesk AI <span>Built for teams that know more, together.</span></footer></div>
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
