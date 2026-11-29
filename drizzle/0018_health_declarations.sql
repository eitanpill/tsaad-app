CREATE TABLE "health_declarations" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"version" text NOT NULL,
	"status" text NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "health_declarations_status" CHECK ("health_declarations"."status" in ('no_known_condition', 'doctor_cleared')),
	CONSTRAINT "health_declarations_version" CHECK (char_length("health_declarations"."version") between 1 and 32)
);
--> statement-breakpoint
ALTER TABLE "health_declarations" ADD CONSTRAINT "health_declarations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;