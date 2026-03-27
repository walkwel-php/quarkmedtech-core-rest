import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,









} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum InventoryitemsSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IInventoryitemsFilters {
  receivedAt?: Date;

  status?: 'AVAILABLE' | 'RESERVED' | 'DEPLETED' | 'DAMAGED';

  warehouseLocation?: string;

  quantityReserved?: number;

  quantityOnHand?: number;

  lotNumber?: string;

  batchNumber?: string;

  title?: string;
  slug?: string;
}

export class FindAllInventoryitemsDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: InventoryitemsSortField,
    description: 'Field to sort records by',
    default: InventoryitemsSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(InventoryitemsSortField)
  @Type(() => String)
  declare orderBy?: InventoryitemsSortField;
}
