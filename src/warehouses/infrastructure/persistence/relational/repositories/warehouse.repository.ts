import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { WarehouseEntity } from '../entities/warehouse.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Warehouse } from '../../../../domain/warehouse';
import { WarehouseRepository } from '../../warehouse.repository';
import { WarehouseMapper } from '../mappers/warehouse.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IWarehousesFilters,
  WarehousesSortField,
} from '../../../../dto/find-all-warehouses.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class WarehouseRelationalRepository implements WarehouseRepository {
  constructor(
    @InjectRepository(WarehouseEntity)
    private readonly warehouseRepository: Repository<WarehouseEntity>,
  ) {}

  async create(data: Partial<Warehouse>): Promise<Warehouse> {
    const persistenceModel = WarehouseMapper.toPersistence(data);
    const newEntity = await this.warehouseRepository.save(
      this.warehouseRepository.create(persistenceModel),
    );
    return WarehouseMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IWarehousesFilters> | null;
    sortOptions?: ISortOptions<WarehousesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Warehouse[]; meta: PaginationMetaDto }> {
    const queryBuilder =
      this.warehouseRepository.createQueryBuilder('warehouse');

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
      items: entities.map((entity) => WarehouseMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(id: Warehouse['id']): Promise<NullableType<Warehouse>> {
    const entity = await this.warehouseRepository.findOne({
      where: { id },
    });

    return entity ? WarehouseMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Warehouse['id'][]): Promise<Warehouse[]> {
    const entities = await this.warehouseRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => WarehouseMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.warehouseRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Warehouse['id'],
    payload: Partial<Warehouse>,
  ): Promise<Warehouse | null> {
    const entity = await this.warehouseRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.warehouseRepository.save(
      this.warehouseRepository.create(
        WarehouseMapper.toPersistence({
          ...WarehouseMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return WarehouseMapper.toDomain(updatedEntity);
  }

  async remove(id: Warehouse['id']): Promise<void> {
    await this.warehouseRepository.softDelete(id);
  }

  async restore(id: Warehouse['id']): Promise<boolean> {
    const result = await this.warehouseRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Warehouse['id']): Promise<boolean> {
    const result = await this.warehouseRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<WarehouseEntity>,
    filterOptions?: IFilterOptions<IWarehousesFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          warehouse.id::text ILIKE :search
          OR warehouse.title ILIKE :search
          OR warehouse.slug ILIKE :search
          OR COALESCE(warehouse.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`warehouse.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`warehouse.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.name) {
      queryBuilder.andWhere(`warehouse.name ILIKE :name`, {
        name: `%${filterOptions.name}%`,
      });
    }

    if (filterOptions.location) {
      queryBuilder.andWhere(`warehouse.location ILIKE :location`, {
        location: `%${filterOptions.location}%`,
      });
    }

    if (filterOptions.contactPhone) {
      queryBuilder.andWhere(`warehouse.contactPhone ILIKE :contactPhone`, {
        contactPhone: `%${filterOptions.contactPhone}%`,
      });
    }

    if (filterOptions.status !== undefined) {
      queryBuilder.andWhere(`warehouse.status = :status`, {
        status: filterOptions.status,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<WarehouseEntity>,
    sortOptions?: ISortOptions<WarehousesSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `warehouse.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('warehouse.createdAt', 'DESC');
  }
}
