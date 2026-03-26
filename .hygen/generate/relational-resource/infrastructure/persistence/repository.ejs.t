---
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/infrastructure/persistence/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.repository.ts
---
import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { <%= name %> } from '../../domain/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  I<%= h.inflection.transform(name, ['pluralize']) %>Filters,
  <%= h.inflection.transform(name, ['pluralize']) %>SortField,
} from '../../dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto';

export abstract class <%= name %>Repository {
  abstract create(data: Partial<<%= name %>>): Promise<<%= name %>>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<I<%= h.inflection.transform(name, ['pluralize']) %>Filters> | null;
    sortOptions?: ISortOptions<<%= h.inflection.transform(name, ['pluralize']) %>SortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: <%= name %>[]; meta: PaginationMetaDto }>;

  abstract findById(id: <%= name %>['id']): Promise<NullableType<<%= name %>>>;

  abstract findByIds(ids: <%= name %>['id'][]): Promise<<%= name %>[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: <%= name %>['id'],
    payload: DeepPartial<<%= name %>>,
  ): Promise<<%= name %> | null>;

  abstract remove(id: <%= name %>['id']): Promise<void>;

  abstract restore(id: <%= name %>['id']): Promise<boolean>;

  abstract hardDelete(id: <%= name %>['id']): Promise<boolean>;
}
