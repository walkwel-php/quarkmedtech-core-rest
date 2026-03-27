import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { InventorytransactionEntity } from '../entities/inventorytransaction.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Inventorytransaction } from '../../../../domain/inventorytransaction';
import { InventorytransactionRepository } from '../../inventorytransaction.repository';
import { InventorytransactionMapper } from '../mappers/inventorytransaction.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IInventorytransactionsFilters,
  InventorytransactionsSortField,
} from '../../../../dto/find-all-inventorytransactions.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class InventorytransactionRelationalRepository
  implements InventorytransactionRepository
{
  constructor(
    @InjectRepository(InventorytransactionEntity)
    private readonly inventorytransactionRepository: Repository<InventorytransactionEntity>,
  ) {}

  async create(
    data: Partial<Inventorytransaction>,
  ): Promise<Inventorytransaction> {
    const persistenceModel = InventorytransactionMapper.toPersistence(data);
    const newEntity = await this.inventorytransactionRepository.save(
      this.inventorytransactionRepository.create(persistenceModel),
    );
    return InventorytransactionMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IInventorytransactionsFilters> | null;
    sortOptions?: ISortOptions<InventorytransactionsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Inventorytransaction[]; meta: PaginationMetaDto }> {
    const queryBuilder = this.inventorytransactionRepository.createQueryBuilder(
      'inventorytransaction',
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
      items: entities.map((entity) =>
        InventorytransactionMapper.toDomain(entity),
      ),
      meta,
    };
  }

  async findById(
    id: Inventorytransaction['id'],
  ): Promise<NullableType<Inventorytransaction>> {
    const entity = await this.inventorytransactionRepository.findOne({
      where: { id },
    });

    return entity ? InventorytransactionMapper.toDomain(entity) : null;
  }

  async findByIds(
    ids: Inventorytransaction['id'][],
  ): Promise<Inventorytransaction[]> {
    const entities = await this.inventorytransactionRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) =>
      InventorytransactionMapper.toDomain(entity),
    );
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.inventorytransactionRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Inventorytransaction['id'],
    payload: Partial<Inventorytransaction>,
  ): Promise<Inventorytransaction | null> {
    const entity = await this.inventorytransactionRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.inventorytransactionRepository.save(
      this.inventorytransactionRepository.create(
        InventorytransactionMapper.toPersistence({
          ...InventorytransactionMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return InventorytransactionMapper.toDomain(updatedEntity);
  }

  async remove(id: Inventorytransaction['id']): Promise<void> {
    await this.inventorytransactionRepository.softDelete(id);
  }

  async restore(id: Inventorytransaction['id']): Promise<boolean> {
    const result = await this.inventorytransactionRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Inventorytransaction['id']): Promise<boolean> {
    const result = await this.inventorytransactionRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<InventorytransactionEntity>,
    filterOptions?: IFilterOptions<IInventorytransactionsFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          inventorytransaction.id::text ILIKE :search
          OR inventorytransaction.title ILIKE :search
          OR inventorytransaction.slug ILIKE :search
          OR COALESCE(inventorytransaction.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`inventorytransaction.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`inventorytransaction.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.transactionType !== undefined) {
      queryBuilder.andWhere(
        `inventorytransaction.transactionType = :transactionType`,
        { transactionType: filterOptions.transactionType },
      );
    }

    if (filterOptions.quantityDelta !== undefined) {
      queryBuilder.andWhere(
        `inventorytransaction.quantityDelta = :quantityDelta`,
        { quantityDelta: filterOptions.quantityDelta },
      );
    }

    if (filterOptions.reason) {
      queryBuilder.andWhere(`inventorytransaction.reason ILIKE :reason`, {
        reason: `%${filterOptions.reason}%`,
      });
    }

    if (filterOptions.executedAt !== undefined) {
      queryBuilder.andWhere(`inventorytransaction.executedAt = :executedAt`, {
        executedAt: filterOptions.executedAt,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<InventorytransactionEntity>,
    sortOptions?: ISortOptions<InventorytransactionsSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `inventorytransaction.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('inventorytransaction.createdAt', 'DESC');
  }
}
