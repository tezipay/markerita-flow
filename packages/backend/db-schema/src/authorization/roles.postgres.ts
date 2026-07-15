import {
	boolean,
	index,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid,
	uniqueIndex,
} from 'drizzle-orm/pg-core';

import { tenants } from '../tenancy/tenants.postgres.js';

/**
 * Role lifecycle state.
 */
export const roleState = pgEnum('role_state', ['active', 'disabled']);

/**
 * Represents a role within a tenant.
 *
 * Roles define a collection of permissions that can be
 * assigned to identities.
 *
 * Roles are tenant-scoped, allowing each tenant to define
 * its own authorization model.
 *
 * Examples:
 * - Owner
 * - Administrator
 * - Editor
 * - Viewer
 */
export const roles = pgTable(
	'roles',
	{
		/**
		 * Unique identifier for the role.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Tenant that owns this role.
		 */
		tenantId: uuid('tenant_id')
			.notNull()
			.references(() => tenants.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Human-readable role name.
		 *
		 * Must be unique within a tenant.
		 */
		name: text('name').notNull(),

		/**
		 * Optional description explaining the
		 * purpose of the role.
		 */
		description: text('description'),

		/**
		 * Current lifecycle state.
		 */
		state: roleState('state').notNull().default('active'),

		/**
		 * Indicates whether this is a built-in
		 * system role.
		 *
		 * System roles cannot be modified or deleted.
		 */
		isSystem: boolean('is_system').notNull().default(false),

		/**
		 * When the role was soft deleted.
		 *
		 * A non-null value indicates the role has
		 * been deleted and should no longer be
		 * assignable.
		 */
		deletedAt: timestamp('deleted_at', {
			withTimezone: true,
		}),

		/**
		 * When the role was created.
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * When the role was last modified.
		 */
		updatedAt: timestamp('updated_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		/**
		 * Ensures role names are unique within
		 * a tenant.
		 */
		uniqueIndex('roles_tenant_id_name_uq').on(table.tenantId, table.name),

		/**
		 * Optimizes lookup of roles belonging
		 * to a tenant.
		 */
		index('roles_tenant_id_idx').on(table.tenantId),

		/**
		 * Optimizes filtering by lifecycle state.
		 */
		index('roles_state_idx').on(table.state),

		/**
		 * Optimizes queries for active (non-deleted)
		 * roles.
		 */
		index('roles_deleted_at_idx').on(table.deletedAt),
	],
);
