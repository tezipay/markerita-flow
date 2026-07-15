import { index, pgTable, timestamp, uuid, uniqueIndex } from 'drizzle-orm/pg-core';
import { identities } from './identities.postgres.js';
import { tenants } from '../tenancy/tenants.postgres.js';
import { roles } from '../authorization/roles.postgres.js';

/**
 * Assigns roles to identities within a tenant.
 *
 * The same identity can have different roles
 * in different tenants.
 */
export const identityRoles = pgTable(
	'identity_roles',
	{
		/**
		 * Unique identifier.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Assigned identity.
		 */
		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Tenant in which the role is granted.
		 */
		tenantId: uuid('tenant_id')
			.notNull()
			.references(() => tenants.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Assigned role.
		 */
		roleId: uuid('role_id')
			.notNull()
			.references(() => roles.id, {
				onDelete: 'restrict',
			}),

		/**
		 * Assignment timestamp.
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		uniqueIndex('identity_roles_identity_tenant_role_uq').on(
			table.identityId,
			table.tenantId,
			table.roleId,
		),
		index('identity_roles_identity_id_idx').on(table.identityId),
		index('identity_roles_tenant_id_idx').on(table.tenantId),
		index('identity_roles_role_id_idx').on(table.roleId),
	],
);
