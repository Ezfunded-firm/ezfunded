import { PageHeader, Section } from '@/components/PageKit';
export default function P() {
  return (
    <div className="p-8">
      <PageHeader title="Sign up" subtitle="Use Google or email — no password needed." />
      <Section><div className="h-64 grid place-items-center text-ink-mute text-sm">Coming in Phase 2</div></Section>
    </div>
  );
}
