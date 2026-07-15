import { index, pgTable, text, timestamp, uuid, uniqueIndex } from 'drizzle-orm/pg-core';

/**
 * Represents an atomic permission that can be assigned
 * to one or more roles.
 *
 * Examples:
 * - identities.read
 * - identities.create
 * - roles.assign
 * - tenants.update
 */
export const permissions = pgTable(
	'permissions',
	{
		/**
		 * Unique identifier for the permission.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Unique permission identifier.
		 *
		 * Examples:
		 * - identities.read
		 * - tenants.update
		 * - roles.assign
		 */
		name: text('name').notNull(),

		/**
		 * Human-readable description.
		 */
		description: text('description'),

		/**
		 * Creation timestamp.
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * Last modification timestamp.
		 */
		updatedAt: timestamp('updated_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		uniqueIndex('permissions_name_uq').on(table.name),
		index('permissions_name_idx').on(table.name),
	],
);
