import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,





} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum ClientsSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IClientsFilters {
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

  address?: string;

  contactPhone?: string;

  contactEmail?: string;

  companyName?: string;

  title?: string;
  slug?: string;
}

export class FindAllClientsDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: ClientsSortField,
    description: 'Field to sort records by',
    default: ClientsSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(ClientsSortField)
  @Type(() => String)
  declare orderBy?: ClientsSortField;
}
