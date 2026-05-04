import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import { Resend } from 'resend';

/**
 * Email transports in priority order:
 *   1. Resend SDK — set RESEND_API_KEY (https://resend.com/api-keys).
 *   2. SMTP — set SMTP_HOST/PORT/USER/PASS (any provider including Resend's SMTP relay).
 *   3. JSON  — dev fallback that just logs the email payload.
 *
 * Resend doesn't publish a GraphQL surface; we use the official `resend` SDK
 * which wraps their REST API.
 */
@Injectable()
export class MailerService {
  private readonly log = new Logger(MailerService.name);
  private smtpTransport: Transporter | null = null;
  private resendClient: Resend | null = null;

  private get from() {
    return process.env.MAIL_FROM ?? 'EzFunded <noreply@ezfunded.in>';
  }

  private get mode(): 'resend' | 'smtp' | 'json' {
    if (process.env.RESEND_API_KEY) return 'resend';
    if (process.env.SMTP_HOST) return 'smtp';
    return 'json';
  }

  private get resend(): Resend {
    if (!this.resendClient) this.resendClient = new Resend(process.env.RESEND_API_KEY!);
    return this.resendClient;
  }

  private get smtp(): Transporter {
    if (this.smtpTransport) return this.smtpTransport;
    if (this.mode === 'json') {
      this.smtpTransport = nodemailer.createTransport({ jsonTransport: true });
    } else {
      this.smtpTransport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: Number(process.env.SMTP_PORT ?? 587) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
    }
    return this.smtpTransport;
  }

  async sendOtp(email: string, code: string) {
    return this.send({
      to: email,
      subject: `Your EzFunded login code: ${code}`,
      text: `Your one-time code is ${code}. It expires in 5 minutes.\n\nIf you didn't request this, ignore this email.`,
      html: otpHtml(code),
    });
  }

  /** Generic send. Use for OTPs, payout receipts, KYC notices, etc. */
  async send(input: { to: string | string[]; subject: string; text?: string; html?: string; replyTo?: string; attachments?: Array<{ filename: string; content: Buffer | string }> }) {
    const to = Array.isArray(input.to) ? input.to : [input.to];

    if (this.mode === 'resend') {
      try {
        // Build payload conditionally — Resend's typed union requires at least one
        // of html/text/react to be defined (not just present-with-undefined).
        const payload: any = { from: this.from, to, subject: input.subject };
        if (input.html) payload.html = input.html;
        if (input.text) payload.text = input.text;
        if (input.replyTo) payload.replyTo = input.replyTo;
        if (input.attachments) payload.attachments = input.attachments;
        const { data, error } = await this.resend.emails.send(payload);
        if (error) throw new Error(error.message);
        this.log.log(`mail sent (resend) to ${to.join(',')} — id=${data?.id ?? '?'}`);
        return;
      } catch (e) {
        this.log.error(`Resend send failed, falling back to SMTP/JSON: ${(e as Error).message}`);
      }
    }

    const info = await this.smtp.sendMail({
      from: this.from, to, subject: input.subject,
      text: input.text, html: input.html, replyTo: input.replyTo,
      attachments: input.attachments,
    });
    if (this.mode === 'json') {
      this.log.debug(`[json-mail] ${input.subject} → ${to.join(',')}`);
    } else {
      this.log.log(`mail sent (${this.mode}) to ${to.join(',')} — id=${info.messageId}`);
    }
  }
}

function otpHtml(code: string) {
  return `
    <div style="font-family:system-ui,sans-serif;padding:24px;background:#0b0d12;color:#e6e9ef">
      <h2 style="margin:0 0 12px">EzFunded login code</h2>
      <p style="font-size:32px;letter-spacing:6px;font-weight:700;background:#161a23;padding:16px 20px;border-radius:8px;display:inline-block">${code}</p>
      <p style="color:#8a93a6;margin-top:16px">Expires in 5 minutes. Don't share this code.</p>
    </div>`;
}
