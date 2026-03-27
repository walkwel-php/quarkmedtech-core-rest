import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Orderline } from '../../domain/orderline';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IOrderlinesFilters,
  OrderlinesSortField,
} from '../../dto/find-all-orderlines.dto';

export abstract class OrderlineRepository {
  abstract create(data: Partial<Orderline>): Promise<Orderline>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IOrderlinesFilters> | null;
    sortOptions?: ISortOptions<OrderlinesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Orderline[]; meta: PaginationMetaDto }>;

  abstract findById(id: Orderline['id']): Promise<NullableType<Orderline>>;

  abstract findByIds(ids: Orderline['id'][]): Promise<Orderline[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Orderline['id'],
    payload: DeepPartial<Orderline>,
  ): Promise<Orderline | null>;

  abstract remove(id: Orderline['id']): Promise<void>;

  abstract restore(id: Orderline['id']): Promise<boolean>;

  abstract hardDelete(id: Orderline['id']): Promise<boolean>;
}
