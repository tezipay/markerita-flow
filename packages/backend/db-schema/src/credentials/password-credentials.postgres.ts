import { pgTable, uuid, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { credentials } from './credentials.postgres.js';

/**
 * Password-specific credential information.
 *
 * Stores the password hash and metadata required
 * to authenticate using a password.
 *
 * There is exactly one password credential record
 * for each credential of type "password".
 */
export const passwordCredentials = pgTable(
	'password_credentials',
	{
		/**
		 * Unique identifier for the password credential.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Parent credential.
		 *
		 * Must reference a credential whose type is "password".
		 */
		credentialId: uuid('credential_id')
			.notNull()
			.references(() => credentials.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Password hash.
		 *
		 * This should never contain the plaintext password.
		 *
		 * Recommended:
		 * - Argon2id
		 * - scrypt
		 * - bcrypt (legacy compatibility)
		 */
		passwordHash: text('password_hash').notNull(),

		/**
		 * When the password was last changed.
		 *
		 * Used for:
		 * - password expiry
		 * - security audits
		 * - forced password rotation
		 */
		passwordChangedAt: timestamp('password_changed_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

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
		/**
		 * Ensures a credential has at most one
		 * password credential record.
		 */
		uniqueIndex('password_credentials_credential_id_uq').on(table.credentialId),
	],
);
