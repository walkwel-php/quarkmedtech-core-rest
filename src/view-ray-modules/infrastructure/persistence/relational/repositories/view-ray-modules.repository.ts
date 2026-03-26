import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, SelectQueryBuilder } from 'typeorm';
import { ViewRayModulesEntity } from '../entities/view-ray-modules.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { ViewRayModules } from '../../../../domain/view-ray-modules';
import { ViewRayModulesRepository } from '../../view-ray-modules.repository';
import { ViewRayModulesMapper } from '../mappers/view-ray-modules.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IViewRayModulesFilters,
  ViewRayModulesSortField,
} from '../../../../dto/find-all-view-ray-modules.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class ViewRayModulesRelationalRepository
  implements ViewRayModulesRepository
{
  constructor(
    @InjectRepository(ViewRayModulesEntity)
    private readonly viewRayModulesRepository: Repository<ViewRayModulesEntity>,
  ) {}

  async create(data: ViewRayModules): Promise<ViewRayModules> {
    const persistenceModel = ViewRayModulesMapper.toPersistence(data);
    const newEntity = await this.viewRayModulesRepository.save(
      this.viewRayModulesRepository.create(persistenceModel),
    );
    return ViewRayModulesMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IViewRayModulesFilters> | null;
    sortOptions?: ISortOptions<ViewRayModulesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayModules[]; meta: PaginationMetaDto }> {
    const qb = this.viewRayModulesRepository.createQueryBuilder('module');

    // Apply filters and sorting
    this.applyCommonQueryOptions(qb, { filterOptions, sortOptions });

    qb.skip((paginationOptions.page - 1) * paginationOptions.limit).take(
      paginationOptions.limit,
    );

    const { entities } = await qb.getRawAndEntities();

    // Build separate count query
    const countQb = this.buildCountQuery(filterOptions);
    const total = await countQb.getCount();

    const items = entities.map((e) => ViewRayModulesMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<ViewRayModules[]> {
    const entities = await this.viewRayModulesRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });

    return entities.map((entity) => ViewRayModulesMapper.toDomain(entity));
  }

  async findById(
    id: ViewRayModules['id'],
  ): Promise<NullableType<ViewRayModules>> {
    const entity = await this.viewRayModulesRepository.findOne({
      where: { id },
    });

    return entity ? ViewRayModulesMapper.toDomain(entity) : null;
  }

  async findByIds(ids: ViewRayModules['id'][]): Promise<ViewRayModules[]> {
    const entities = await this.viewRayModulesRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => ViewRayModulesMapper.toDomain(entity));
  }

  async findByName(name: string): Promise<NullableType<ViewRayModules>> {
    const entity = await this.viewRayModulesRepository.findOne({
      where: { name },
    });

    if (!entity) {
      return null;
    }

    return ViewRayModulesMapper.toDomain(entity);
  }

  async findAll(): Promise<any> {
    const totalModules = await this.viewRayModulesRepository.count();
    const visibleModules = await this.viewRayModulesRepository.count({
      where: { isVisible: true },
    });
    const hiddenModules = await this.viewRayModulesRepository.count({
      where: { isVisible: false },
    });

    return {
      totalModules,
      visibleModules,
      hiddenModules,
    };
  }

  async update(
    id: ViewRayModules['id'],
    payload: Partial<ViewRayModules>,
  ): Promise<ViewRayModules> {
    const entity = await this.viewRayModulesRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.viewRayModulesRepository.save(
      this.viewRayModulesRepository.create(
        ViewRayModulesMapper.toPersistence({
          ...ViewRayModulesMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return ViewRayModulesMapper.toDomain(updatedEntity);
  }

  async remove(id: ViewRayModules['id']): Promise<void> {
    await this.viewRayModulesRepository.softDelete(id);
  }

  /**
   * Shared helper that applies filters and sorting to the provided QueryBuilder.
   */
  private applyCommonQueryOptions(
    qb: SelectQueryBuilder<ViewRayModulesEntity>,
    opts: {
      filterOptions?: IFilterOptions<IViewRayModulesFilters> | null;
      sortOptions?: ISortOptions<ViewRayModulesSortField>;
    },
  ) {
    const { filterOptions, sortOptions } = opts;

    this.applyFilters(qb, filterOptions);
    this.applySorting(qb, sortOptions);
  }

  /**
   * Apply common filters to query builder
   */
  private applyFilters(
    qb: SelectQueryBuilder<ViewRayModulesEntity>,
    filterOptions?: IFilterOptions<IViewRayModulesFilters> | null,
  ): void {
    if (filterOptions?.search) {
      qb.andWhere('module.name ILIKE :search OR module.slug ILIKE :search', {
        search: `%${filterOptions.search}%`,
      });
    }

    if (
      filterOptions?.isVisible !== undefined &&
      filterOptions?.isVisible !== null
    ) {
      qb.andWhere('module.isVisible = :isVisible', {
        isVisible: filterOptions.isVisible,
      });
    }
  }

  /**
   * Apply sorting logic to query builder
   */
  private applySorting(
    qb: SelectQueryBuilder<ViewRayModulesEntity>,
    sortOptions?: ISortOptions<ViewRayModulesSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      qb.addOrderBy(
        `module.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
    } else {
      qb.addOrderBy('module.createdAt', 'DESC');
    }
  }

  /**
   * Build a count query with filters applied
   */
  private buildCountQuery(
    filterOptions?: IFilterOptions<IViewRayModulesFilters> | null,
  ): SelectQueryBuilder<ViewRayModulesEntity> {
    const countQb = this.viewRayModulesRepository.createQueryBuilder('module');
    countQb.where('1=1');
    this.applyFilters(countQb, filterOptions);
    return countQb;
  }
}
