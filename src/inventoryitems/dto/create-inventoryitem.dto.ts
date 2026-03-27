import { WarehouseDto } from '../../warehouses/dto/warehouse.dto';

import { PartmasterDto } from '../../partmasters/dto/partmaster.dto';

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















  IsNumber,























  IsEnum,





  IsDate,



  ValidateNested,

  IsNotEmptyObject,



} from 'class-validator';

import {
  // decorators here

  Transform,
  Type,
} from 'class-transformer';

export class CreateInventoryitemDto {
  @ApiProperty({
    required: true,
    type: () => WarehouseDto,
  })
  @ValidateNested()
  @Type(() => WarehouseDto)
  @IsNotEmptyObject()
  warehouse: WarehouseDto;

  @ApiProperty({
    required: true,
    type: () => PartmasterDto,
  })
  @ValidateNested()
  @Type(() => PartmasterDto)
  @IsNotEmptyObject()
  partMaster: PartmasterDto;

  @ApiProperty({
    required: false,
    type: () => Date,
  })
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  receivedAt?: Date | null;

  @ApiProperty({
    required: true,
    enum: ['AVAILABLE', 'RESERVED', 'DEPLETED', 'DAMAGED'],
    type: () => String,
  })
  @IsEnum(['AVAILABLE', 'RESERVED', 'DEPLETED', 'DAMAGED'], { each: false })
  status: 'AVAILABLE' | 'RESERVED' | 'DEPLETED' | 'DAMAGED';

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  warehouseLocation?: string | null;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  quantityReserved: number;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  quantityOnHand: number;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  lotNumber?: string | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  batchNumber: string;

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
