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
function TeamPage({ members, loading, error }: { members: TeamMember[]; loading: boolean; error: string }) {
  return <>
    <PageHeader eyebrow="COLLABORATION" title="Team members" description="People who currently have access to this workspace."/>
    <div className="team-summary"><div><Users size={18}/><span><b>{members.length} members</b><small>Live workspace membership</small></span></div><div><ShieldCheck size={18}/><span><b>Workspace roles</b><small>Assigned membership roles</small></span></div></div>
    <Panel><div className="panel-title-row"><div><h2>Workspace members</h2><p>Live members from your workspace.</p></div><span className="count-pill">{members.length} total</span></div>
      {loading ? <div className="loading-row"><span className="loading-spinner"/> Loading members...</div> : error ? <div className="search-error">{error}</div> : members.length ? members.map(member=><div className="member-row" key={member.id}><div className="member-avatar">{initials(member.full_name)}</div><div className="member-info"><b>{member.full_name}</b><small>{member.email}</small></div><span className="role-pill">{member.role}</span><span className={member.is_active ? "member-state" : "pending-pill"}>{member.is_active ? "Active" : "Inactive"}</span></div>) : <EmptyState icon={Users} title="No members found" description="Workspace memberships will appear here."/>}
    </Panel>
  </>
}
export { TeamPage }