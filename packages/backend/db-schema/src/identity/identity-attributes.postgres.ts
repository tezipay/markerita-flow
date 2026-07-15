import { pgTable, uuid, varchar, index, jsonb, timestamp } from 'drizzle-orm/pg-core';
import { identities } from './identities.postgres.js';

/**
 * Flexible identity extension storage.
 *
 * Used for custom attributes.
 *
 * Example:
 * key: employee_id
 * value: "EMP-12345"
 */
export const identityAttributes = pgTable(
	'identity_attributes',
	{
		id: uuid('id').defaultRandom().primaryKey(),

		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		// Attribute name
		key: varchar('key', {
			length: 100,
		}).notNull(),

		// Attribute value
		value: jsonb('value').notNull(),

		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [index('identity_attribute_lookup').on(table.identityId, table.key)],
);
