/*
  Warnings:

  - Changed the type of `type` on the `ApplicationEvent` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "ApplicationEvent" DROP COLUMN "type",
ADD COLUMN     "type" "ApplicationEventType" NOT NULL,
ALTER COLUMN "occurredAt" SET DEFAULT CURRENT_TIMESTAMP;

-- AddForeignKey
ALTER TABLE "ApplicationEvent" ADD CONSTRAINT "ApplicationEvent_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;
