import { index, pgTable, timestamp, uuid, uniqueIndex } from 'drizzle-orm/pg-core';

import { permissions } from './permissions.postgres.js';
import { roles } from './roles.postgres.js';

/**
 * Associates permissions with roles.
 *
 * A role can have many permissions.
 * A permission can belong to many roles.
 */
export const rolePermissions = pgTable(
	'role_permissions',
	{
		/**
		 * Unique identifier.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Role receiving the permission.
		 */
		roleId: uuid('role_id')
			.notNull()
			.references(() => roles.id, {
				onDelete: 'restrict',
			}),

		/**
		 * Assigned permission.
		 */
		permissionId: uuid('permission_id')
			.notNull()
			.references(() => permissions.id, {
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
		uniqueIndex('role_permissions_role_permission_uq').on(table.roleId, table.permissionId),
		index('role_permissions_role_id_idx').on(table.roleId),
		index('role_permissions_permission_id_idx').on(table.permissionId),
	],
);
