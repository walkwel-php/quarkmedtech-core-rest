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



























  IsEnum,








  IsNumber,












  ValidateNested,

  IsNotEmptyObject,


} from 'class-validator';

import {
  // decorators here
  Type,
} from 'class-transformer';

export class CreatePartmasterDto {
  @ApiProperty({
    required: false,
    type: () => PartmasterDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PartmasterDto)
  @IsNotEmptyObject()
  parentPart?: PartmasterDto | null;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  unitOfMeasure?: string | null;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  revision: number;

  @ApiProperty({
    required: true,
    enum: ['ACTIVE', 'DEPRECATED', 'RETIRED'],
    type: () => String,
  })
  @IsEnum(['ACTIVE', 'DEPRECATED', 'RETIRED'], { each: false })
  lifecycleStatus: 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

  @ApiProperty({
    required: true,
    enum: [
      'MACHINE',
      'PARENT_ASSEMBLY',
      'CHILD_ASSEMBLY',
      'SPARE_PART',
      'CONSUMABLE',
    ],
    type: () => String,
  })
  @IsEnum(
    [
      'MACHINE',
      'PARENT_ASSEMBLY',
      'CHILD_ASSEMBLY',
      'SPARE_PART',
      'CONSUMABLE',
    ],
    { each: false },
  )
  type:
    | 'MACHINE'
    | 'PARENT_ASSEMBLY'
    | 'CHILD_ASSEMBLY'
    | 'SPARE_PART'
    | 'CONSUMABLE';

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  name: string;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  partNumber: string;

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
}
