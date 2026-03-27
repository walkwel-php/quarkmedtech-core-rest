import {
  // common
  Injectable,
  forwardRef,
  NotFoundException,
  HttpStatus,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { ClientsService } from '../clients/clients.service';
import { Client } from '../clients/domain/client';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderRepository } from './infrastructure/persistence/order.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Order } from './domain/order';
import { User } from '../users/domain/user';
import { IOrdersFilters, OrdersSortField } from './dto/find-all-orders.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(forwardRef(() => ClientsService))
    private readonly clientService: ClientsService,

    // Dependencies here
    private readonly orderRepository: OrderRepository,
  ) {}

  async create(createOrderDto: CreateOrderDto, user: User): Promise<Order> {
    void user;

    const requestedSlug = createOrderDto.slug?.trim();
    const slugSource = requestedSlug || createOrderDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.orderRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />
    const clientObject = await this.clientService.findById(
      createOrderDto.client.id,
    );
    if (!clientObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          client: 'notExists',
        },
      });
    }
    const client = clientObject;

    return this.orderRepository.create({
      ...(createOrderDto as Partial<Order>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      client,

      specialInstructions: createOrderDto.specialInstructions,

      shippingAddress: createOrderDto.shippingAddress,

      desiredDeliveryDate: createOrderDto.desiredDeliveryDate,

      currency: createOrderDto.currency,

      totalAmount: createOrderDto.totalAmount,

      status: createOrderDto.status,

      sourceChannel: createOrderDto.sourceChannel,

      orderType: createOrderDto.orderType,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IOrdersFilters> | null;
    sortOptions?: ISortOptions<OrdersSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Order[]; meta: PaginationMetaDto }> {
    return this.orderRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Order['id']) {
    return this.orderRepository.findById(id);
  }

  findByIds(ids: Order['id'][]) {
    return this.orderRepository.findByIds(ids);
  }

  async update(
    id: Order['id'],
    updateOrderDto: UpdateOrderDto,
  ): Promise<Order> {
    const current = await this.orderRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Order not found');
    }

    let client: Client | undefined = undefined;
    if (updateOrderDto.client) {
      const clientObject = await this.clientService.findById(
        updateOrderDto.client.id,
      );
      if (!clientObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            client: 'notExists',
          },
        });
      }
      client = clientObject;
    }

    const updated = await this.orderRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      client,

      specialInstructions: updateOrderDto.specialInstructions,

      shippingAddress: updateOrderDto.shippingAddress,

      desiredDeliveryDate: updateOrderDto.desiredDeliveryDate,

      currency: updateOrderDto.currency,

      totalAmount: updateOrderDto.totalAmount,

      status: updateOrderDto.status,

      sourceChannel: updateOrderDto.sourceChannel,

      orderType: updateOrderDto.orderType,

      ...updateOrderDto,
    });

    if (!updated) {
      throw new NotFoundException('Order not found');
    }

    return updated;
  }

  async remove(id: Order['id']): Promise<void> {
    const existing = await this.orderRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.remove(id);
  }

  async restore(id: Order['id']): Promise<boolean> {
    return this.orderRepository.restore(id);
  }

  async hardDelete(id: Order['id']): Promise<boolean> {
    return this.orderRepository.hardDelete(id);
  }
}
