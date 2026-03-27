import { ClientDto } from '../../clients/dto/client.dto';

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












  IsDate,







  IsEnum,




  ValidateNested,

  IsNotEmptyObject,




} from 'class-validator';

import {
  // decorators here

  Transform,
  Type,
} from 'class-transformer';

export class CreateMachineinstanceDto {
  @ApiProperty({
    required: true,
    type: () => ClientDto,
  })
  @ValidateNested()
  @Type(() => ClientDto)
  @IsNotEmptyObject()
  client: ClientDto;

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
    enum: ['ACTIVE', 'INACTIVE', 'DECOMMISSIONED'],
    type: () => String,
  })
  @IsEnum(['ACTIVE', 'INACTIVE', 'DECOMMISSIONED'], { each: false })
  status: 'ACTIVE' | 'INACTIVE' | 'DECOMMISSIONED';

  @ApiProperty({
    required: false,
    type: () => Date,
  })
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  installedAt?: Date | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  serialNumber: string;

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
