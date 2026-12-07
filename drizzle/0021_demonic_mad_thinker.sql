CREATE TABLE "site_images" (
	"key" varchar(40) PRIMARY KEY NOT NULL,
	"mime" varchar(40) NOT NULL,
	"data" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
