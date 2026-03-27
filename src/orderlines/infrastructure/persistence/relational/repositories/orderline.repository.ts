import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { OrderlineEntity } from '../entities/orderline.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Orderline } from '../../../../domain/orderline';
import { OrderlineRepository } from '../../orderline.repository';
import { OrderlineMapper } from '../mappers/orderline.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IOrderlinesFilters,
  OrderlinesSortField,
} from '../../../../dto/find-all-orderlines.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class OrderlineRelationalRepository implements OrderlineRepository {
  constructor(
    @InjectRepository(OrderlineEntity)
    private readonly orderlineRepository: Repository<OrderlineEntity>,
  ) {}

  async create(data: Partial<Orderline>): Promise<Orderline> {
    const persistenceModel = OrderlineMapper.toPersistence(data);
    const newEntity = await this.orderlineRepository.save(
      this.orderlineRepository.create(persistenceModel),
    );
    return OrderlineMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IOrderlinesFilters> | null;
    sortOptions?: ISortOptions<OrderlinesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Orderline[]; meta: PaginationMetaDto }> {
    const queryBuilder =
      this.orderlineRepository.createQueryBuilder('orderline');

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
      items: entities.map((entity) => OrderlineMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(id: Orderline['id']): Promise<NullableType<Orderline>> {
    const entity = await this.orderlineRepository.findOne({
      where: { id },
    });

    return entity ? OrderlineMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Orderline['id'][]): Promise<Orderline[]> {
    const entities = await this.orderlineRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => OrderlineMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.orderlineRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Orderline['id'],
    payload: Partial<Orderline>,
  ): Promise<Orderline | null> {
    const entity = await this.orderlineRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.orderlineRepository.save(
      this.orderlineRepository.create(
        OrderlineMapper.toPersistence({
          ...OrderlineMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return OrderlineMapper.toDomain(updatedEntity);
  }

  async remove(id: Orderline['id']): Promise<void> {
    await this.orderlineRepository.softDelete(id);
  }

  async restore(id: Orderline['id']): Promise<boolean> {
    const result = await this.orderlineRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Orderline['id']): Promise<boolean> {
    const result = await this.orderlineRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<OrderlineEntity>,
    filterOptions?: IFilterOptions<IOrderlinesFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          orderline.id::text ILIKE :search
          OR orderline.title ILIKE :search
          OR orderline.slug ILIKE :search
          OR COALESCE(orderline.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`orderline.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`orderline.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.quantity !== undefined) {
      queryBuilder.andWhere(`orderline.quantity = :quantity`, {
        quantity: filterOptions.quantity,
      });
    }

    if (filterOptions.unitPrice !== undefined) {
      queryBuilder.andWhere(`orderline.unitPrice = :unitPrice`, {
        unitPrice: filterOptions.unitPrice,
      });
    }

    if (filterOptions.lineTotal !== undefined) {
      queryBuilder.andWhere(`orderline.lineTotal = :lineTotal`, {
        lineTotal: filterOptions.lineTotal,
      });
    }

    if (filterOptions.lineStatus !== undefined) {
      queryBuilder.andWhere(`orderline.lineStatus = :lineStatus`, {
        lineStatus: filterOptions.lineStatus,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<OrderlineEntity>,
    sortOptions?: ISortOptions<OrderlinesSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `orderline.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('orderline.createdAt', 'DESC');
  }
}
