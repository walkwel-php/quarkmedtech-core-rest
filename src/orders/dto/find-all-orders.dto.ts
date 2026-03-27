import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,









} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum OrdersSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IOrdersFilters {
  specialInstructions?: string;

  shippingAddress?: string;

  desiredDeliveryDate?: Date;

  currency?: string;

  totalAmount?: number;

  status?:
    | 'DRAFT'
    | 'PENDING_APPROVAL'
    | 'APPROVED'
    | 'FULFILLING'
    | 'SHIPPED'
    | 'COMPLETED'
    | 'CANCELLED';

  sourceChannel?: 'EXECUTIVE' | 'CLIENT_PORTAL';

  orderType?: 'MACHINE_SALE' | 'SPARE_PART' | 'MAINTENANCE';

  title?: string;
  slug?: string;
}

export class FindAllOrdersDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: OrdersSortField,
    description: 'Field to sort records by',
    default: OrdersSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(OrdersSortField)
  @Type(() => String)
  declare orderBy?: OrdersSortField;
}
