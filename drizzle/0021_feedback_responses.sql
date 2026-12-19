CREATE TABLE "feedback_responses" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"body_feel" smallint NOT NULL,
	"helped" text[],
	"app_ease" smallint,
	"hard" text,
	"takeaway" text,
	"recommend" smallint,
	"next_step" text,
	"testimonial" text,
	"testimonial_consent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feedback_responses_body_feel" CHECK ("feedback_responses"."body_feel" between 1 and 5),
	CONSTRAINT "feedback_responses_app_ease" CHECK ("feedback_responses"."app_ease" is null or "feedback_responses"."app_ease" between 1 and 5),
	CONSTRAINT "feedback_responses_recommend" CHECK ("feedback_responses"."recommend" is null or "feedback_responses"."recommend" between 0 and 10),
	CONSTRAINT "feedback_responses_hard" CHECK ("feedback_responses"."hard" is null or char_length("feedback_responses"."hard") <= 2000),
	CONSTRAINT "feedback_responses_takeaway" CHECK ("feedback_responses"."takeaway" is null or char_length("feedback_responses"."takeaway") <= 2000),
	CONSTRAINT "feedback_responses_testimonial" CHECK ("feedback_responses"."testimonial" is null or char_length("feedback_responses"."testimonial") <= 1000),
	CONSTRAINT "feedback_responses_next_step" CHECK ("feedback_responses"."next_step" is null or "feedback_responses"."next_step" in ('yesodot', 'personal', 'another_challenge', 'not_sure'))
);
--> statement-breakpoint
ALTER TABLE "feedback_responses" ADD CONSTRAINT "feedback_responses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;