import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { OrderEntity } from '../entities/order.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Order } from '../../../../domain/order';
import { OrderRepository } from '../../order.repository';
import { OrderMapper } from '../mappers/order.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IOrdersFilters,
  OrdersSortField,
} from '../../../../dto/find-all-orders.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class OrderRelationalRepository implements OrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
  ) {}

  async create(data: Partial<Order>): Promise<Order> {
    const persistenceModel = OrderMapper.toPersistence(data);
    const newEntity = await this.orderRepository.save(
      this.orderRepository.create(persistenceModel),
    );
    return OrderMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IOrdersFilters> | null;
    sortOptions?: ISortOptions<OrdersSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Order[]; meta: PaginationMetaDto }> {
    const queryBuilder = this.orderRepository.createQueryBuilder('order');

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
      items: entities.map((entity) => OrderMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(id: Order['id']): Promise<NullableType<Order>> {
    const entity = await this.orderRepository.findOne({
      where: { id },
    });

    return entity ? OrderMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Order['id'][]): Promise<Order[]> {
    const entities = await this.orderRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => OrderMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.orderRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Order['id'],
    payload: Partial<Order>,
  ): Promise<Order | null> {
    const entity = await this.orderRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.orderRepository.save(
      this.orderRepository.create(
        OrderMapper.toPersistence({
          ...OrderMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return OrderMapper.toDomain(updatedEntity);
  }

  async remove(id: Order['id']): Promise<void> {
    await this.orderRepository.softDelete(id);
  }

  async restore(id: Order['id']): Promise<boolean> {
    const result = await this.orderRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Order['id']): Promise<boolean> {
    const result = await this.orderRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<OrderEntity>,
    filterOptions?: IFilterOptions<IOrdersFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          order.id::text ILIKE :search
          OR order.title ILIKE :search
          OR order.slug ILIKE :search
          OR COALESCE(order.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`order.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`order.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.orderType !== undefined) {
      queryBuilder.andWhere(`order.orderType = :orderType`, {
        orderType: filterOptions.orderType,
      });
    }

    if (filterOptions.sourceChannel !== undefined) {
      queryBuilder.andWhere(`order.sourceChannel = :sourceChannel`, {
        sourceChannel: filterOptions.sourceChannel,
      });
    }

    if (filterOptions.status !== undefined) {
      queryBuilder.andWhere(`order.status = :status`, {
        status: filterOptions.status,
      });
    }

    if (filterOptions.totalAmount !== undefined) {
      queryBuilder.andWhere(`order.totalAmount = :totalAmount`, {
        totalAmount: filterOptions.totalAmount,
      });
    }

    if (filterOptions.currency) {
      queryBuilder.andWhere(`order.currency ILIKE :currency`, {
        currency: `%${filterOptions.currency}%`,
      });
    }

    if (filterOptions.desiredDeliveryDate !== undefined) {
      queryBuilder.andWhere(
        `order.desiredDeliveryDate = :desiredDeliveryDate`,
        { desiredDeliveryDate: filterOptions.desiredDeliveryDate },
      );
    }

    if (filterOptions.shippingAddress) {
      queryBuilder.andWhere(`order.shippingAddress ILIKE :shippingAddress`, {
        shippingAddress: `%${filterOptions.shippingAddress}%`,
      });
    }

    if (filterOptions.specialInstructions) {
      queryBuilder.andWhere(
        `order.specialInstructions ILIKE :specialInstructions`,
        { specialInstructions: `%${filterOptions.specialInstructions}%` },
      );
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<OrderEntity>,
    sortOptions?: ISortOptions<OrdersSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `order.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('order.createdAt', 'DESC');
  }
}
