import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

/**
 * ViewRayModules-specific sort fields enum
 * Defines all sortable fields for view ray modules queries
 */
export enum ViewRayModulesSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  NAME = 'name',
}

/**
 * ViewRayModules-specific filter properties
 */
export interface IViewRayModulesFilters {
  name?: string[];
  isVisible?: boolean[];
}

/**
 * Comprehensive view ray modules query DTO
 * Provides: page, limit, search, orderBy, order
 */
export class FindAllViewRayModulesDto {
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
    type: Boolean,
    description: 'Filter by visibility status',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (typeof value === 'boolean') return value;
    return undefined;
  })
  @IsBoolean()
  isVisible?: boolean;

  @ApiPropertyOptional({
    enum: ViewRayModulesSortField,
    description: 'Field to sort view ray modules by',
    default: ViewRayModulesSortField.NAME,
  })
  @IsOptional()
  @IsEnum(ViewRayModulesSortField)
  @Type(() => String)
  orderBy?: ViewRayModulesSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  @Type(() => String)
  order?: 'ASC' | 'DESC';
}
