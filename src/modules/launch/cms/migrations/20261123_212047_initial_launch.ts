import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "nerlev_cms"."enum_users_role" AS ENUM('admin', 'pickup_operator');
  CREATE TYPE "nerlev_cms"."enum_churches_status" AS ENUM('draft', 'active', 'suspended', 'archived');
  CREATE TYPE "nerlev_cms"."enum_pickup_points_appointment_mode" AS ENUM('after_ready_notice');
  CREATE TYPE "nerlev_cms"."enum_pickup_points_status" AS ENUM('draft', 'active', 'suspended', 'archived');
  CREATE TYPE "nerlev_cms"."enum_campaigns_book_code" AS ENUM('S01');
  CREATE TYPE "nerlev_cms"."enum_campaigns_edition_language" AS ENUM('pt');
  CREATE TYPE "nerlev_cms"."enum_campaigns_status" AS ENUM('draft', 'active', 'closed', 'suspended', 'archived');
  CREATE TYPE "nerlev_cms"."enum_partner_requests_locale" AS ENUM('pt', 'en', 'es', 'fr');
  CREATE TYPE "nerlev_cms"."enum_partner_requests_status" AS ENUM('new', 'reviewing', 'contacted', 'closed');
  CREATE TYPE "nerlev_cms"."enum_support_requests_locale" AS ENUM('pt', 'en', 'es', 'fr');
  CREATE TYPE "nerlev_cms"."enum_support_requests_status" AS ENUM('new', 'reviewing', 'replied', 'closed');
  CREATE TYPE "nerlev_cms"."enum_launch_international_destinations_book_code" AS ENUM('S01', 'B01');
  CREATE TYPE "nerlev_cms"."enum_launch_international_destinations_edition_language" AS ENUM('pt', 'en', 'es', 'fr');
  CREATE TYPE "nerlev_cms"."enum_launch_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "nerlev_cms"."enum_launch_offer_status" AS ENUM('draft', 'active', 'closed');
  CREATE TABLE "nerlev_cms"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."users" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"role" "nerlev_cms"."enum_users_role" DEFAULT 'pickup_operator' NOT NULL,
  	"disabled" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "nerlev_cms"."users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"pickup_points_id" uuid
  );
  
  CREATE TABLE "nerlev_cms"."churches" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"external_key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"country" varchar DEFAULT 'PT',
  	"city" varchar,
  	"promotes_campaign" boolean DEFAULT false,
  	"provides_pickup" boolean DEFAULT false,
  	"participation_confirmed" boolean DEFAULT false,
  	"private_contact" varchar,
  	"published_at" timestamp(3) with time zone,
  	"status" "nerlev_cms"."enum_churches_status" DEFAULT 'draft' NOT NULL,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."pickup_points" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"external_key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"church_id" uuid NOT NULL,
  	"country" varchar DEFAULT 'PT',
  	"city" varchar,
  	"address_line1" varchar,
  	"address_line2" varchar,
  	"postal_code" varchar,
  	"address_confirmed" boolean DEFAULT false,
  	"instructions" varchar,
  	"appointment_mode" "nerlev_cms"."enum_pickup_points_appointment_mode" DEFAULT 'after_ready_notice' NOT NULL,
  	"public_email" varchar DEFAULT 'baxhentech@gmail.com',
  	"public_whatsapp_url" varchar DEFAULT 'https://wa.me/351932529986',
  	"status" "nerlev_cms"."enum_pickup_points_status" DEFAULT 'draft' NOT NULL,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."campaigns" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"external_key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"church_id" uuid NOT NULL,
  	"pickup_point_id" uuid,
  	"book_code" "nerlev_cms"."enum_campaigns_book_code" DEFAULT 'S01' NOT NULL,
  	"edition_language" "nerlev_cms"."enum_campaigns_edition_language" DEFAULT 'pt' NOT NULL,
  	"status" "nerlev_cms"."enum_campaigns_status" DEFAULT 'draft' NOT NULL,
  	"published_at" timestamp(3) with time zone,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."partner_requests" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"reference" varchar NOT NULL,
  	"organisation_name" varchar NOT NULL,
  	"contact_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"city" varchar NOT NULL,
  	"locale" "nerlev_cms"."enum_partner_requests_locale" NOT NULL,
  	"promote" boolean DEFAULT false,
  	"pickup" boolean DEFAULT false,
  	"message" varchar NOT NULL,
  	"status" "nerlev_cms"."enum_partner_requests_status" DEFAULT 'new' NOT NULL,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."support_requests" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"reference" varchar NOT NULL,
  	"name" varchar,
  	"email" varchar NOT NULL,
  	"customer_reference" varchar,
  	"locale" "nerlev_cms"."enum_support_requests_locale" NOT NULL,
  	"subject" varchar NOT NULL,
  	"message" varchar NOT NULL,
  	"status" "nerlev_cms"."enum_support_requests_status" DEFAULT 'new' NOT NULL,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."payload_kv" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."payload_locked_documents" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" uuid,
  	"churches_id" uuid,
  	"pickup_points_id" uuid,
  	"campaigns_id" uuid,
  	"partner_requests_id" uuid,
  	"support_requests_id" uuid
  );
  
  CREATE TABLE "nerlev_cms"."payload_preferences" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" uuid
  );
  
  CREATE TABLE "nerlev_cms"."payload_migrations" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nerlev_cms"."launch_international_destinations" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"book_code" "nerlev_cms"."enum_launch_international_destinations_book_code" DEFAULT 'S01' NOT NULL,
  	"country" varchar NOT NULL,
  	"edition_language" "nerlev_cms"."enum_launch_international_destinations_edition_language" NOT NULL,
  	"edition_title" varchar NOT NULL,
  	"url" varchar NOT NULL,
  	"verified" boolean DEFAULT false,
  	"verified_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "nerlev_cms"."launch" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"publication_status" "nerlev_cms"."enum_launch_publication_status" DEFAULT 'draft' NOT NULL,
  	"seller_brand" varchar DEFAULT 'Baxhen',
  	"seller_legal_name" varchar DEFAULT 'LEONARDO REBOUCAS BATISTA & CIA LTDA',
  	"seller_tax_id_type" varchar DEFAULT 'CNPJ',
  	"seller_tax_id" varchar DEFAULT '44.388.658/0001-98',
  	"seller_address" varchar DEFAULT 'Avenida Paulista, 1636, Conj. 4, Bela Vista, São Paulo — SP, CEP 01310-200, Brasil',
  	"seller_country" varchar DEFAULT 'BR',
  	"support_email" varchar DEFAULT 'baxhentech@gmail.com',
  	"support_whatsapp_url" varchar DEFAULT 'https://wa.me/351932529986',
  	"offer_external_key" varchar DEFAULT 'nerlev-s01-pt-2026' NOT NULL,
  	"offer_revision" numeric DEFAULT 1 NOT NULL,
  	"offer_book_title" varchar DEFAULT 'Ele tomou o meu lugar — Uma história de Davi' NOT NULL,
  	"offer_unit_amount_minor" numeric DEFAULT 1000 NOT NULL,
  	"offer_status" "nerlev_cms"."enum_launch_offer_status" DEFAULT 'draft' NOT NULL,
  	"offer_closes_on" varchar DEFAULT '2026-12-25' NOT NULL,
  	"offer_opens_at" timestamp(3) with time zone,
  	"offer_closing_at" timestamp(3) with time zone,
  	"offer_terms_version" varchar,
  	"offer_privacy_version" varchar,
  	"offer_legal_ready" boolean DEFAULT false,
  	"offer_payment_enabled" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "nerlev_cms"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "nerlev_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "nerlev_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."users_rels" ADD CONSTRAINT "users_rels_pickup_points_fk" FOREIGN KEY ("pickup_points_id") REFERENCES "nerlev_cms"."pickup_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."pickup_points" ADD CONSTRAINT "pickup_points_church_id_churches_id_fk" FOREIGN KEY ("church_id") REFERENCES "nerlev_cms"."churches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."campaigns" ADD CONSTRAINT "campaigns_church_id_churches_id_fk" FOREIGN KEY ("church_id") REFERENCES "nerlev_cms"."churches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."campaigns" ADD CONSTRAINT "campaigns_pickup_point_id_pickup_points_id_fk" FOREIGN KEY ("pickup_point_id") REFERENCES "nerlev_cms"."pickup_points"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "nerlev_cms"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "nerlev_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_churches_fk" FOREIGN KEY ("churches_id") REFERENCES "nerlev_cms"."churches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pickup_points_fk" FOREIGN KEY ("pickup_points_id") REFERENCES "nerlev_cms"."pickup_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "nerlev_cms"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partner_requests_fk" FOREIGN KEY ("partner_requests_id") REFERENCES "nerlev_cms"."partner_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_support_requests_fk" FOREIGN KEY ("support_requests_id") REFERENCES "nerlev_cms"."support_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "nerlev_cms"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "nerlev_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nerlev_cms"."launch_international_destinations" ADD CONSTRAINT "launch_international_destinations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "nerlev_cms"."launch"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "nerlev_cms"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "nerlev_cms"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "nerlev_cms"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "nerlev_cms"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "nerlev_cms"."users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "nerlev_cms"."users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "nerlev_cms"."users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "nerlev_cms"."users_rels" USING btree ("path");
  CREATE INDEX "users_rels_pickup_points_id_idx" ON "nerlev_cms"."users_rels" USING btree ("pickup_points_id");
  CREATE UNIQUE INDEX "churches_external_key_idx" ON "nerlev_cms"."churches" USING btree ("external_key");
  CREATE UNIQUE INDEX "churches_slug_idx" ON "nerlev_cms"."churches" USING btree ("slug");
  CREATE INDEX "churches_updated_at_idx" ON "nerlev_cms"."churches" USING btree ("updated_at");
  CREATE INDEX "churches_created_at_idx" ON "nerlev_cms"."churches" USING btree ("created_at");
  CREATE UNIQUE INDEX "pickup_points_external_key_idx" ON "nerlev_cms"."pickup_points" USING btree ("external_key");
  CREATE INDEX "pickup_points_church_idx" ON "nerlev_cms"."pickup_points" USING btree ("church_id");
  CREATE INDEX "pickup_points_updated_at_idx" ON "nerlev_cms"."pickup_points" USING btree ("updated_at");
  CREATE INDEX "pickup_points_created_at_idx" ON "nerlev_cms"."pickup_points" USING btree ("created_at");
  CREATE UNIQUE INDEX "campaigns_external_key_idx" ON "nerlev_cms"."campaigns" USING btree ("external_key");
  CREATE UNIQUE INDEX "campaigns_slug_idx" ON "nerlev_cms"."campaigns" USING btree ("slug");
  CREATE INDEX "campaigns_church_idx" ON "nerlev_cms"."campaigns" USING btree ("church_id");
  CREATE INDEX "campaigns_pickup_point_idx" ON "nerlev_cms"."campaigns" USING btree ("pickup_point_id");
  CREATE INDEX "campaigns_updated_at_idx" ON "nerlev_cms"."campaigns" USING btree ("updated_at");
  CREATE INDEX "campaigns_created_at_idx" ON "nerlev_cms"."campaigns" USING btree ("created_at");
  CREATE UNIQUE INDEX "partner_requests_reference_idx" ON "nerlev_cms"."partner_requests" USING btree ("reference");
  CREATE INDEX "partner_requests_updated_at_idx" ON "nerlev_cms"."partner_requests" USING btree ("updated_at");
  CREATE INDEX "partner_requests_created_at_idx" ON "nerlev_cms"."partner_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "support_requests_reference_idx" ON "nerlev_cms"."support_requests" USING btree ("reference");
  CREATE INDEX "support_requests_updated_at_idx" ON "nerlev_cms"."support_requests" USING btree ("updated_at");
  CREATE INDEX "support_requests_created_at_idx" ON "nerlev_cms"."support_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "nerlev_cms"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "nerlev_cms"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "nerlev_cms"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "nerlev_cms"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_churches_id_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("churches_id");
  CREATE INDEX "payload_locked_documents_rels_pickup_points_id_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("pickup_points_id");
  CREATE INDEX "payload_locked_documents_rels_campaigns_id_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("campaigns_id");
  CREATE INDEX "payload_locked_documents_rels_partner_requests_id_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("partner_requests_id");
  CREATE INDEX "payload_locked_documents_rels_support_requests_id_idx" ON "nerlev_cms"."payload_locked_documents_rels" USING btree ("support_requests_id");
  CREATE INDEX "payload_preferences_key_idx" ON "nerlev_cms"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "nerlev_cms"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "nerlev_cms"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "nerlev_cms"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "nerlev_cms"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "nerlev_cms"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "nerlev_cms"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "nerlev_cms"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "nerlev_cms"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "launch_international_destinations_order_idx" ON "nerlev_cms"."launch_international_destinations" USING btree ("_order");
  CREATE INDEX "launch_international_destinations_parent_id_idx" ON "nerlev_cms"."launch_international_destinations" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "nerlev_cms"."users_sessions" CASCADE;
  DROP TABLE "nerlev_cms"."users" CASCADE;
  DROP TABLE "nerlev_cms"."users_rels" CASCADE;
  DROP TABLE "nerlev_cms"."churches" CASCADE;
  DROP TABLE "nerlev_cms"."pickup_points" CASCADE;
  DROP TABLE "nerlev_cms"."campaigns" CASCADE;
  DROP TABLE "nerlev_cms"."partner_requests" CASCADE;
  DROP TABLE "nerlev_cms"."support_requests" CASCADE;
  DROP TABLE "nerlev_cms"."payload_kv" CASCADE;
  DROP TABLE "nerlev_cms"."payload_locked_documents" CASCADE;
  DROP TABLE "nerlev_cms"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "nerlev_cms"."payload_preferences" CASCADE;
  DROP TABLE "nerlev_cms"."payload_preferences_rels" CASCADE;
  DROP TABLE "nerlev_cms"."payload_migrations" CASCADE;
  DROP TABLE "nerlev_cms"."launch_international_destinations" CASCADE;
  DROP TABLE "nerlev_cms"."launch" CASCADE;
  DROP TYPE "nerlev_cms"."enum_users_role";
  DROP TYPE "nerlev_cms"."enum_churches_status";
  DROP TYPE "nerlev_cms"."enum_pickup_points_appointment_mode";
  DROP TYPE "nerlev_cms"."enum_pickup_points_status";
  DROP TYPE "nerlev_cms"."enum_campaigns_book_code";
  DROP TYPE "nerlev_cms"."enum_campaigns_edition_language";
  DROP TYPE "nerlev_cms"."enum_campaigns_status";
  DROP TYPE "nerlev_cms"."enum_partner_requests_locale";
  DROP TYPE "nerlev_cms"."enum_partner_requests_status";
  DROP TYPE "nerlev_cms"."enum_support_requests_locale";
  DROP TYPE "nerlev_cms"."enum_support_requests_status";
  DROP TYPE "nerlev_cms"."enum_launch_international_destinations_book_code";
  DROP TYPE "nerlev_cms"."enum_launch_international_destinations_edition_language";
  DROP TYPE "nerlev_cms"."enum_launch_publication_status";
  DROP TYPE "nerlev_cms"."enum_launch_offer_status";`)
}
