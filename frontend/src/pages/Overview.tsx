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
export { OverviewPage }