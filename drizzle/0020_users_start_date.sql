ALTER TABLE "users" ADD COLUMN "start_date" date;--> statement-breakpoint
-- כל החשבונות הקיימים הם של מחזור דצמבר 2026 (בכוונה, ערך קבוע): מי שנוצר אחרי המיגרציה מקבל את START_DATE בהרשמה.
UPDATE "users" SET "start_date" = '2026-12-07' WHERE "start_date" IS NULL;
