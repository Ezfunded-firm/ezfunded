import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { createHmac } from 'crypto';

type RazorpayOrder = { id: string; amount: number; currency: string; status: string; created_at: number };

@Injectable()
export class RazorpayService {
  private readonly log = new Logger(RazorpayService.name);

  private get authHeader(): string {
    const k = process.env.RAZORPAY_KEY_ID; const s = process.env.RAZORPAY_KEY_SECRET;
    if (!k || !s) throw new ServiceUnavailableException('Razorpay not configured');
    return 'Basic ' + Buffer.from(`${k}:${s}`).toString('base64');
  }

  async createOrder(amountInr: number, receipt: string, notes: Record<string, string> = {}): Promise<RazorpayOrder> {
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: this.authHeader },
      body: JSON.stringify({ amount: amountInr * 100, currency: 'INR', receipt, notes }),
    });
    if (!res.ok) {
      const text = await res.text();
      this.log.error(`Razorpay createOrder failed ${res.status}: ${text}`);
      throw new ServiceUnavailableException('payment gateway error');
    }
    return res.json() as Promise<RazorpayOrder>;
  }

  verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new ServiceUnavailableException('Razorpay not configured');
    const expected = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
    return expected === signature;
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return false;
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
    return expected === signature;
  }

  async createPayout(input: { account_number: string; ifsc: string; name: string; amountInr: number; mode?: string; purpose?: string; reference_id: string; notes?: Record<string, string> }) {
    const accountUrl = process.env.RAZORPAYX_ACCOUNT;
    if (!accountUrl) throw new ServiceUnavailableException('RazorpayX account number not configured');
    const res = await fetch('https://api.razorpay.com/v1/payouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: this.authHeader, 'X-Payout-Idempotency': input.reference_id },
      body: JSON.stringify({
        account_number: accountUrl,
        amount: input.amountInr * 100, currency: 'INR',
        mode: input.mode ?? 'IMPS', purpose: input.purpose ?? 'payout',
        reference_id: input.reference_id, queue_if_low_balance: true,
        fund_account: { account_type: 'bank_account', bank_account: { name: input.name, ifsc: input.ifsc, account_number: input.account_number } },
        notes: input.notes ?? {},
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      this.log.error(`Razorpay payout failed ${res.status}: ${text}`);
      throw new ServiceUnavailableException('payout failed');
    }
    return res.json();
  }
}
