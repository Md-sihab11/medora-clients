import { AssistantChat } from "@/components/ai-assistant/assistant-chat";
import { PageHeader } from "@/components/shared/page-header";

export default function AiAssistantPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-5 py-10 sm:px-8 sm:py-14">
      <PageHeader
        title="AI Health Assistant"
        description="Describe what you are experiencing. Medora's backend provides cautious triage guidance and retrieves matching approved doctor profiles."
      />
      <AssistantChat />
    </main>
  );
}
