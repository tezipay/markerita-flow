import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { identities } from '../identity/identities.postgres.js';

/**
 * Supported credential types.
 *
 * New types can be added as the platform evolves.
 */
export const credentialType = pgEnum('credential_type', [
	'password',
	// 'passkey',
	// 'federated', // (oauth, saml etc)
	// 'email_otp',
	// 'sms_otp',
	// 'magic_link',
]);

/**
 * Credential lifecycle states.
 */
export const credentialStatus = pgEnum('credential_status', ['active', 'disabled', 'revoked']);

/**
 * Represents an authentication credential owned by an identity.
 *
 * A credential describes *how* an identity can authenticate.
 *
 * The credential itself contains only metadata common to all
 * authentication methods. Type-specific data is stored in
 * dedicated tables.
 *
 * Examples:
 *
 * credentials
 * ├── password_credentials
 * ├── passkey_credentials
 * ├── federated_credentials
 * ├── email_otp_credentials
 * ├── sms_otp_credentials
 * └── magic_link_credentials
 */
export const credentials = pgTable(
	'credentials',
	{
		/**
		 * Unique identifier for the credential.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Identity that owns this credential.
		 */
		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Authentication method.
		 */
		type: credentialType('type').notNull(),

		/**
		 * Current credential lifecycle state.
		 */
		status: credentialStatus('status').notNull().default('active'),

		/**
		 * Human-readable name.
		 *
		 * Examples:
		 * - MacBook Pro
		 * - iPhone 16
		 * - Google
		 * - GitHub
		 */
		name: text('name'),

		/**
		 * Last successful authentication using
		 * this credential.
		 */
		lastUsedAt: timestamp('last_used_at', {
			withTimezone: true,
		}),

		/**
		 * When the credential expires.
		 *
		 * Null indicates the credential does not expire.
		 */
		expiresAt: timestamp('expires_at', {
			withTimezone: true,
		}),

		/**
		 * When the credential was created.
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

		/**
		 * Soft deletion timestamp.
		 */
		deletedAt: timestamp('deleted_at', {
			withTimezone: true,
		}),
	},
	(table) => [
		/**
		 * Optimizes lookup of all credentials
		 * belonging to an identity.
		 */
		index('credentials_identity_id_idx').on(table.identityId),

		/**
		 * Optimizes filtering by credential type.
		 */
		index('credentials_type_idx').on(table.type),
	],
);
