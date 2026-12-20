-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "bundleDiscountPct" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "bundleMinQty" INTEGER NOT NULL DEFAULT 3;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "discountCents" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "pixCopyPaste" TEXT,
ADD COLUMN     "pixQrCodeBase64" TEXT;
