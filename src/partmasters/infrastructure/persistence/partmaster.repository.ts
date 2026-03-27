import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Partmaster } from '../../domain/partmaster';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IPartmastersFilters,
  PartmastersSortField,
} from '../../dto/find-all-partmasters.dto';

export abstract class PartmasterRepository {
  abstract create(data: Partial<Partmaster>): Promise<Partmaster>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPartmastersFilters> | null;
    sortOptions?: ISortOptions<PartmastersSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Partmaster[]; meta: PaginationMetaDto }>;

  abstract findById(id: Partmaster['id']): Promise<NullableType<Partmaster>>;

  abstract findByIds(ids: Partmaster['id'][]): Promise<Partmaster[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Partmaster['id'],
    payload: DeepPartial<Partmaster>,
  ): Promise<Partmaster | null>;

  abstract remove(id: Partmaster['id']): Promise<void>;

  abstract restore(id: Partmaster['id']): Promise<boolean>;

  abstract hardDelete(id: Partmaster['id']): Promise<boolean>;
}
