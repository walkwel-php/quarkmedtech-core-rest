import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Inventoryitem } from '../../domain/inventoryitem';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IInventoryitemsFilters,
  InventoryitemsSortField,
} from '../../dto/find-all-inventoryitems.dto';

export abstract class InventoryitemRepository {
  abstract create(data: Partial<Inventoryitem>): Promise<Inventoryitem>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IInventoryitemsFilters> | null;
    sortOptions?: ISortOptions<InventoryitemsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Inventoryitem[]; meta: PaginationMetaDto }>;

  abstract findById(
    id: Inventoryitem['id'],
  ): Promise<NullableType<Inventoryitem>>;

  abstract findByIds(ids: Inventoryitem['id'][]): Promise<Inventoryitem[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Inventoryitem['id'],
    payload: DeepPartial<Inventoryitem>,
  ): Promise<Inventoryitem | null>;

  abstract remove(id: Inventoryitem['id']): Promise<void>;

  abstract restore(id: Inventoryitem['id']): Promise<boolean>;

  abstract hardDelete(id: Inventoryitem['id']): Promise<boolean>;
}
