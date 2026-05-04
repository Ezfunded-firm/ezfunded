export type Plan = {
  code: 'STARTER' | 'PRO' | 'ELITE' | 'INSTANT';
  name: string;
  priceInr: number;
  accountSize: number;
  steps: string;
  splitTier1: string;
  highlight?: boolean;
  features: string[];
};

export const PLANS: Plan[] = [
  {
    code: 'STARTER',
    name: 'Starter',
    priceInr: 4999,
    accountSize: 100000,
    steps: '3-Step',
    splitTier1: '70 / 30',
    features: [
      '8% / 5% / 4% profit targets',
      '4% max drawdown · 2% daily DD',
      'Min 7 trading days per step',
      'Top-30 F&O + index options',
      'Mandatory SL within 15 sec',
    ],
  },
  {
    code: 'PRO',
    name: 'Pro',
    priceInr: 6999,
    accountSize: 200000,
    steps: '2-Step',
    splitTier1: '75 / 25',
    highlight: true,
    features: [
      '8% / 5% profit targets',
      '4% max DD tightening to 3.5%',
      'Min 7 trading days per step',
      '2× account size vs Starter',
      'Priority support',
    ],
  },
  {
    code: 'ELITE',
    name: 'Elite',
    priceInr: 14999,
    accountSize: 500000,
    steps: '2-Step',
    splitTier1: '80 / 20',
    features: [
      '7% / 4% profit targets',
      '4% / 3% drawdown ladder',
      '5L simulated capital',
      '80% profit split from cycle 1',
      'Account scaling to ₹25L',
    ],
  },
  {
    code: 'INSTANT',
    name: 'Instant Funded',
    priceInr: 24999,
    accountSize: 200000,
    steps: '1-Step Verification',
    splitTier1: '70 / 30',
    features: [
      '5% verification only',
      'Skip the long evaluation',
      '1.5% daily DD · 3% max DD',
      'Same strict trading rules',
      'Fastest path to payouts',
    ],
  },
];

export const inr = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
