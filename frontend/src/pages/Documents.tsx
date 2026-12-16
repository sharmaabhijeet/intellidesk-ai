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
function DocumentsPage({ docs, onUpload, onSelect }: { docs: Doc[]; onUpload: () => void; onSelect: (d: Doc) => void }) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const visible = docs.filter(d => (filter === 'All' || d.status === filter) && d.name.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeader eyebrow="CONTENT LIBRARY" title="Documents" description="Upload, organize, and monitor the files in your knowledge base." action={<Button variant="primary" onClick={onUpload}><UploadCloud size={16}/> Upload documents</Button>}/><div className="document-summary"><div><span>Total files</span><b>{docs.length}</b></div><div><span>Indexed</span><b>{docs.filter(d => d.status === 'Indexed').length}</b></div><div><span>Processing</span><b>{docs.filter(d => d.status === 'Processing').length}</b></div><div><span>Failed</span><b>{docs.filter(d => d.status === 'Failed').length}</b></div></div><Panel><div className="toolbar"><div className="inline-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search documents..."/></div><div className="toolbar-actions"><div className="filter-control"><Filter size={14}/><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Indexed</option><option>Processing</option><option>Failed</option></select></div><Button><SlidersHorizontal size={15}/> Filters</Button></div></div>{visible.length ? <DocumentsTable docs={visible} onSelect={onSelect}/> : <EmptyState icon={FileText} title="No documents found" description="Try changing your search or status filter."/>}</Panel><div className="upload-guidance"><div><ShieldCheck size={18}/><span><b>Supported formats</b><small>PDF, DOCX, TXT and images · Maximum 20 MB per file</small></span></div><span>Secure workspace storage</span></div></>
}
export { DocumentsPage }