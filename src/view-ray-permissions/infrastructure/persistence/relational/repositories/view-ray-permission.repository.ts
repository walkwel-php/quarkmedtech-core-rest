import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, SelectQueryBuilder } from 'typeorm';
import { ViewRayPermissionEntity } from '../entities/view-ray-permission.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { ViewRayPermission } from '../../../../domain/view-ray-permission';
import { ViewRayPermissionRepository } from '../../view-ray-permission.repository';
import { ViewRayPermissionMapper } from '../mappers/view-ray-permission.mapper';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IPermissionFilters,
  PermissionSortField,
} from 'src/view-ray-permissions/dto/permission-filter-options.dto';
import { PaginationMetaDto } from 'src/utils/dto/pagination-response.dto';

@Injectable()
export class ViewRayPermissionRelationalRepository
  implements ViewRayPermissionRepository
{
  constructor(
    @InjectRepository(ViewRayPermissionEntity)
    private readonly viewRayPermissionRepository: Repository<ViewRayPermissionEntity>,
  ) {}

  async create(data: ViewRayPermission): Promise<ViewRayPermission> {
    const persistenceModel = ViewRayPermissionMapper.toPersistence(data);
    const newEntity = await this.viewRayPermissionRepository.save(
      this.viewRayPermissionRepository.create(persistenceModel),
    );
    return ViewRayPermissionMapper.toDomain(newEntity);
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<ViewRayPermission[]> {
    const entities = await this.viewRayPermissionRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });

    return entities.map((entity) => ViewRayPermissionMapper.toDomain(entity));
  }

  async findById(
    id: ViewRayPermission['id'],
  ): Promise<NullableType<ViewRayPermission>> {
    return this.findOneWithDeleted({ id });
  }

  async findByIds(
    ids: ViewRayPermission['id'][],
  ): Promise<ViewRayPermission[]> {
    const entities = await this.viewRayPermissionRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => ViewRayPermissionMapper.toDomain(entity));
  }

  async update(
    id: ViewRayPermission['id'],
    payload: Partial<ViewRayPermission>,
  ): Promise<ViewRayPermission> {
    const entity = await this.viewRayPermissionRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.viewRayPermissionRepository.save(
      this.viewRayPermissionRepository.create(
        ViewRayPermissionMapper.toPersistence({
          ...ViewRayPermissionMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return ViewRayPermissionMapper.toDomain(updatedEntity);
  }

  async remove(id: ViewRayPermission['id']): Promise<void> {
    await this.viewRayPermissionRepository.softDelete(id);
  }

  async findByName(name: string): Promise<NullableType<ViewRayPermission>> {
    const entity = await this.viewRayPermissionRepository.findOne({
      where: { label_name: name },
    });
    if (!entity) {
      return null;
    }
    return ViewRayPermissionMapper.toDomain(entity);
  }

  async updatePermission(
    id: string,
    payload: Partial<ViewRayPermissionEntity>,
  ): Promise<ViewRayPermissionEntity | null> {
    const entity = await this.viewRayPermissionRepository.findOne({
      where: { id },
    });
    if (!entity) {
      throw new Error('Record not found');
    }
    const updatedEntity = await this.viewRayPermissionRepository.save({
      ...entity,
      ...payload,
    });
    return updatedEntity;
  }

  async restore(id: string): Promise<void> {
    await this.viewRayPermissionRepository.restore(id);
  }

  async hardDelete(id: string): Promise<void> {
    await this.viewRayPermissionRepository.delete(id);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPermissionFilters> | null;
    sortOptions?: ISortOptions<PermissionSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: ViewRayPermission[]; meta: PaginationMetaDto }> {
    const qb = this.viewRayPermissionRepository.createQueryBuilder(
      'view_ray_permission_label',
    );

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

    const items = mergedEntities.map((e) =>
      ViewRayPermissionMapper.toDomain(e),
    );

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPermissionFilters> | null;
    sortOptions?: ISortOptions<PermissionSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: ViewRayPermission[]; meta: PaginationMetaDto }> {
    const qb = this.viewRayPermissionRepository.createQueryBuilder(
      'view_ray_permission_label',
    );

    // Include only deleted records
    qb.withDeleted().where('view_ray_permission_label.deletedAt IS NOT NULL');

    // Apply filters + sorting for data query
    this.applyCommonQueryOptions(qb, {
      filterOptions,
      sortOptions,
      currentUserId,
    });

    qb.skip((paginationOptions.page - 1) * paginationOptions.limit).take(
      paginationOptions.limit,
    );

    const { raw, entities } = await qb.getRawAndEntities();

    // Build separate count query
    const countQb = this.viewRayPermissionRepository.createQueryBuilder(
      'view_ray_permission_label',
    );
    countQb
      .withDeleted()
      .where('view_ray_permission_label.deletedAt IS NOT NULL');
    this.applyFilters(countQb, filterOptions);
    const total = await countQb.getCount();

    const mergedEntities = this.mergeRawComputedColumns(entities, raw);
    const items = mergedEntities.map((e) =>
      ViewRayPermissionMapper.toDomain(e),
    );

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  /**
   * Find a single permission with interaction statistics and user-specific interactions
   */
  private async findOneWithDeleted(where: {
    id?: string;
  }): Promise<ViewRayPermission | null> {
    const qb = this.viewRayPermissionRepository.createQueryBuilder(
      'view_ray_permission_label',
    );

    // Apply where condition
    if (where.id) {
      qb.andWhere('view_ray_permission_label.id = :id', { id: where.id });
    }

    // Include soft-deleted if requested
    qb.withDeleted(); // Ensure soft-deleted rows are included

    const entity = await qb.getOne();

    if (!entity) {
      return null;
    }
    return ViewRayPermissionMapper.toDomain(entity);
  }

  /**
   * Shared helper that applies joins, filters and sorting to the provided QueryBuilder.
   */
  private applyCommonQueryOptions(
    qb: SelectQueryBuilder<ViewRayPermissionEntity>,
    opts: {
      filterOptions?: IFilterOptions<IPermissionFilters> | null;
      sortOptions?: ISortOptions<PermissionSortField>;
      currentUserId?: string;
    },
  ) {
    const { filterOptions, sortOptions } = opts;

    this.applyFilters(qb, filterOptions);
    this.applySorting(qb, sortOptions);
  }

  /**
   * Build a count query with filters applied
   * Initializes with a base where condition to ensure proper query building
   */
  private buildCountQuery(
    filterOptions?: IFilterOptions<IPermissionFilters> | null,
  ): SelectQueryBuilder<ViewRayPermissionEntity> {
    const countQb = this.viewRayPermissionRepository.createQueryBuilder(
      'view_ray_permission_label',
    );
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

  /**
   * Apply common filters to query builder (tags, templates, audience, search, deleted)
   * Uses andWhere() so it works with or without existing where clauses
   */
  private applyFilters(
    qb: SelectQueryBuilder<ViewRayPermissionEntity>,
    filterOptions?: IFilterOptions<IPermissionFilters> | null,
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
      qb.andWhere(
        'view_ray_permission_label.name ILIKE :search OR view_ray_permission_label.label_description ILIKE :search',
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions?.label_status) {
      qb.andWhere('view_ray_permission_label.label_status = :status', {
        status: filterOptions.label_status,
      });
    }
  }

  /**
   * Apply sorting logic to query builder
   */
  private applySorting(
    qb: SelectQueryBuilder<ViewRayPermissionEntity>,
    sortOptions?: ISortOptions<PermissionSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      qb.addOrderBy(
        `view_ray_permission_label.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
    } else {
      qb.addOrderBy('view_ray_permission_label.createdAt', 'DESC');
    }
  }
}
