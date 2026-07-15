import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { passwordCredentials } from './password-credentials.postgres.js';

/**
 * Stores historical password hashes for a password credential.
 *
 * This table is used to enforce password reuse policies, such as:
 * - Last 3 passwords cannot be reused
 * - Last 5 passwords cannot be reused
 * - Passwords cannot be reused within 365 days
 *
 * Each record represents a password that was previously
 * assigned to a password credential.
 */
export const passwordCredentialHistory = pgTable(
	'password_credential_history',
	{
		/**
		 * Unique identifier for the history record.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Password credential this history belongs to.
		 */
		passwordCredentialId: uuid('password_credential_id')
			.notNull()
			.references(() => passwordCredentials.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Historical password hash.
		 *
		 * Never store plaintext passwords.
		 *
		 * Recommended algorithms:
		 * - Argon2id
		 * - scrypt
		 * - bcrypt
		 */
		passwordHash: text('password_hash').notNull(),

		/**
		 * When this password became inactive.
		 *
		 * Typically, this is the moment the password
		 * was replaced by a new one.
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		/**
		 * Optimizes retrieval of password history
		 * for a credential.
		 */
		index('password_credential_history_password_credential_id_idx').on(table.passwordCredentialId),
	],
);
