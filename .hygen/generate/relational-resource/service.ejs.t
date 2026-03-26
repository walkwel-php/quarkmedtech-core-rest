---
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.service.ts
---
import {
  // common
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Create<%= name %>Dto } from './dto/create-<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.dto';
import { Update<%= name %>Dto } from './dto/update-<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.dto';
import { <%= name %>Repository } from './infrastructure/persistence/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { <%= name %> } from './domain/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>';
import { User } from '../users/domain/user';
import {
  I<%= h.inflection.transform(name, ['pluralize']) %>Filters,
  <%= h.inflection.transform(name, ['pluralize']) %>SortField,
} from './dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class <%= h.inflection.transform(name, ['pluralize']) %>Service {
  constructor(
    // Dependencies here
    private readonly <%= h.inflection.camelize(name, true) %>Repository: <%= name %>Repository,
  ) {}

  async create(
    create<%= name %>Dto: Create<%= name %>Dto,
    user: User,
  ): Promise<<%= name %>> {
    void user;

    const requestedSlug = create<%= name %>Dto.slug?.trim();
    const slugSource = requestedSlug || create<%= name %>Dto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(
      baseSlug,
      async (candidate) => this.<%= h.inflection.camelize(name, true) %>Repository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />

    return this.<%= h.inflection.camelize(name, true) %>Repository.create({
      ...(create<%= name %>Dto as Partial<<%= name %>>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<I<%= h.inflection.transform(name, ['pluralize']) %>Filters> | null;
    sortOptions?: ISortOptions<<%= h.inflection.transform(name, ['pluralize']) %>SortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: <%= name %>[]; meta: PaginationMetaDto }> {
    return this.<%= h.inflection.camelize(name, true) %>Repository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: <%= name %>['id']) {
    return this.<%= h.inflection.camelize(name, true) %>Repository.findById(id);
  }

  findByIds(ids: <%= name %>['id'][]) {
    return this.<%= h.inflection.camelize(name, true) %>Repository.findByIds(ids);
  }

  async update(
    id: <%= name %>['id'],
    update<%= name %>Dto: Update<%= name %>Dto,
  ): Promise<<%= name %>> {
    const current = await this.<%= h.inflection.camelize(name, true) %>Repository.findById(id);
    if (!current) {
      throw new NotFoundException('<%= name %> not found');
    }

    const updated = await this.<%= h.inflection.camelize(name, true) %>Repository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      ...update<%= name %>Dto,
    });

    if (!updated) {
      throw new NotFoundException('<%= name %> not found');
    }

    return updated;
  }

  async remove(id: <%= name %>['id']): Promise<void> {
    const existing = await this.<%= h.inflection.camelize(name, true) %>Repository.findById(id);
    if (!existing) {
      throw new NotFoundException('<%= name %> not found');
    }

    await this.<%= h.inflection.camelize(name, true) %>Repository.remove(id);
  }

  async restore(id: <%= name %>['id']): Promise<boolean> {
    return this.<%= h.inflection.camelize(name, true) %>Repository.restore(id);
  }

  async hardDelete(id: <%= name %>['id']): Promise<boolean> {
    return this.<%= h.inflection.camelize(name, true) %>Repository.hardDelete(id);
  }
}
