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
function SettingsPage({ user, workspace, onLogout }: { user: AuthUser; workspace: Workspace | null; onLogout: () => void }) {
  const [tab, setTab] = useState('General')
  return <><PageHeader eyebrow="PREFERENCES" title="Settings" description="Manage your personal profile and workspace preferences."/><div className="settings-layout"><nav className="settings-nav">{['General','Profile','Security','Notifications'].map(item => <button className={tab === item ? 'selected' : ''} key={item} onClick={() => setTab(item)}>{item}</button>)}</nav><Panel className="settings-panel"><div className="panel-title-row"><div><h2>{tab} settings</h2><p>Update your {tab.toLowerCase()} preferences.</p></div></div>{tab === 'General' && <div className="settings-fields"><label>Workspace name<input value={workspace?.name || '—'} readOnly/></label><label>Workspace URL<input value={workspace?.slug || '—'} readOnly/></label><label>Workspace role<input value={workspace?.role || '—'} readOnly/></label><label>Account email<input value={user.email} readOnly/></label></div>}{tab === 'Profile' && <div className="profile-settings"><div className="member-avatar large">{initials(user.full_name)}</div><div><b>{user.full_name}</b><p>{user.email}</p><span className="role-pill">{user.is_active ? 'Active account' : 'Inactive'}</span></div></div>}{tab === 'Security' && <div className="security-card"><ShieldCheck size={23}/><div><b>Account security</b><p>Your account is protected with password hashing and JWT-based authentication.</p><small>Session token is stored in this browser for this development build.</small></div></div>}{tab === 'Notifications' && <div className="empty-state"><div className="empty-icon"><Bell size={22}/></div><h3>Notifications are not connected yet</h3><p>There are no saved notification preferences or delivery service configured in this development build.</p></div>}{tab === 'Security' && <div className="settings-footer"><Button variant="primary" onClick={onLogout}><LogOut size={15}/> Sign out</Button></div>}</Panel></div></>
}
export { SettingsPage }