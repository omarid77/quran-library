import { Suspense } from "react";
import { ReciterDetail } from "@/components/reciter-detail";

export default function ReciterPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)] px-6 pt-40 text-center text-sm text-[var(--muted)]">جارٍ تحميل صفحة القارئ...</div>}>
      <ReciterPageContent params={params} />
    </Suspense>
  );
}

async function ReciterPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReciterDetail id={id} />;
}
