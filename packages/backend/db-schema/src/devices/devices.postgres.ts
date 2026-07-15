import { boolean, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { identities } from '../identity/identities.postgres.js';

/**
 * Represents a device that has authenticated
 * with an identity.
 *
 * A device may have multiple sessions over time.
 */
export const devices = pgTable(
	'devices',
	{
		/**
		 * Unique identifier for the device.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Device owner.
		 */
		identityId: uuid('identity_id')
			.notNull()
			.references(() => identities.id, {
				onDelete: 'cascade',
			}),

		/**
		 * Human-friendly device name.
		 *
		 * Examples:
		 * - John's MacBook Pro
		 * - iPhone 16 Pro
		 * - Work Laptop
		 */
		name: text('name'),

		/**
		 * Stable device identifier generated
		 * by the client.
		 *
		 * This is not the WebAuthn credential ID.
		 */
		identifier: text('identifier').notNull(),

		/**
		 * Operating system.
		 *
		 * Examples:
		 * - macOS
		 * - Windows
		 * - Android
		 * - iOS
		 */
		operatingSystem: text('operating_system'),

		/**
		 * Operating system version.
		 */
		operatingSystemVersion: text('operating_system_version'),

		/**
		 * Browser or client application.
		 *
		 * Examples:
		 * - Chrome
		 * - Safari
		 * - Firefox
		 * - Mobile App
		 */
		client: text('client'),

		/**
		 * Client version.
		 */
		clientVersion: text('client_version'),

		/**
		 * Device model.
		 *
		 * Examples:
		 * - MacBook Pro
		 * - iPhone 16 Pro
		 * - Pixel 9
		 */
		model: text('model'),

		/**
		 * Indicates whether this device
		 * has been marked as trusted.
		 */
		isTrusted: boolean('is_trusted').notNull().default(false),

		/**
		 * Last activity recorded for this device.
		 */
		lastSeenAt: timestamp('last_seen_at', {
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
		 * Optimizes lookup of devices
		 * belonging to an identity.
		 */
		index('devices_identity_id_idx').on(table.identityId),

		/**
		 * Optimizes lookup by client-generated
		 * identifier.
		 */
		index('devices_identifier_idx').on(table.identifier),

		/**
		 * Optimizes recent activity queries.
		 */
		index('devices_last_seen_at_idx').on(table.lastSeenAt),
	],
);
