import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Inventorytransaction } from '../../domain/inventorytransaction';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IInventorytransactionsFilters,
  InventorytransactionsSortField,
} from '../../dto/find-all-inventorytransactions.dto';

export abstract class InventorytransactionRepository {
  abstract create(
    data: Partial<Inventorytransaction>,
  ): Promise<Inventorytransaction>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IInventorytransactionsFilters> | null;
    sortOptions?: ISortOptions<InventorytransactionsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Inventorytransaction[]; meta: PaginationMetaDto }>;

  abstract findById(
    id: Inventorytransaction['id'],
  ): Promise<NullableType<Inventorytransaction>>;

  abstract findByIds(
    ids: Inventorytransaction['id'][],
  ): Promise<Inventorytransaction[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Inventorytransaction['id'],
    payload: DeepPartial<Inventorytransaction>,
  ): Promise<Inventorytransaction | null>;

  abstract remove(id: Inventorytransaction['id']): Promise<void>;

  abstract restore(id: Inventorytransaction['id']): Promise<boolean>;

  abstract hardDelete(id: Inventorytransaction['id']): Promise<boolean>;
}
