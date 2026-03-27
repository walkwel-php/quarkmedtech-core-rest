import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
// prettier-ignore
import {
  Type,








} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum PartmastersSortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface IPartmastersFilters {
  unitOfMeasure?: string;

  revision?: number;

  lifecycleStatus?: 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

  type?:
    | 'MACHINE'
    | 'PARENT_ASSEMBLY'
    | 'CHILD_ASSEMBLY'
    | 'SPARE_PART'
    | 'CONSUMABLE';

  description?: string;

  name?: string;

  partNumber?: string;

  title?: string;
  slug?: string;
}

export class FindAllPartmastersDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: PartmastersSortField,
    description: 'Field to sort records by',
    default: PartmastersSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(PartmastersSortField)
  @Type(() => String)
  declare orderBy?: PartmastersSortField;
}
