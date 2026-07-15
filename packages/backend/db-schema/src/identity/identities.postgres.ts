import { pgTable, uuid, timestamp, pgEnum } from 'drizzle-orm/pg-core';

export const identityStatus = pgEnum('identity_status', ['active', 'blocked', 'deleted']);

/**
 * Core identity entity.
 *
 * Represents a person identity.
 *
 * Authentication credentials are intentionally NOT stored here.
 *
 * Example:
 * John Doe = one identity
 * Multiple login methods can authenticate this identity.
 */
export const identities = pgTable('identities', {
	/**
	 * Global identity identifier
	 */
	id: uuid('id').defaultRandom().primaryKey(),

	/**
	 * Identity lifecycle status
	 *
	 * Possible values are:
	 * - active
	 * - blocked
	 * - deleted
	 */
	status: identityStatus('status').notNull().default('active'),

	/**
	 * Identity creation time
	 */
	createdAt: timestamp('created_at', {
		withTimezone: true,
	})
		.notNull()
		.defaultNow(),

	/**
	 * Last update timestamp
	 */
	updatedAt: timestamp('updated_at', {
		withTimezone: true,
	})
		.notNull()
		.defaultNow(),

	/**
	 * Soft deletion timestamp
	 */
	deletedAt: timestamp('deleted_at', {
		withTimezone: true,
	}),
});
