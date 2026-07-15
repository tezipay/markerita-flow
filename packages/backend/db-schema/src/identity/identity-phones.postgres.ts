import { pgTable, uuid, varchar, boolean, timestamp } from 'drizzle-orm/pg-core';
import { identities } from './identities.postgres.js';

/**
 * Phone numbers linked to identities.
 */
export const identityPhones = pgTable('identity_phones', {
	id: uuid('id').defaultRandom().primaryKey(),

	identityId: uuid('identity_id')
		.notNull()
		.references(() => identities.id, {
			onDelete: 'cascade',
		}),

	// Phone number in normalized format
	phone: varchar('phone', {
		length: 20,
	}).notNull(),

	// Country prefix
	// Example: +91
	countryCode: varchar('country_code', {
		length: 5,
	}),

	isPrimary: boolean('is_primary').notNull().default(false),

	verified: boolean('verified').notNull().default(false),

	createdAt: timestamp('created_at', {
		withTimezone: true,
	})
		.notNull()
		.defaultNow(),
});
