CREATE TYPE "audit_outcome" AS ENUM('success', 'failure');--> statement-breakpoint
CREATE TYPE "credential_status" AS ENUM('active', 'disabled', 'revoked');--> statement-breakpoint
CREATE TYPE "credential_type" AS ENUM('password');--> statement-breakpoint
CREATE TYPE "identity_status" AS ENUM('active', 'blocked', 'deleted');--> statement-breakpoint
CREATE TYPE "identity_membership_status" AS ENUM('active', 'invited', 'suspended');--> statement-breakpoint
CREATE TYPE "tenant_status" AS ENUM('active', 'suspended', 'deleted');--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"tenant_id" uuid,
	"identity_id" uuid,
	"event" text NOT NULL,
	"outcome" "audit_outcome" DEFAULT 'success'::"audit_outcome" NOT NULL,
	"resource_type" text,
	"resource_id" uuid,
	"ip_address" text,
	"user_agent" text,
	"metadata" jsonb DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"device_id" uuid,
	"credential_id" uuid,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"type" "credential_type" NOT NULL,
	"status" "credential_status" DEFAULT 'active'::"credential_status" NOT NULL,
	"name" text,
	"last_used_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "passkey_credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"credential_id" uuid NOT NULL,
	"credential_identifier" text NOT NULL,
	"public_key" text NOT NULL,
	"sign_count" integer DEFAULT 0 NOT NULL,
	"aaguid" text,
	"is_backup_enabled" boolean DEFAULT false NOT NULL,
	"is_backed_up" boolean DEFAULT false NOT NULL,
	"transports" text,
	"last_used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "password_credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"credential_id" uuid NOT NULL,
	"password_hash" text NOT NULL,
	"password_changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "password_credential_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"password_credential_id" uuid NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "devices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"name" text,
	"identifier" text NOT NULL,
	"operating_system" text,
	"operating_system_version" text,
	"client" text,
	"client_version" text,
	"model" text,
	"is_trusted" boolean DEFAULT false NOT NULL,
	"last_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"status" "identity_status" DEFAULT 'active'::"identity_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "identity_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"first_name" varchar(100),
	"last_name" varchar(100),
	"display_name" varchar(255),
	"avatar_url" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identity_attributes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"key" varchar(100) NOT NULL,
	"value" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identity_emails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"email" varchar(320) NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identity_phones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"phone" varchar(20) NOT NULL,
	"country_code" varchar(5),
	"is_primary" boolean DEFAULT false NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identity_roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"tenant_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identity_tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identity_id" uuid NOT NULL,
	"tenant_id" uuid NOT NULL,
	"status" "identity_membership_status" DEFAULT 'active'::"identity_membership_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenant_domains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"tenant_id" uuid NOT NULL,
	"domain" varchar(255) NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"verified_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(255) NOT NULL,
	"slug" varchar(100) NOT NULL,
	"status" "tenant_status" DEFAULT 'active'::"tenant_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "audit_logs_tenant_id_idx" ON "audit_logs" ("tenant_id");--> statement-breakpoint
