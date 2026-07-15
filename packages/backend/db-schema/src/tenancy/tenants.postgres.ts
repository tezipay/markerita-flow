import { pgTable, uuid, varchar, timestamp, uniqueIndex, pgEnum } from 'drizzle-orm/pg-core';

export const tenantStatus = pgEnum('tenant_status', ['active', 'suspended', 'deleted']);

/**
 * Tenants represent isolated organizations.
 *
 * Example:
 * - Acme Inc.
 * - Shopify Store A
 * - Internal Enterprise Workspace
 */
export const tenants = pgTable(
	'tenants',
	{
		/**
		 * Unique identifier for the tenant
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Human-readable tenant name
		 */
		name: varchar('name', { length: 255 }).notNull(),

		/**
		 * URL-safe unique identifier
		 *
		 * Example: acme-inc
		 */
		slug: varchar('slug', { length: 100 }).notNull(),

		/**
		 * Current tenant lifecycle state
		 *
		 * Possible values are:
		 * - active
		 * - suspended
		 * - deleted
		 */
		status: tenantStatus('status').notNull().default('active'),

		/**
		 * When the tenant was created
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * When the tenant was last modified
		 */
		updatedAt: timestamp('updated_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [uniqueIndex('tenants_slug_unique').on(table.slug)],
);
