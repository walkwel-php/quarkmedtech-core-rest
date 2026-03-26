import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * ViewRole-specific sort fields enum
 * Defines all sortable fields for view role queries
 */
export enum ViewRoleSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  NAME = 'name',
  STATUS = 'status',
}

/**
 * ViewRole-specific status field enum
 * Defines all status fields for view role queries
 */
export enum ViewRoleStatusField {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

/**
 * ViewRole-specific filter properties
 */
export interface IViewRoleFilters {
  name?: string[];
  deptId?: string[];
  status?: ViewRoleStatusField[];
}

/**
 * Comprehensive view role query DTO
 * Provides: page, limit, search, tags, orderBy, order, and templateIds
 */
export class ViewRoleQueryDto {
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
    enum: ViewRoleStatusField,
    description: 'Field to filter by status',
    default: ViewRoleStatusField.ACTIVE,
  })
  @IsOptional()
  @IsEnum(ViewRoleStatusField)
  @Type(() => String)
  status?: ViewRoleStatusField;

  @ApiPropertyOptional({
    enum: ViewRoleSortField,
    description: 'Field to sort view roles by',
    default: ViewRoleSortField.NAME,
  })
  @IsOptional()
  @IsEnum(ViewRoleSortField)
  @Type(() => String)
  orderBy?: ViewRoleSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
