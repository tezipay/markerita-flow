import { pgTable, uuid, varchar, text, jsonb, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { identities } from './identities.postgres.js';

/**
 * Stores human profile information.
 *
 * One-to-one relationship i.e. One identity can have only one profile.
 */
export const identityProfiles = pgTable(
	'identity_profiles',
	{
		/**
		 * Unique record identifer for identity profile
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
		 * Perosn First/Given name
		 */
		firstName: varchar('first_name', {
			length: 100,
		}),

		/**
		 * Person Last/Family name
		 */
		lastName: varchar('last_name', {
			length: 100,
		}),

		/**
		 * Preferred display name
		 */
		displayName: varchar('display_name', {
			length: 255,
		}),

		/**
		 * Profile picture location
		 */
		avatarUrl: text('avatar_url'),

		/**
		 * Additional profile metadata
		 *
		 * Example:
		 * {"department":"engineering"}
		 */
		metadata: jsonb('metadata'),

		/**
		 * When identity profile is created
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * When identity profile is updated
		 */
		updatedAt: timestamp('updated_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [uniqueIndex('identity_profiles_identity_unique').on(table.identityId)],
);
