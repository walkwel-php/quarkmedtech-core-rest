import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Department-specific sort fields enum
 * Defines all sortable fields for department queries
 */
export enum DepartmentSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  NAME = 'name',
  DEPTID = 'dept_id',
  STATUS = 'status',
}

/**
 * Department-specific status field enum
 * Defines all status fields for department queries
 */
export enum DepartmentStatusField {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

/**
 * Department-specific filter properties
 */
export interface IDepartmentFilters {
  name?: string[];
  deptId?: string[];
  status?: DepartmentStatusField[];
}

/**
 * Comprehensive department query DTO
 * Provides: page, limit, search, tags, orderBy, order, and templateIds
 */
export class DepartmentQueryDto {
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
    enum: DepartmentStatusField,
    description: 'Field to filter by status',
    default: DepartmentStatusField.ACTIVE,
  })
  @IsOptional()
  @IsEnum(DepartmentStatusField)
  @Type(() => String)
  status?: DepartmentStatusField;

  @ApiPropertyOptional({
    enum: DepartmentSortField,
    description: 'Field to sort departments by',
    default: DepartmentSortField.NAME,
  })
  @IsOptional()
  @IsEnum(DepartmentSortField)
  @Type(() => String)
  orderBy?: DepartmentSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
