import type { ReactNode } from 'react'
import {
  Activity, ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen,
  Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3,
  Command, CreditCard, File, FileText, Filter, FolderOpen, Globe2, LayoutDashboard,
  LockKeyhole, LogOut, Mail, MessageSquare, MoreHorizontal, Plus, Search, Send,
  Settings, ShieldCheck, Sparkles, UploadCloud, Users, WandSparkles, X, Zap,
  BarChart3, Bot, SlidersHorizontal, UserRound, Trash2, Download, ExternalLink,
} from 'lucide-react'
import type { Doc } from '../types'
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

export { initials }
