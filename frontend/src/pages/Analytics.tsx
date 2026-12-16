import { Activity, CheckCircle2, MessageSquare, Users, Zap } from 'lucide-react'
import type { DashboardSummary } from '../types'
import { PageHeader, StatCard, Panel } from '../components/common'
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