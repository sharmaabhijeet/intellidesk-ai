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
function KnowledgePage({ docs, onNavigate, onUpload }: { docs: Doc[]; onNavigate: (p: PageKey) => void; onUpload: () => void }) {
  return <><PageHeader eyebrow="ORGANIZE YOUR COMPANY KNOWLEDGE" title="Knowledge base" description="Manage the information your AI assistant can use to answer questions." action={<Button variant="primary" onClick={onUpload}><Plus size={16}/> Add source</Button>}/><div className="knowledge-cards"><div className="knowledge-card"><span className="knowledge-icon purple"><FolderOpen size={20}/></span><div><b>All knowledge</b><strong>{docs.length}</strong><small>Documents and sources</small></div><ArrowRight size={16}/></div><div className="knowledge-card"><span className="knowledge-icon blue"><FileText size={20}/></span><div><b>Indexed content</b><strong>{docs.filter(d => d.status === 'Indexed').length}</strong><small>Ready for AI search</small></div><ArrowRight size={16}/></div><div className="knowledge-card"><span className="knowledge-icon amber"><Clock3 size={20}/></span><div><b>Processing</b><strong>{docs.filter(d => d.status === 'Processing').length}</strong><small>Being prepared</small></div><ArrowRight size={16}/></div></div><Panel><div className="panel-title-row"><div><h2>Knowledge sources</h2><p>Browse all content connected to your workspace.</p></div><Button onClick={() => onNavigate('Documents')}>Manage documents <ArrowRight size={14}/></Button></div><DocumentsTable docs={docs} onSelect={() => onNavigate('Documents')}/></Panel><Panel className="knowledge-tip"><div className="tip-icon"><Sparkles size={19}/></div><div><b>Build a better knowledge base</b><p>Use clear, current documents with descriptive titles. Your assistant can only answer from content that has been added and indexed.</p></div></Panel></>
}
export { KnowledgePage }