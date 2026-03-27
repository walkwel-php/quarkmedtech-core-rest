import { PartmasterDto } from '../../partmasters/dto/partmaster.dto';

import { OrderDto } from '../../orders/dto/order.dto';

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



  ValidateNested,

  IsNotEmptyObject,





} from 'class-validator';

import {
  // decorators here
  Type,
} from 'class-transformer';

export class CreateOrderlineDto {
  @ApiProperty({
    required: true,
    type: () => PartmasterDto,
  })
  @ValidateNested()
  @Type(() => PartmasterDto)
  @IsNotEmptyObject()
  partMaster: PartmasterDto;

  @ApiProperty({
    required: true,
    type: () => OrderDto,
  })
  @ValidateNested()
  @Type(() => OrderDto)
  @IsNotEmptyObject()
  order: OrderDto;

  @ApiProperty({
    required: true,
    enum: ['PENDING', 'FULFILLED', 'CANCELLED'],
    type: () => String,
  })
  @IsEnum(['PENDING', 'FULFILLED', 'CANCELLED'], { each: false })
  lineStatus: 'PENDING' | 'FULFILLED' | 'CANCELLED';

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  lineTotal: number;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  unitPrice: number;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  quantity: number;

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
