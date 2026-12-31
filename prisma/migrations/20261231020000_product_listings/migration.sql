-- CreateEnum
CREATE TYPE "ListingStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "product_grades" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_grades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_listings" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "grade_id" TEXT NOT NULL,
    "product_name" TEXT NOT NULL DEFAULT 'Makhana',
    "description" TEXT NOT NULL DEFAULT '',
    "quality_description" TEXT,
    "packaging_type" TEXT,
    "price_per_kg" DECIMAL(12,2) NOT NULL,
    "stock_kg" DECIMAL(12,3) NOT NULL,
    "minimum_order_kg" DECIMAL(12,3) NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Bihar',
    "district" TEXT NOT NULL,
    "city" TEXT,
    "village" TEXT,
    "status" "ListingStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listing_images" (
    "id" TEXT NOT NULL,
    "listing_id" TEXT NOT NULL,
    "storage_key" TEXT NOT NULL,
    "alt_text" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listing_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listing_price_history" (
    "id" TEXT NOT NULL,
    "listing_id" TEXT NOT NULL,
    "changed_by_id" TEXT NOT NULL,
    "price_per_kg" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listing_price_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listing_stock_history" (
    "id" TEXT NOT NULL,
    "listing_id" TEXT NOT NULL,
    "changed_by_id" TEXT NOT NULL,
    "stock_kg" DECIMAL(12,3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listing_stock_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_grades_name_key" ON "product_grades"("name");

-- CreateIndex
CREATE INDEX "product_listings_status_district_grade_id_updated_at_idx" ON "product_listings"("status", "district", "grade_id", "updated_at");

-- CreateIndex
CREATE INDEX "product_listings_owner_id_status_updated_at_idx" ON "product_listings"("owner_id", "status", "updated_at");

-- CreateIndex
CREATE INDEX "listing_images_listing_id_sort_order_idx" ON "listing_images"("listing_id", "sort_order");

-- CreateIndex
CREATE INDEX "listing_price_history_listing_id_created_at_idx" ON "listing_price_history"("listing_id", "created_at");

-- CreateIndex
CREATE INDEX "listing_stock_history_listing_id_created_at_idx" ON "listing_stock_history"("listing_id", "created_at");

-- AddForeignKey
ALTER TABLE "product_listings" ADD CONSTRAINT "product_listings_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_listings" ADD CONSTRAINT "product_listings_grade_id_fkey" FOREIGN KEY ("grade_id") REFERENCES "product_grades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_images" ADD CONSTRAINT "listing_images_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "product_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_price_history" ADD CONSTRAINT "listing_price_history_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "product_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_price_history" ADD CONSTRAINT "listing_price_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_stock_history" ADD CONSTRAINT "listing_stock_history_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "product_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_stock_history" ADD CONSTRAINT "listing_stock_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


INSERT INTO "product_grades" ("id", "name", "description", "active", "sort_order", "created_at", "updated_at") VALUES
  ('grade_4_sutta', '4 Sutta', NULL, true, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('grade_5_sutta', '5 Sutta', NULL, true, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('grade_6_sutta', '6 Sutta', NULL, true, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('grade_7_sutta', '7 Sutta', NULL, true, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('grade_8_sutta', '8 Sutta', NULL, true, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('grade_custom', 'Other / Custom Grade', 'Add quality measurement details in the listing description.', true, 99, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
