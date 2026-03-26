import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, SelectQueryBuilder } from 'typeorm';
import { userMfaDevicesEntity } from '../entities/user-mfa-devices.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { userMfaDevices } from '../../../../domain/user-mfa-devices';
import { userMfaDevicesRepository } from '../../user-mfa-devices.repository';
import { userMfaDevicesMapper } from '../mappers/user-mfa-devices.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import {
  IFilterOptions,
  ISortOptions,
} from 'src/utils/types/pagination-options';
import {
  IDevicesFilters,
  DeviceSortField,
} from 'src/user-mfa-devices/dto/user-mfa-devices-filter-options.dto';
import { PaginationMetaDto } from 'src/utils/dto/pagination-response.dto';

@Injectable()
export class userMfaDevicesRelationalRepository
  implements userMfaDevicesRepository
{
  constructor(
    @InjectRepository(userMfaDevicesEntity)
    private readonly userMfaDevicesRepository: Repository<userMfaDevicesEntity>,
  ) {}

  async create(data: userMfaDevices): Promise<userMfaDevices> {
    const persistenceModel = userMfaDevicesMapper.toPersistence(data);
    const newEntity = await this.userMfaDevicesRepository.save(
      this.userMfaDevicesRepository.create(persistenceModel),
    );
    return userMfaDevicesMapper.toDomain(newEntity);
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<userMfaDevices[]> {
    const entities = await this.userMfaDevicesRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });

    return entities.map((entity) => userMfaDevicesMapper.toDomain(entity));
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDevicesFilters> | null;
    sortOptions?: ISortOptions<DeviceSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: userMfaDevices[]; meta: PaginationMetaDto }> {
    const qb =
      this.userMfaDevicesRepository.createQueryBuilder('userMfaDevices');

    // Apply filters + sorting for data query
    this.applyCommonQueryOptions(qb, {
      filterOptions,
      sortOptions,
      currentUserId,
    });

    qb.skip((paginationOptions.page - 1) * paginationOptions.limit).take(
      paginationOptions.limit,
    );

    // Use getRawAndEntities to get both raw computed columns and entities
    const { raw, entities } = await qb.getRawAndEntities();

    // Build separate count query without ordering and computed selects
    const countQb = this.buildCountQuery(filterOptions);
    const total = await countQb.getCount();

    // Merge computed columns from raw into entities
    const mergedEntities = this.mergeRawComputedColumns(entities, raw);

    const items = mergedEntities.map((e) => userMfaDevicesMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findById(
    id: userMfaDevices['id'],
  ): Promise<NullableType<userMfaDevices>> {
    const entity = await this.userMfaDevicesRepository.findOne({
      where: { id },
    });

    return entity ? userMfaDevicesMapper.toDomain(entity) : null;
  }

  async findByDeviceName(
    device_name: userMfaDevices['device_name'],
  ): Promise<NullableType<userMfaDevices>> {
    const entity = await this.userMfaDevicesRepository.findOne({
      where: { device_name },
    });

    return entity ? userMfaDevicesMapper.toDomain(entity) : null;
  }

  async findByIds(ids: userMfaDevices['id'][]): Promise<userMfaDevices[]> {
    const entities = await this.userMfaDevicesRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => userMfaDevicesMapper.toDomain(entity));
  }

  async findByUserId(userId: string): Promise<userMfaDevicesEntity[]> {
    return this.userMfaDevicesRepository.find({
      where: { user_id: userId },
    });
  }

  async update(
    id: userMfaDevices['id'],
    payload: Partial<userMfaDevices>,
  ): Promise<userMfaDevices> {
    const entity = await this.userMfaDevicesRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.userMfaDevicesRepository.save(
      this.userMfaDevicesRepository.create(
        userMfaDevicesMapper.toPersistence({
          ...userMfaDevicesMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return userMfaDevicesMapper.toDomain(updatedEntity);
  }

  async remove(id: userMfaDevices['id']): Promise<void> {
    await this.userMfaDevicesRepository.delete(id);
  }

  /**
   * Shared helper that applies joins, filters and sorting to the provided QueryBuilder.
   */
  private applyCommonQueryOptions(
    qb: SelectQueryBuilder<userMfaDevicesEntity>,
    opts: {
      filterOptions?: IFilterOptions<IDevicesFilters> | null;
      sortOptions?: ISortOptions<DeviceSortField>;
      currentUserId?: string;
    },
  ) {
    const { filterOptions, sortOptions } = opts;

    this.applyFilters(qb, filterOptions);
    this.applySorting(qb, sortOptions);
  }

  /**
   * Apply common filters to query builder (tags, templates, audience, search, deleted)
   * Uses andWhere() so it works with or without existing where clauses
   */
  private applyFilters(
    qb: SelectQueryBuilder<userMfaDevicesEntity>,
    filterOptions?: IFilterOptions<IDevicesFilters> | null,
  ): void {
    // Only filter out soft-deleted records when the query builder does not
    // explicitly include deleted rows (i.e. .withDeleted() was NOT called).
    // This prevents contradictory WHERE clauses like "deletedAt IS NOT NULL AND deletedAt IS NULL"
    // when callers intentionally requested deleted records via qb.withDeleted().
    // NOTE: TypeORM sets qb.expressionMap.withDeleted when .withDeleted() is used.
    // if (!qb.expressionMap || !qb.expressionMap.withDeleted) {
    //   qb.andWhere('departmet.deletedAt IS NULL');
    // }

    if (filterOptions?.search) {
      qb.andWhere('userMfaDevices.device_name ILIKE :search', {
        search: `%${filterOptions.search}%`,
      });
    }

    // if (filterOptions?.status) {
    //   qb.andWhere('userMfaDevices.status = :status', {
    //     status: filterOptions.status,
    //   });
    // }

    // if (filterOptions?.tags && filterOptions.tags.length > 0) {
    //   qb.andWhere('(tags.name IN (:...tagIds) OR tags.slug IN (:...tagIds))', {
    //     tagIds: filterOptions.tags,
    //   }).distinct(true);
    // }
  }

  /**
   * Apply sorting logic to query builder
   */
  private applySorting(
    qb: SelectQueryBuilder<userMfaDevicesEntity>,
    sortOptions?: ISortOptions<DeviceSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      qb.addOrderBy(
        `userMfaDevices.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
    } else {
      qb.addOrderBy('userMfaDevices.created_at', 'DESC');
    }
  }

  /**
   * Build a count query with filters applied
   * Initializes with a base where condition to ensure proper query building
   */
  private buildCountQuery(
    filterOptions?: IFilterOptions<IDevicesFilters> | null,
  ): SelectQueryBuilder<userMfaDevicesEntity> {
    const countQb =
      this.userMfaDevicesRepository.createQueryBuilder('userMfaDevices');
    // Initialize with a base where to allow andWhere in filters
    countQb.where('1=1');
    this.applyFilters(countQb, filterOptions);
    return countQb;
  }

  /**
   * Merge raw computed columns from query results into entity objects
   */
  private mergeRawComputedColumns<T extends { id?: string }>(
    entities: T[],
    raw: any[],
  ): T[] {
    const computedColumns = [];

    // If no raw rows, just return entities unchanged
    if (!raw || raw.length === 0) {
      return entities;
    }

    return entities.map((entity, idx) => {
      const entityId = (entity as any).id;

      // Try to find the raw row that corresponds to this entity by matching any value to the entity id.
      // This handles cases where joins produced multiple raw rows per entity and ordering doesn't match.
      let matchedRow = raw.find((r) =>
        Object.values(r).some((v) => v === entityId || v === String(entityId)),
      );

      // Fallback: if no match found, use raw at same index (preserve previous behavior)
      if (!matchedRow) {
        matchedRow = raw[idx] ?? {};
      }

      computedColumns.forEach((key) => {
        (entity as any)[key] = matchedRow[key];
      });

      return entity;
    });
  }
}
