import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,







} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum InventorytransactionsSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IInventorytransactionsFilters {
  executedAt?: Date;

  reason?: string;

  quantityDelta?: number;

  transactionType?:
    | 'RECEIPT'
    | 'ISSUE'
    | 'RETURN'
    | 'ADJUSTMENT'
    | 'RESERVATION';

  title?: string;
  slug?: string;
}

export class FindAllInventorytransactionsDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: InventorytransactionsSortField,
    description: 'Field to sort records by',
    default: InventorytransactionsSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(InventorytransactionsSortField)
  @Type(() => String)
  declare orderBy?: InventorytransactionsSortField;
}
