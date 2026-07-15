import { index, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';
import { devices } from '../devices/devices.postgres.js';
import { credentials } from '../credentials/credentials.postgres.js';
import { identities } from '../identity/identities.postgres.js';

/**
 * Represents an authenticated session.
 *
 * A session is created after an identity successfully
 * authenticates using one of its registered credentials.
 *
 * A device may own multiple sessions over time.
 */
export const sessions = pgTable(
	'sessions',
	{
		/**
		 * Unique identifier for the session.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Authenticated identity.
		 */
		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Device from which the session originated.
		 *
		 * Nullable because some authentication flows
		 * may not have an associated device.
		 */
		deviceId: uuid('device_id').references(() => devices.id, {
			onDelete: 'set null',
		}),

		/**
		 * Credential used to authenticate.
		 *
		 * Examples:
		 * - Password
		 * - Passkey
		 */
		credentialId: uuid('credential_id').references(() => credentials.id, {
			onDelete: 'set null',
		}),

		/**
		 * Last observed activity for the session.
		 */
		lastActivityAt: timestamp('last_activity_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),

		/**
		 * When the session expires.
		 */
		expiresAt: timestamp('expires_at', {
			withTimezone: true,
		}).notNull(),

		/**
		 * When the session was revoked.
		 *
		 * Null indicates the session is still active.
		 */
		revokedAt: timestamp('revoked_at', {
			withTimezone: true,
		}),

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
		 * Optimizes lookup of sessions
		 * belonging to an identity.
		 */
		index('sessions_identity_id_idx').on(table.identityId),

		/**
		 * Optimizes lookup of sessions
		 * for a device.
		 */
		index('sessions_device_id_idx').on(table.deviceId),

		/**
		 * Optimizes lookup by credential.
		 */
		index('sessions_credential_id_idx').on(table.credentialId),

		/**
		 * Optimizes cleanup of expired sessions.
		 */
		index('sessions_expires_at_idx').on(table.expiresAt),

		/**
		 * Optimizes activity tracking.
		 */
		index('sessions_last_activity_at_idx').on(table.lastActivityAt),
	],
);
