import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * User-specific sort fields enum
 * Defines all sortable fields for user queries
 */
export enum UserSortField {
  LAST_LOGIN_AT = 'lastLoginAt',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  FIRSTNAME = 'firstName',
  LASTNAME = 'lastName',
  EMAIL = 'email',
  STATUS = 'status',
}

/**
 * ViewUser-specific status field enum
 * Defines all status fields for view user queries
 */
export enum ViewUserStatusField {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

/**
 * Department-specific filter properties
 */
export interface IUserFilters {
  firstName?: string[];
  lastName?: string[];
  email?: string[];
  status?: ViewUserStatusField[];
  mfa_enabled?: boolean;
}

/**
 * Comprehensive user query DTO
 * Provides: page, limit, search, tags, orderBy, order, and templateIds
 */
export class UserQueryDto {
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
    description: 'Filter users by MFA enabled status',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  mfa_enabled?: boolean;

  @ApiPropertyOptional({
    enum: UserSortField,
    description: 'Field to sort users by',
    default: UserSortField.FIRSTNAME,
  })
  @IsOptional()
  @IsEnum(UserSortField)
  @Type(() => String)
  orderBy?: UserSortField;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    description: 'Sort order (ascending or descending)',
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
