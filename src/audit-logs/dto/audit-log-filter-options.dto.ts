import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  IsDateString,
} from 'class-validator';

/**
 * Audit log-specific sort fields enum
 * Defines all sortable fields for audit log queries
 */
export enum AuditLogSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  ACTION = 'action',
  MODULE = 'module',
  ENTITY_NAME = 'entityName',
  USER_ID = 'userId',
  IP_ADDRESS = 'ipAddress',
}

/**
 * Audit log-specific action field enum
 * Defines all action fields for audit log queries
 */
export enum AuditLogActionField {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  ERROR = 'ERROR',
  VIEW = 'VIEW',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
}

/**
 * Audit log-specific filter properties
 */
export interface IAuditLogFilters {
  action?: AuditLogActionField | AuditLogActionField[];
  module?: string | string[];
  impact?: string | string[];
  entityName?: string | string[];
  userId?: string | string[];
  ipAddress?: string | string[];
  dateFrom?: string;
  dateTo?: string;
}

/**
 * Comprehensive audit log query DTO
 * Provides: page, limit, search, action, module, orderBy, order, and date filters
 */
export class AuditLogQueryDto {
  @ApiPropertyOptional({
    description: 'Page number for pagination',
    type: Number,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    type: Number,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description:
      'Search term for text-based filtering across description, entity name, and module',
    type: String,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: AuditLogActionField,
    description: 'Filter by specific action (case-insensitive)',
  })
  @IsOptional()
  @IsEnum(AuditLogActionField)
  @Transform(({ value }) => value?.toUpperCase())
  @Type(() => String)
  action?: AuditLogActionField;

  @ApiPropertyOptional({
    description: 'Filter by specific module',
    type: String,
  })
  @IsOptional()
  @IsString()
  module?: string;

  @ApiPropertyOptional({
    description: 'Filter by specific impact level',
    type: String,
  })
  @IsOptional()
  @IsString()
  impact?: string;

  @ApiPropertyOptional({
    description: 'Filter by specific entity name',
    type: String,
  })
  @IsOptional()
  @IsString()
  entityName?: string;

  @ApiPropertyOptional({
    description: 'Filter by specific user ID',
    type: String,
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    description: 'Filter by IP address',
    type: String,
  })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({
    description: 'Filter from date (ISO 8601 format)',
    type: String,
  })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({
    description: 'Filter to date (ISO 8601 format)',
    type: String,
  })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({
    enum: AuditLogSortField,
    description: 'Field to sort audit logs by',
    default: AuditLogSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(AuditLogSortField)
  @Type(() => String)
  orderBy?: AuditLogSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort direction',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  @Transform(({ value }) => value?.toUpperCase())
  order?: 'ASC' | 'DESC' = 'DESC';
}
