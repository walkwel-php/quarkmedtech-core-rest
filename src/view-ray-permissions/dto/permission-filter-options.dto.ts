import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Department-specific sort fields enum
 * Defines all sortable fields for permission queries
 */
export enum PermissionSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  LABEL_NAME = 'label_name',
  LABEL_STATUS = 'label_status',
}

/**
 * Permission-specific status field enum
 * Defines all status fields for permission queries
 */
export enum PermissionStatusField {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

/**
 * Permission-specific filter properties
 */
export interface IPermissionFilters {
  label_name?: string[];
  label_status?: PermissionStatusField[];
}

/**
 * Comprehensive permission query DTO
 * Provides: page, limit, search, tags, orderBy, order, and templateIds
 */
export class PermissionQueryDto {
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
    description: 'Search term for text-based filtering',
    type: String,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: PermissionStatusField,
    description: 'Field to filter by status',
    default: PermissionStatusField.ACTIVE,
  })
  @IsOptional()
  @IsEnum(PermissionStatusField)
  @Type(() => String)
  label_status?: PermissionStatusField;

  @ApiPropertyOptional({
    enum: PermissionSortField,
    description: 'Field to sort permissions by',
    default: PermissionSortField.LABEL_NAME,
  })
  @IsOptional()
  @IsEnum(PermissionSortField)
  @Type(() => String)
  orderBy?: PermissionSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
