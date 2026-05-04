import { PageHeader, Section } from '@/components/PageKit';
export default function P() {
  return (
    <div className="p-8">
      <PageHeader title="Help center" subtitle="Search articles or open a ticket." />
      <Section><div className="h-64 grid place-items-center text-ink-mute text-sm">Coming in Phase 2</div></Section>
    </div>
  );
}
