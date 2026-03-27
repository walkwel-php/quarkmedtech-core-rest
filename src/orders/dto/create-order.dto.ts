import { ClientDto } from '../../clients/dto/client.dto';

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

export class CreateOrderDto {
  @ApiProperty({
    required: true,
    type: () => ClientDto,
  })
  @ValidateNested()
  @Type(() => ClientDto)
  @IsNotEmptyObject()
  client: ClientDto;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  specialInstructions?: string | null;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  shippingAddress?: string | null;

  @ApiProperty({
    required: false,
    type: () => Date,
  })
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  desiredDeliveryDate?: Date | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  currency: string;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  totalAmount: number;

  @ApiProperty({
    required: true,
    enum: [
      'DRAFT',
      'PENDING_APPROVAL',
      'APPROVED',
      'FULFILLING',
      'SHIPPED',
      'COMPLETED',
      'CANCELLED',
    ],
    type: () => String,
  })
  @IsEnum(
    [
      'DRAFT',
      'PENDING_APPROVAL',
      'APPROVED',
      'FULFILLING',
      'SHIPPED',
      'COMPLETED',
      'CANCELLED',
    ],
    { each: false },
  )
  status:
    | 'DRAFT'
    | 'PENDING_APPROVAL'
    | 'APPROVED'
    | 'FULFILLING'
    | 'SHIPPED'
    | 'COMPLETED'
    | 'CANCELLED';

  @ApiProperty({
    required: true,
    enum: ['EXECUTIVE', 'CLIENT_PORTAL'],
    type: () => String,
  })
  @IsEnum(['EXECUTIVE', 'CLIENT_PORTAL'], { each: false })
  sourceChannel: 'EXECUTIVE' | 'CLIENT_PORTAL';

  @ApiProperty({
    required: true,
    enum: ['MACHINE_SALE', 'SPARE_PART', 'MAINTENANCE'],
    type: () => String,
  })
  @IsEnum(['MACHINE_SALE', 'SPARE_PART', 'MAINTENANCE'], { each: false })
  orderType: 'MACHINE_SALE' | 'SPARE_PART' | 'MAINTENANCE';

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
