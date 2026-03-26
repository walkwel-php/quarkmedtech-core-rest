import { SetMetadata } from '@nestjs/common';

export interface AuditMetadata {
  module: string;
  entityName: string; // Can be static string or placeholder like "{entityName}"
  descriptionTemplate: string;
  idPath?: string; // Path to extract entity ID from response (e.g., 'data.id', 'id')
  entityNamePath?: string; // Path to extract entity name from response (e.g., 'data.name', 'name')
  trackChanges?: boolean; // Enable change tracking for update operations
  impact?: 'low' | 'medium' | 'high'; // Optional impact level
}

export const SkipAuditLog = () => SetMetadata('skipAuditLog', true);

export const AuditLog = (metadata: AuditMetadata) =>
  // SetMetadata('auditMetadata', metadata);
  SetMetadata('auditMetadata', {
    impact: 'low', // default
    trackChanges: false,
    ...metadata, // overrides default if provided
  });
