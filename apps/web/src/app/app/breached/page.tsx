import { PageHeader, Section } from '@/components/PageKit';
export default function P() {
  return (
    <div className="p-8">
      <PageHeader title="Account breached" subtitle="A rule violation closed this account." />
      <Section><div className="h-64 grid place-items-center text-ink-mute text-sm">Coming in Phase 2</div></Section>
    </div>
  );
}
