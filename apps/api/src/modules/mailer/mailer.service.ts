import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class MailerService {
  private readonly log = new Logger(MailerService.name);
  private transport: Transporter | null = null;

  private get tx(): Transporter {
    if (this.transport) return this.transport;
    const host = process.env.SMTP_HOST;
    if (!host) {
      this.log.warn('SMTP not configured — using JSON transport (dev)');
      this.transport = nodemailer.createTransport({ jsonTransport: true });
    } else {
      this.transport = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    }
    return this.transport;
  }

  async sendOtp(email: string, code: string) {
    const info = await this.tx.sendMail({
      from: process.env.MAIL_FROM ?? 'EzFunded <noreply@ezfunded.in>',
      to: email,
      subject: `Your EzFunded login code: ${code}`,
      text: `Your one-time code is ${code}. It expires in 5 minutes.\n\nIf you didn't request this, ignore this email.`,
      html: `
        <div style="font-family:system-ui,sans-serif;padding:24px;background:#0b0d12;color:#e6e9ef">
          <h2 style="margin:0 0 12px">EzFunded login code</h2>
          <p style="font-size:32px;letter-spacing:6px;font-weight:700;background:#161a23;padding:16px 20px;border-radius:8px;display:inline-block">${code}</p>
          <p style="color:#8a93a6;margin-top:16px">Expires in 5 minutes. Don't share this code.</p>
        </div>`,
    });
    this.log.log(`OTP sent to ${email} (id=${info.messageId})`);
  }
}
