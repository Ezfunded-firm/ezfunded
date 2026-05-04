// JSON serializer fix for BigInt and Decimal types from Prisma.
(BigInt.prototype as any).toJSON = function () { return this.toString(); };
