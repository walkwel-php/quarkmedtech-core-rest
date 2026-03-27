import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Order } from '../../domain/order';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import { IOrdersFilters, OrdersSortField } from '../../dto/find-all-orders.dto';

export abstract class OrderRepository {
  abstract create(data: Partial<Order>): Promise<Order>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IOrdersFilters> | null;
    sortOptions?: ISortOptions<OrdersSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Order[]; meta: PaginationMetaDto }>;

  abstract findById(id: Order['id']): Promise<NullableType<Order>>;

  abstract findByIds(ids: Order['id'][]): Promise<Order[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Order['id'],
    payload: DeepPartial<Order>,
  ): Promise<Order | null>;

  abstract remove(id: Order['id']): Promise<void>;

  abstract restore(id: Order['id']): Promise<boolean>;

  abstract hardDelete(id: Order['id']): Promise<boolean>;
}
