import { useEffect, useState } from 'react'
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
import type { AuthUser, Workspace, DashboardSummary, TeamMember, Doc, SearchResult, ChatSource, ChatMessage, ChatConversation, PageKey } from '../types'
import { Button, PageHeader, StatCard, Panel, EmptyState, DocumentsTable, ActivityItem, initials } from '../components/common'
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
export { AssistantPage }