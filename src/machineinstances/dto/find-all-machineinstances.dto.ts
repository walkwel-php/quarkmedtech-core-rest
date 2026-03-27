import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,





} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum MachineinstancesSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IMachineinstancesFilters {
  status?: 'ACTIVE' | 'INACTIVE' | 'DECOMMISSIONED';

  installedAt?: Date;

  serialNumber?: string;

  title?: string;
  slug?: string;
}

export class FindAllMachineinstancesDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: MachineinstancesSortField,
    description: 'Field to sort records by',
    default: MachineinstancesSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(MachineinstancesSortField)
  @Type(() => String)
  declare orderBy?: MachineinstancesSortField;
}
