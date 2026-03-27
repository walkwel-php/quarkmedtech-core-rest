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

} from 'class-validator';

export class CreateWarehouseDto {
  @ApiProperty({
    required: true,
    enum: ['ACTIVE', 'INACTIVE'],
    type: () => String,
  })
  @IsEnum(['ACTIVE', 'INACTIVE'], { each: false })
  status: 'ACTIVE' | 'INACTIVE';

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  contactPhone?: string | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  location: string;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  name: string;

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
