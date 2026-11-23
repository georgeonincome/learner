import { ChatPanel } from '@/components/ai/ChatPanel'
import { DashboardShell } from '../_components/DashboardShell'

export const metadata = { title: 'AI assistant — SavvyPro', description: 'Ask questions about your learning.' }

export default function AiPage() {
  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">Ask the assistant</h1>
      <p className="mb-6 text-[13px] text-[#6b7280]">
        Get help choosing a course or planning your next step. Answers stream live.
      </p>
      <div className="max-w-2xl rounded-[10px] border border-[#e6e6e6] bg-white p-5">
        <ChatPanel />
      </div>
    </DashboardShell>
  )
}
