-- AlterTable
ALTER TABLE "orders" ADD COLUMN "paymentMethod" TEXT NOT NULL DEFAULT 'COD';

-- AlterTable
ALTER TABLE "order_items" ADD COLUMN "productThumbnail" TEXT;
