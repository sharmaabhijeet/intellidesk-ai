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
export { AnalyticsPage }