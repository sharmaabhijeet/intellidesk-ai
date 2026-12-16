import type { ReactNode } from 'react'
import {
  ArrowUpRight, FileText, MoreHorizontal, X
} from 'lucide-react'
import type { Doc } from '../types'

export const questions = ['Summarize my uploaded documents', 'What policies are available in this workspace?', 'Find key information in my knowledge base']

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('') || 'U'
}
export export function Button({ children, variant = 'secondary', onClick, disabled = false }: { children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost'; onClick?: () => void; disabled?: boolean }) {
  return <button className={'ui-button ' + variant} onClick={onClick} disabled={disabled}>{children}</button>
}
export export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{action && <div className="page-heading-action">{action}</div>}</div>
}
export export function StatCard({ label, value, change, icon: Icon, tone }: { label: string; value: string; change: string; icon: typeof FileText; tone: string }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={'stat-icon ' + tone}><Icon size={18}/></span></div><div className="stat-number">{value}</div><div className="stat-foot"><span className="trend positive"><ArrowUpRight size={13}/>{change}</span><span>vs. last month</span></div></article>
}
export export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={'panel ' + className}>{children}</section>
}
export export function EmptyState({ icon: Icon, title, description, action }: { icon: typeof FileText; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={23}/></div><h3>{title}</h3><p>{description}</p>{action}</div>
}
export export function Modal({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="modal-card"><div className="modal-heading"><div><h2>{title}</h2><p>{description}</p></div><button className="icon-action" onClick={onClose}><X size={18}/></button></div>{children}</section></div>
}
export export function DocumentsTable({ docs, onSelect }: { docs: Doc[]; onSelect: (doc: Doc) => void }) {
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>DOCUMENT</th><th>SIZE</th><th>LAST UPDATED</th><th>STATUS</th><th/></tr></thead><tbody>{docs.map(doc => <tr key={doc.id || doc.name}><td><button className="doc-name-cell" onClick={() => onSelect(doc)}><span className={'file-icon ' + doc.color}><FileText size={17}/></span><span><b>{doc.name}</b><small>{doc.type} document</small></span></button></td><td>{doc.size}</td><td>{doc.updated}</td><td><span className={'status ' + doc.status.toLowerCase()}><i/>{doc.status}</span></td><td><button className="icon-action" onClick={() => onSelect(doc)} aria-label="Document details"><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table></div>
}
export function ActivityItem({ icon: Icon, tone, title, detail, time }: { icon: typeof FileText; tone: string; title: string; detail: string; time: string }) {
  return <div className="activity-item"><span className={'activity-icon ' + tone}><Icon size={16}/></span><div><b>{title}</b><p>{detail}</p><small>{time}</small></div></div>
}
