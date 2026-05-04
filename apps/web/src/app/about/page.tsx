import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

export default function AboutPage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-5xl font-bold">About EzFunded</h1>
        <p className="text-ink-dim mt-6 text-lg leading-relaxed">
          EzFunded is a skill-based prop trading challenge platform built for Indian retail traders.
          We provide a real-time simulated trading environment fed by live NSE/BSE market data via
          Angel One SmartAPI. Pass our challenge, prove your discipline, and earn a profit split paid in real INR.
        </p>
        <p className="text-ink-dim mt-4 leading-relaxed">
          We are not a broker. We do not custody your money. We do not give investment advice.
          We are a tech platform that runs the world's strictest evaluation engine for skilled traders.
        </p>
      </section>
      <Footer />
    </>
  );
}
