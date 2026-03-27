import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,






} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum OrderlinesSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IOrderlinesFilters {
  lineStatus?: 'PENDING' | 'FULFILLED' | 'CANCELLED';

  lineTotal?: number;

  unitPrice?: number;

  quantity?: number;

  title?: string;
  slug?: string;
}

export class FindAllOrderlinesDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: OrderlinesSortField,
    description: 'Field to sort records by',
    default: OrderlinesSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(OrderlinesSortField)
  @Type(() => String)
  declare orderBy?: OrderlinesSortField;
}
