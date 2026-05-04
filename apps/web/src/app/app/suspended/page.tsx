import { PageHeader, Section } from '@/components/PageKit';
export default function P() {
  return (
    <div className="p-8">
      <PageHeader title="Account suspended" subtitle="Awaiting manual review." />
      <Section><div className="h-64 grid place-items-center text-ink-mute text-sm">Coming in Phase 2</div></Section>
    </div>
  );
}
