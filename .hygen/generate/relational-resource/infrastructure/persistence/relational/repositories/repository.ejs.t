---
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/infrastructure/persistence/relational/repositories/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.repository.ts
---
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { <%= name %>Entity } from '../entities/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { <%= name %> } from '../../../../domain/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>';
import { <%= name %>Repository } from '../../<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.repository';
import { <%= name %>Mapper } from '../mappers/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  I<%= h.inflection.transform(name, ['pluralize']) %>Filters,
  <%= h.inflection.transform(name, ['pluralize']) %>SortField,
} from '../../../../dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class <%= name %>RelationalRepository implements <%= name %>Repository {
  constructor(
    @InjectRepository(<%= name %>Entity)
    private readonly <%= h.inflection.camelize(name, true) %>Repository: Repository<<%= name %>Entity>,
  ) {}

  async create(data: Partial<<%= name %>>): Promise<<%= name %>> {
    const persistenceModel = <%= name %>Mapper.toPersistence(data);
    const newEntity = await this.<%= h.inflection.camelize(name, true) %>Repository.save(
      this.<%= h.inflection.camelize(name, true) %>Repository.create(persistenceModel),
    );
    return <%= name %>Mapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<I<%= h.inflection.transform(name, ['pluralize']) %>Filters> | null;
    sortOptions?: ISortOptions<<%= h.inflection.transform(name, ['pluralize']) %>SortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: <%= name %>[]; meta: PaginationMetaDto }> {
    const queryBuilder = this.<%= h.inflection.camelize(name, true) %>Repository.createQueryBuilder(
      '<%= h.inflection.camelize(name, true) %>',
    );

    this.applyFilters(queryBuilder, filterOptions);
    this.applySorting(queryBuilder, sortOptions);

    queryBuilder
      .skip((paginationOptions.page - 1) * paginationOptions.limit)
      .take(paginationOptions.limit);

    const [entities, totalItems] = await queryBuilder.getManyAndCount();

    const meta: PaginationMetaDto = {
      totalItems,
      totalPages: Math.ceil(totalItems / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return {
      items: entities.map((entity) => <%= name %>Mapper.toDomain(entity)),
      meta,
    };
  }

  async findById(id: <%= name %>['id']): Promise<NullableType<<%= name %>>> {
    const entity = await this.<%= h.inflection.camelize(name, true) %>Repository.findOne({
      where: { id },
    });

    return entity ? <%= name %>Mapper.toDomain(entity) : null;
  }

  async findByIds(ids: <%= name %>['id'][]): Promise<<%= name %>[]> {
    const entities = await this.<%= h.inflection.camelize(name, true) %>Repository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => <%= name %>Mapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.<%= h.inflection.camelize(name, true) %>Repository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: <%= name %>['id'],
    payload: Partial<<%= name %>>,
  ): Promise<<%= name %> | null> {
    const entity = await this.<%= h.inflection.camelize(name, true) %>Repository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.<%= h.inflection.camelize(name, true) %>Repository.save(
      this.<%= h.inflection.camelize(name, true) %>Repository.create(
        <%= name %>Mapper.toPersistence({
          ...<%= name %>Mapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return <%= name %>Mapper.toDomain(updatedEntity);
  }

  async remove(id: <%= name %>['id']): Promise<void> {
    await this.<%= h.inflection.camelize(name, true) %>Repository.softDelete(id);
  }

  async restore(id: <%= name %>['id']): Promise<boolean> {
    const result = await this.<%= h.inflection.camelize(name, true) %>Repository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: <%= name %>['id']): Promise<boolean> {
    const result = await this.<%= h.inflection.camelize(name, true) %>Repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<<%= name %>Entity>,
    filterOptions?: IFilterOptions<I<%= h.inflection.transform(name, ['pluralize']) %>Filters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          <%= h.inflection.camelize(name, true) %>.id::text ILIKE :search
          OR <%= h.inflection.camelize(name, true) %>.title ILIKE :search
          OR <%= h.inflection.camelize(name, true) %>.slug ILIKE :search
          OR COALESCE(<%= h.inflection.camelize(name, true) %>.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(
        `<%= h.inflection.camelize(name, true) %>.title ILIKE :title`,
        { title: `%${filterOptions.title}%` },
      );
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(
        `<%= h.inflection.camelize(name, true) %>.slug ILIKE :slug`,
        { slug: `%${filterOptions.slug}%` },
      );
    }
    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<<%= name %>Entity>,
    sortOptions?: ISortOptions<<%= h.inflection.transform(name, ['pluralize']) %>SortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `<%= h.inflection.camelize(name, true) %>.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy(
      '<%= h.inflection.camelize(name, true) %>.createdAt',
      'DESC',
    );
  }
}
