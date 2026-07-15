import { pgTable, uuid, timestamp, uniqueIndex, pgEnum } from 'drizzle-orm/pg-core';
import { identities } from './identities.postgres.js';
import { tenants } from '../tenancy/tenants.postgres.js';

export const identityTenantsMembershipStatus = pgEnum('identity_membership_status', [
	'active',
	'invited',
	'suspended',
]);

/**
 * Defines which tenants an identity belongs to.
 *
 * Important for multi-tenant systems:
 *
 * One person can belong to:
 * - multiple organizations
 * - multiple workspaces
 */
export const identityTenants = pgTable(
	'identity_tenants',
	{
		/**
		 * Unique record identified
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Which identity the tenant belongs to
		 */
		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Which tenant the identity belongs to
		 */
		tenantId: uuid('tenant_id')
			.notNull()
			.references(() => tenants.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Membership state.
		 *
		 * It can have the following values
		 * - active
		 * - invited
		 * - suspended
		 */
		status: identityTenantsMembershipStatus('status').notNull().default('active'),

		/**
		 * When this relationship is created
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		// Prevent duplicate membership
		uniqueIndex('identity_tenant_unique').on(table.identityId, table.tenantId),
	],
);
