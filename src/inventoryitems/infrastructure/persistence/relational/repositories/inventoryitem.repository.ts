import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { InventoryitemEntity } from '../entities/inventoryitem.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Inventoryitem } from '../../../../domain/inventoryitem';
import { InventoryitemRepository } from '../../inventoryitem.repository';
import { InventoryitemMapper } from '../mappers/inventoryitem.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IInventoryitemsFilters,
  InventoryitemsSortField,
} from '../../../../dto/find-all-inventoryitems.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class InventoryitemRelationalRepository
  implements InventoryitemRepository
{
  constructor(
    @InjectRepository(InventoryitemEntity)
    private readonly inventoryitemRepository: Repository<InventoryitemEntity>,
  ) {}

  async create(data: Partial<Inventoryitem>): Promise<Inventoryitem> {
    const persistenceModel = InventoryitemMapper.toPersistence(data);
    const newEntity = await this.inventoryitemRepository.save(
      this.inventoryitemRepository.create(persistenceModel),
    );
    return InventoryitemMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IInventoryitemsFilters> | null;
    sortOptions?: ISortOptions<InventoryitemsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Inventoryitem[]; meta: PaginationMetaDto }> {
    const queryBuilder =
      this.inventoryitemRepository.createQueryBuilder('inventoryitem');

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
      items: entities.map((entity) => InventoryitemMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(
    id: Inventoryitem['id'],
  ): Promise<NullableType<Inventoryitem>> {
    const entity = await this.inventoryitemRepository.findOne({
      where: { id },
    });

    return entity ? InventoryitemMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Inventoryitem['id'][]): Promise<Inventoryitem[]> {
    const entities = await this.inventoryitemRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => InventoryitemMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.inventoryitemRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Inventoryitem['id'],
    payload: Partial<Inventoryitem>,
  ): Promise<Inventoryitem | null> {
    const entity = await this.inventoryitemRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.inventoryitemRepository.save(
      this.inventoryitemRepository.create(
        InventoryitemMapper.toPersistence({
          ...InventoryitemMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return InventoryitemMapper.toDomain(updatedEntity);
  }

  async remove(id: Inventoryitem['id']): Promise<void> {
    await this.inventoryitemRepository.softDelete(id);
  }

  async restore(id: Inventoryitem['id']): Promise<boolean> {
    const result = await this.inventoryitemRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Inventoryitem['id']): Promise<boolean> {
    const result = await this.inventoryitemRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<InventoryitemEntity>,
    filterOptions?: IFilterOptions<IInventoryitemsFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          inventoryitem.id::text ILIKE :search
          OR inventoryitem.title ILIKE :search
          OR inventoryitem.slug ILIKE :search
          OR COALESCE(inventoryitem.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`inventoryitem.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`inventoryitem.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.batchNumber) {
      queryBuilder.andWhere(`inventoryitem.batchNumber ILIKE :batchNumber`, {
        batchNumber: `%${filterOptions.batchNumber}%`,
      });
    }

    if (filterOptions.lotNumber) {
      queryBuilder.andWhere(`inventoryitem.lotNumber ILIKE :lotNumber`, {
        lotNumber: `%${filterOptions.lotNumber}%`,
      });
    }

    if (filterOptions.quantityOnHand !== undefined) {
      queryBuilder.andWhere(`inventoryitem.quantityOnHand = :quantityOnHand`, {
        quantityOnHand: filterOptions.quantityOnHand,
      });
    }

    if (filterOptions.quantityReserved !== undefined) {
      queryBuilder.andWhere(
        `inventoryitem.quantityReserved = :quantityReserved`,
        { quantityReserved: filterOptions.quantityReserved },
      );
    }

    if (filterOptions.warehouseLocation) {
      queryBuilder.andWhere(
        `inventoryitem.warehouseLocation ILIKE :warehouseLocation`,
        { warehouseLocation: `%${filterOptions.warehouseLocation}%` },
      );
    }

    if (filterOptions.status !== undefined) {
      queryBuilder.andWhere(`inventoryitem.status = :status`, {
        status: filterOptions.status,
      });
    }

    if (filterOptions.receivedAt !== undefined) {
      queryBuilder.andWhere(`inventoryitem.receivedAt = :receivedAt`, {
        receivedAt: filterOptions.receivedAt,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<InventoryitemEntity>,
    sortOptions?: ISortOptions<InventoryitemsSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `inventoryitem.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('inventoryitem.createdAt', 'DESC');
  }
}
