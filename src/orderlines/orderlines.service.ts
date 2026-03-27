import {
  // common
  Injectable,
  forwardRef,
  NotFoundException,
  HttpStatus,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { PartmastersService } from '../partmasters/partmasters.service';
import { Partmaster } from '../partmasters/domain/partmaster';
import { OrdersService } from '../orders/orders.service';
import { Order } from '../orders/domain/order';
import { CreateOrderlineDto } from './dto/create-orderline.dto';
import { UpdateOrderlineDto } from './dto/update-orderline.dto';
import { OrderlineRepository } from './infrastructure/persistence/orderline.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Orderline } from './domain/orderline';
import { User } from '../users/domain/user';
import {
  IOrderlinesFilters,
  OrderlinesSortField,
} from './dto/find-all-orderlines.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class OrderlinesService {
  constructor(
    @Inject(forwardRef(() => PartmastersService))
    private readonly partmasterService: PartmastersService,

    @Inject(forwardRef(() => OrdersService))
    private readonly orderService: OrdersService,

    // Dependencies here
    private readonly orderlineRepository: OrderlineRepository,
  ) {}

  async create(
    createOrderlineDto: CreateOrderlineDto,
    user: User,
  ): Promise<Orderline> {
    void user;

    const requestedSlug = createOrderlineDto.slug?.trim();
    const slugSource = requestedSlug || createOrderlineDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.orderlineRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />
    const partMasterObject = await this.partmasterService.findById(
      createOrderlineDto.partMaster.id,
    );
    if (!partMasterObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          partMaster: 'notExists',
        },
      });
    }
    const partMaster = partMasterObject;

    const orderObject = await this.orderService.findById(
      createOrderlineDto.order.id,
    );
    if (!orderObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          order: 'notExists',
        },
      });
    }
    const order = orderObject;

    return this.orderlineRepository.create({
      ...(createOrderlineDto as Partial<Orderline>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      partMaster,

      order,

      lineStatus: createOrderlineDto.lineStatus,

      lineTotal: createOrderlineDto.lineTotal,

      unitPrice: createOrderlineDto.unitPrice,

      quantity: createOrderlineDto.quantity,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IOrderlinesFilters> | null;
    sortOptions?: ISortOptions<OrderlinesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Orderline[]; meta: PaginationMetaDto }> {
    return this.orderlineRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Orderline['id']) {
    return this.orderlineRepository.findById(id);
  }

  findByIds(ids: Orderline['id'][]) {
    return this.orderlineRepository.findByIds(ids);
  }

  async update(
    id: Orderline['id'],
    updateOrderlineDto: UpdateOrderlineDto,
  ): Promise<Orderline> {
    const current = await this.orderlineRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Orderline not found');
    }

    let partMaster: Partmaster | undefined = undefined;
    if (updateOrderlineDto.partMaster) {
      const partMasterObject = await this.partmasterService.findById(
        updateOrderlineDto.partMaster.id,
      );
      if (!partMasterObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            partMaster: 'notExists',
          },
        });
      }
      partMaster = partMasterObject;
    }

    let order: Order | undefined = undefined;
    if (updateOrderlineDto.order) {
      const orderObject = await this.orderService.findById(
        updateOrderlineDto.order.id,
      );
      if (!orderObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            order: 'notExists',
          },
        });
      }
      order = orderObject;
    }

    const updated = await this.orderlineRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      partMaster,

      order,

      lineStatus: updateOrderlineDto.lineStatus,

      lineTotal: updateOrderlineDto.lineTotal,

      unitPrice: updateOrderlineDto.unitPrice,

      quantity: updateOrderlineDto.quantity,

      ...updateOrderlineDto,
    });

    if (!updated) {
      throw new NotFoundException('Orderline not found');
    }

    return updated;
  }

  async remove(id: Orderline['id']): Promise<void> {
    const existing = await this.orderlineRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Orderline not found');
    }

    await this.orderlineRepository.remove(id);
  }

  async restore(id: Orderline['id']): Promise<boolean> {
    return this.orderlineRepository.restore(id);
  }

  async hardDelete(id: Orderline['id']): Promise<boolean> {
    return this.orderlineRepository.hardDelete(id);
  }
}
