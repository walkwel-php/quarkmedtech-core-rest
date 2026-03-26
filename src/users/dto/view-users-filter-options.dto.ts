import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * ViewUser-specific sort fields enum
 * Defines all sortable fields for view user queries
 */
export enum ViewUserSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  FIRST_NAME = 'firstName',
  LAST_NAME = 'lastName',
  EMAIL = 'email',
  STATUS = 'status',
}

/**
 * ViewUser-specific status field enum
 * Defines all status fields for view user queries
 */
export enum ViewUserStatusField {
  ACTIVE = '1',
  INACTIVE = '2',
}

/**
 * ViewUser-specific filter properties
 */
export interface IViewUserFilters {
  firstName?: string[];
  lastName?: string[];
  email?: string[];
  status?: ViewUserStatusField[];
}

/**
 * Comprehensive view user query DTO
 * Provides: page, limit, search, tags, orderBy, order, and templateIds
 */
export class ViewUsersQueryDto {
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
    enum: ViewUserStatusField,
    description: 'Field to filter by status',
    default: ViewUserStatusField.ACTIVE,
  })
  @IsOptional()
  @IsEnum(ViewUserStatusField)
  @Type(() => String)
  status?: ViewUserStatusField;

  @ApiPropertyOptional({
    enum: ViewUserSortField,
    description: 'Field to sort view users by',
    default: ViewUserSortField.FIRST_NAME,
  })
  @IsOptional()
  @IsEnum(ViewUserSortField)
  @Type(() => String)
  orderBy?: ViewUserSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
