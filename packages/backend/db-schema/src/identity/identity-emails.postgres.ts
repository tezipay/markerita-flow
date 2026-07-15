import { pgTable, uuid, varchar, boolean, timestamp, index } from 'drizzle-orm/pg-core';
import { identities } from './identities.postgres.js';

/**
 * Email addresses associated with identity.
 *
 * Authentication may later use these emails,
 * but ownership of the email belongs to Identity.
 */
export const identityEmails = pgTable(
	'identity_emails',
	{
		/**
		 * Unique identifier for the record
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Identity owner
		 */
		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Email address
		 */
		email: varchar('email', {
			length: 320,
		}).notNull(),

		/**
		 * Is email primary contact
		 */
		isPrimary: boolean('is_primary').notNull().default(false),

		/**
		 * Ownership verification state
		 */
		verified: boolean('verified').notNull().default(false),

		/**
		 * When the record was created
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [index('identity_email_lookup').on(table.email)],
);
