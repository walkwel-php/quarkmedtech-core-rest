import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,




} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum WarehousesSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IWarehousesFilters {
  status?: 'ACTIVE' | 'INACTIVE';

  contactPhone?: string;

  location?: string;

  name?: string;

  title?: string;
  slug?: string;
}

export class FindAllWarehousesDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: WarehousesSortField,
    description: 'Field to sort records by',
    default: WarehousesSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(WarehousesSortField)
  @Type(() => String)
  declare orderBy?: WarehousesSortField;
}
