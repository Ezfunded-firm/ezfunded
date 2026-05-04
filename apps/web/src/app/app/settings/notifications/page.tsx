import { PageHeader, Section } from '@/components/PageKit';

const CATS = ['Trade alerts', 'Payout updates', 'Account warnings', 'Security', 'Marketing'];
const CHANS = ['Email', 'SMS', 'Push'];

export default function NotifPrefs() {
  return (
    <div className="p-8">
      <PageHeader title="Notification preferences" />
      <Section>
        <table className="w-full text-sm">
          <thead className="text-ink-mute">
            <tr><th className="text-left py-2">Category</th>{CHANS.map((c) => <th key={c} className="py-2">{c}</th>)}</tr>
          </thead>
          <tbody>
            {CATS.map((c) => (
              <tr key={c} className="border-t border-bg-line/40">
                <td className="py-3">{c}</td>
                {CHANS.map((ch) => <td key={ch} className="text-center"><input type="checkbox" defaultChecked={c !== 'Marketing'} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn-primary mt-6">Save</button>
      </Section>
    </div>
  );
}
