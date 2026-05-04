import { BadRequestException, Body, Controller, Headers, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { RazorpayService } from './razorpay.service';
import { PurchasesService } from './purchases.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('webhooks/razorpay')
export class RazorpayWebhookController {
  constructor(
    private rzp: RazorpayService,
    private purchases: PurchasesService,
    private prisma: PrismaService,
  ) {}

  @Post()
  async handle(@Req() req: Request, @Headers('x-razorpay-signature') sig: string, @Body() body: any) {
    const raw = (req as any).rawBody?.toString('utf8') ?? JSON.stringify(body);
    if (!sig || !this.rzp.verifyWebhookSignature(raw, sig)) throw new BadRequestException('bad signature');
    const event = body?.event as string;
    if (event === 'payment.captured' || event === 'order.paid') {
      const orderId = body?.payload?.payment?.entity?.order_id ?? body?.payload?.order?.entity?.id;
      const paymentId = body?.payload?.payment?.entity?.id;
      const purchase = await this.prisma.purchase.findUnique({ where: { razorpayOrderId: orderId } });
      if (purchase && purchase.status === 'CREATED') {
        await this.purchases.verifyAndActivate({
          userId: purchase.userId,
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: sig,
        });
      }
    }
    return { ok: true };
  }
}
