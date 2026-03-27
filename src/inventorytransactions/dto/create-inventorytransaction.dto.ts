import { PartmasterDto } from '../../partmasters/dto/partmaster.dto';

import { WarehouseDto } from '../../warehouses/dto/warehouse.dto';

import { InventoryitemDto } from '../../inventoryitems/dto/inventoryitem.dto';

// prettier-ignore
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
// prettier-ignore
import {
  IsNotEmpty,
  IsOptional,
  IsString,






  IsEnum,


  IsNumber,














  IsDate,



  ValidateNested,

  IsNotEmptyObject,





} from 'class-validator';

import {
  // decorators here

  Transform,
  Type,
} from 'class-transformer';

export class CreateInventorytransactionDto {
  @ApiProperty({
    required: false,
    type: () => PartmasterDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PartmasterDto)
  @IsNotEmptyObject()
  partMaster?: PartmasterDto | null;

  @ApiProperty({
    required: false,
    type: () => WarehouseDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => WarehouseDto)
  @IsNotEmptyObject()
  warehouse?: WarehouseDto | null;

  @ApiProperty({
    required: true,
    type: () => InventoryitemDto,
  })
  @ValidateNested()
  @Type(() => InventoryitemDto)
  @IsNotEmptyObject()
  inventoryItem: InventoryitemDto;

  @ApiProperty({
    required: true,
    type: () => Date,
  })
  @Transform(({ value }) => new Date(value))
  @IsDate()
  executedAt: Date;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  reason?: string | null;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  quantityDelta: number;

  @ApiProperty({
    required: true,
    enum: ['RECEIPT', 'ISSUE', 'RETURN', 'ADJUSTMENT', 'RESERVATION'],
    type: () => String,
  })
  @IsEnum(['RECEIPT', 'ISSUE', 'RETURN', 'ADJUSTMENT', 'RESERVATION'], {
    each: false,
  })
  transactionType:
    | 'RECEIPT'
    | 'ISSUE'
    | 'RETURN'
    | 'ADJUSTMENT'
    | 'RESERVATION';

  @ApiProperty({
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Optional slug. If omitted, it is generated from title.',
  })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'HR Department',
    nullable: true,
  })
  @IsString()
  @IsOptional()
  description?: string | null;
}
