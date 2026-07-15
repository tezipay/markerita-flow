import {
	pgTable,
	uuid,
	varchar,
	boolean,
	timestamp,
	uniqueIndex,
	index,
} from 'drizzle-orm/pg-core';
import { tenants } from './tenants.postgres.js';

/**
 * Stores domains associated with a tenant.
 *
 * A tenant can have multiple domains:
 *
 * Example:
 * - acme.com
 * - app.acme.com
 *
 * Domain lifecycle is managed through status.
 *
 * Authentication can use this table for:
 * - tenant discovery
 * - custom login domains
 * - enterprise SSO routing
 */
export const tenantDomains = pgTable(
	'tenant_domains',
	{
		/**
		 * Unique identifier for the domain record.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Tenant that owns this domain.
		 */
		tenantId: uuid('tenant_id')
			.notNull()
			.references(() => tenants.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Fully qualified domain name.
		 *
		 * Examples:
		 * - acme.com
		 * - login.acme.com
		 */
		domain: varchar('domain', {
			length: 255,
		}).notNull(),

		/**
		 * Defines the primary domain of a tenant.
		 *
		 * A tenant can use this as:
		 * - default login domain
		 * - canonical tenant URL
		 */
		isPrimary: boolean('is_primary').notNull().default(false),

		/**
		 * Wheather the domain or verified or not
		 */
		isVerified: boolean('is_verified').notNull().default(false),

		/**
		 * When the domain was added.
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * when the domain is updated
		 */
		updatedAt: timestamp('updated_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * when the domain is verified
		 */
		verifiedAt: timestamp('verified_at', {
			withTimezone: true,
		}),
	},
	(table) => [
		/**
		 * A domain belong to only one tenant.
		 */
		uniqueIndex('tenant_domains_domain_unique').on(table.domain),

		/**
		 * Optimizes tenant domain lookup.
		 */
		index('tenant_domains_tenant_id_idx').on(table.tenantId),
	],
);
