---
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto.ts
---
import { ApiPropertyOptional } from '@nestjs/swagger';
// prettier-ignore
import {
  Type,
} from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseQueryDto } from '../../utils/dto/base-query.dto';

export enum <%= h.inflection.transform(name, ['pluralize']) %>SortField {
  TITLE = 'title',
  SLUG = 'slug',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export interface I<%= h.inflection.transform(name, ['pluralize']) %>Filters {
  title?: string;
  slug?: string;
}

export class FindAll<%= h.inflection.transform(name, ['pluralize']) %>Dto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: <%= h.inflection.transform(name, ['pluralize']) %>SortField,
    description: 'Field to sort records by',
    default: <%= h.inflection.transform(name, ['pluralize']) %>SortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(<%= h.inflection.transform(name, ['pluralize']) %>SortField)
  @Type(() => String)
  declare orderBy?: <%= h.inflection.transform(name, ['pluralize']) %>SortField;
}
