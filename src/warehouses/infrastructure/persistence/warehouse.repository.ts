import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Warehouse } from '../../domain/warehouse';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IWarehousesFilters,
  WarehousesSortField,
} from '../../dto/find-all-warehouses.dto';

export abstract class WarehouseRepository {
  abstract create(data: Partial<Warehouse>): Promise<Warehouse>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IWarehousesFilters> | null;
    sortOptions?: ISortOptions<WarehousesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Warehouse[]; meta: PaginationMetaDto }>;

  abstract findById(id: Warehouse['id']): Promise<NullableType<Warehouse>>;

  abstract findByIds(ids: Warehouse['id'][]): Promise<Warehouse[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Warehouse['id'],
    payload: DeepPartial<Warehouse>,
  ): Promise<Warehouse | null>;

  abstract remove(id: Warehouse['id']): Promise<void>;

  abstract restore(id: Warehouse['id']): Promise<boolean>;

  abstract hardDelete(id: Warehouse['id']): Promise<boolean>;
}