CREATE INDEX "audit_logs_identity_id_idx" ON "audit_logs" ("identity_id");--> statement-breakpoint
CREATE INDEX "audit_logs_event_idx" ON "audit_logs" ("event");--> statement-breakpoint
CREATE INDEX "audit_logs_resource_idx" ON "audit_logs" ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" ("created_at");--> statement-breakpoint
CREATE INDEX "sessions_identity_id_idx" ON "sessions" ("identity_id");--> statement-breakpoint
CREATE INDEX "sessions_device_id_idx" ON "sessions" ("device_id");--> statement-breakpoint
CREATE INDEX "sessions_credential_id_idx" ON "sessions" ("credential_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" ("expires_at");--> statement-breakpoint
CREATE INDEX "sessions_last_activity_at_idx" ON "sessions" ("last_activity_at");--> statement-breakpoint
CREATE UNIQUE INDEX "permissions_name_uq" ON "permissions" ("name");--> statement-breakpoint
CREATE INDEX "permissions_name_idx" ON "permissions" ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "role_permissions_role_permission_uq" ON "role_permissions" ("role_id","permission_id");--> statement-breakpoint
CREATE INDEX "role_permissions_role_id_idx" ON "role_permissions" ("role_id");--> statement-breakpoint
CREATE INDEX "role_permissions_permission_id_idx" ON "role_permissions" ("permission_id");--> statement-breakpoint
CREATE INDEX "credentials_identity_id_idx" ON "credentials" ("identity_id");--> statement-breakpoint
CREATE INDEX "credentials_type_idx" ON "credentials" ("type");--> statement-breakpoint
CREATE UNIQUE INDEX "passkey_credentials_credential_id_uq" ON "passkey_credentials" ("credential_id");--> statement-breakpoint
CREATE UNIQUE INDEX "passkey_credentials_identifier_uq" ON "passkey_credentials" ("credential_identifier");--> statement-breakpoint
CREATE INDEX "passkey_credentials_identifier_idx" ON "passkey_credentials" ("credential_identifier");--> statement-breakpoint
CREATE UNIQUE INDEX "password_credentials_credential_id_uq" ON "password_credentials" ("credential_id");--> statement-breakpoint
CREATE INDEX "password_credential_history_password_credential_id_idx" ON "password_credential_history" ("password_credential_id");--> statement-breakpoint
CREATE INDEX "devices_identity_id_idx" ON "devices" ("identity_id");--> statement-breakpoint
CREATE INDEX "devices_identifier_idx" ON "devices" ("identifier");--> statement-breakpoint
CREATE INDEX "devices_last_seen_at_idx" ON "devices" ("last_seen_at");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_profiles_identity_unique" ON "identity_profiles" ("identity_id");--> statement-breakpoint
CREATE INDEX "identity_attribute_lookup" ON "identity_attributes" ("identity_id","key");--> statement-breakpoint
CREATE INDEX "identity_email_lookup" ON "identity_emails" ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_roles_identity_tenant_role_uq" ON "identity_roles" ("identity_id","tenant_id","role_id");--> statement-breakpoint
CREATE INDEX "identity_roles_identity_id_idx" ON "identity_roles" ("identity_id");--> statement-breakpoint
CREATE INDEX "identity_roles_tenant_id_idx" ON "identity_roles" ("tenant_id");--> statement-breakpoint
CREATE INDEX "identity_roles_role_id_idx" ON "identity_roles" ("role_id");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_tenant_unique" ON "identity_tenants" ("identity_id","tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tenant_domains_domain_unique" ON "tenant_domains" ("domain");--> statement-breakpoint
CREATE INDEX "tenant_domains_tenant_id_idx" ON "tenant_domains" ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tenants_slug_unique" ON "tenants" ("slug");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_tenant_id_tenants_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_device_id_devices_id_fkey" FOREIGN KEY ("device_id") REFERENCES "devices"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_credential_id_credentials_id_fkey" FOREIGN KEY ("credential_id") REFERENCES "credentials"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "credentials" ADD CONSTRAINT "credentials_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "passkey_credentials" ADD CONSTRAINT "passkey_credentials_credential_id_credentials_id_fkey" FOREIGN KEY ("credential_id") REFERENCES "credentials"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "password_credentials" ADD CONSTRAINT "password_credentials_credential_id_credentials_id_fkey" FOREIGN KEY ("credential_id") REFERENCES "credentials"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "password_credential_history" ADD CONSTRAINT "password_credential_history_z6teU1fj9nyT_fkey" FOREIGN KEY ("password_credential_id") REFERENCES "password_credentials"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "devices" ADD CONSTRAINT "devices_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_profiles" ADD CONSTRAINT "identity_profiles_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_attributes" ADD CONSTRAINT "identity_attributes_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_emails" ADD CONSTRAINT "identity_emails_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_phones" ADD CONSTRAINT "identity_phones_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_roles" ADD CONSTRAINT "identity_roles_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_roles" ADD CONSTRAINT "identity_roles_tenant_id_tenants_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_roles" ADD CONSTRAINT "identity_roles_role_id_roles_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "identity_tenants" ADD CONSTRAINT "identity_tenants_identity_id_identities_id_fkey" FOREIGN KEY ("identity_id") REFERENCES "identities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "identity_tenants" ADD CONSTRAINT "identity_tenants_tenant_id_tenants_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tenant_domains" ADD CONSTRAINT "tenant_domains_tenant_id_tenants_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE;