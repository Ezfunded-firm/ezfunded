export default function AdminLogin() {
  return (
    <div className="min-h-screen grid place-items-center px-6">
      <div className="card p-8 w-full max-w-md">
        <div className="text-brand font-bold mb-1">EzFunded · Admin</div>
        <h1 className="text-2xl font-bold mb-6">Sign in</h1>
        <form className="space-y-3">
          <label className="block">
            <div className="text-xs text-ink-mute mb-1">Email</div>
            <input className="input" placeholder="ops@ezfunded.in" />
          </label>
          <label className="block">
            <div className="text-xs text-ink-mute mb-1">Admin OTP</div>
            <input className="input font-mono text-center tracking-widest" placeholder="000000" />
          </label>
          <button className="btn-primary w-full">Continue</button>
        </form>
        <div className="text-[10px] text-ink-mute mt-6 text-center">Restricted to authorized personnel.</div>
      </div>
    </div>
  );
}
