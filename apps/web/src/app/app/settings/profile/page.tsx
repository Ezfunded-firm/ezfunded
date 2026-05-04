import { PageHeader, Section } from '@/components/PageKit';

export default function Profile() {
  return (
    <div className="p-8 max-w-2xl">
      <PageHeader title="Profile" />
      <Section title="Personal">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Display name" defaultValue="Badal" />
          <Field label="Email" defaultValue="capitalcurv8@gmail.com" disabled />
          <Field label="Phone" defaultValue="+91 ····2129" />
          <Field label="Public handle" defaultValue="bullbadal" />
        </div>
        <button className="btn-primary mt-6">Save</button>
      </Section>
    </div>
  );
}

function Field({ label, defaultValue, disabled }: { label: string; defaultValue: string; disabled?: boolean }) {
  return (
    <label className="block">
      <div className="text-xs text-ink-mute mb-1">{label}</div>
      <input className="input" defaultValue={defaultValue} disabled={disabled} />
    </label>
  );
}
