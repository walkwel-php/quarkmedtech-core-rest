import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Department-specific sort fields enum
 * Defines all sortable fields for device queries
 */
export enum DeviceSortField {
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  NAME = 'device_name',
}

/**
 * device-specific filter properties
 */
export interface IDevicesFilters {
  device_name?: string[];
}

/**
 * Comprehensive user MFA devices query DTO
 * Provides: page, limit, search, tags, orderBy, order, and templateIds
 */
export class UserMfaDevicesQueryDto {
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
    enum: DeviceSortField,
    description: 'Field to sort devices by',
    default: DeviceSortField.NAME,
  })
  @IsOptional()
  @IsEnum(DeviceSortField)
  @Type(() => String)
  orderBy?: DeviceSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
