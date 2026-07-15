import { index, jsonb, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { identities } from '../identity/identities.postgres.js';
import { tenants } from '../tenancy/tenants.postgres.js';

/**
 * Outcome of an audited operation.
 */
export const auditOutcome = pgEnum('audit_outcome', ['success', 'failure']);

/**
 * Stores immutable audit events.
 *
 * Every security-sensitive or business-critical action
 * performed within the platform should create an audit log.
 *
 * Examples:
 * - identity.created
 * - identity.updated
 * - email.verified
 * - password.changed
 * - passkey.registered
 * - session.created
 * - session.revoked
 * - role.created
 * - role.deleted
 * - permission.assigned
 * - invitation.accepted
 */
export const auditLogs = pgTable(
	'audit_logs',
	{
		/**
		 * Unique identifier for the audit event.
		 */
		id: uuid('id').defaultRandom().primaryKey(),

		/**
		 * Tenant in which the event occurred.
		 *
		 * Nullable because some events occur before
		 * tenant resolution.
		 */
		tenantId: uuid('tenant_id').references(() => tenants.id, {
			onDelete: 'set null',
		}),

		/**
		 * Identity responsible for the action.
		 *
		 * Nullable for anonymous operations.
		 */
		identityId: uuid('identity_id').references(() => identities.id, {
			onDelete: 'set null',
		}),

		/**
		 * Event name.
		 *
		 * Examples:
		 * - session.created
		 * - password.changed
		 * - role.assigned
		 */
		event: text('event').notNull(),

		/**
		 * Result of the operation.
		 */
		outcome: auditOutcome('outcome').notNull().default('success'),

		/**
		 * Resource type affected by the event.
		 *
		 * Examples:
		 * - identity
		 * - tenant
		 * - session
		 * - role
		 */
		resourceType: text('resource_type'),

		/**
		 * Identifier of the affected resource.
		 */
		resourceId: uuid('resource_id'),

		/**
		 * Client IP address.
		 */
		ipAddress: text('ip_address'),

		/**
		 * Client user agent.
		 */
		userAgent: text('user_agent'),

		/**
		 * Additional structured event data.
		 *
		 * Examples:
		 * - changed fields
		 * - failure reason
		 * - request metadata
		 */
		metadata: jsonb('metadata').notNull().default({}),

		/**
		 * When the event occurred.
		 */
		createdAt: timestamp('created_at', {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		/**
		 * Optimizes tenant audit queries.
		 */
		index('audit_logs_tenant_id_idx').on(table.tenantId),

		/**
		 * Optimizes identity audit queries.
		 */
		index('audit_logs_identity_id_idx').on(table.identityId),

		/**
		 * Optimizes event filtering.
		 */
		index('audit_logs_event_idx').on(table.event),

		/**
		 * Optimizes resource history lookups.
		 */
		index('audit_logs_resource_idx').on(table.resourceType, table.resourceId),

		/**
		 * Optimizes chronological queries.
		 */
		index('audit_logs_created_at_idx').on(table.createdAt),
	],
);
