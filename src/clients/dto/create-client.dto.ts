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

export class CreateClientDto {
  @ApiProperty({
    required: true,
    enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
    type: () => String,
  })
  @IsEnum(['ACTIVE', 'INACTIVE', 'SUSPENDED'], { each: false })
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  address?: string | null;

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
  contactEmail: string;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  companyName: string;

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
