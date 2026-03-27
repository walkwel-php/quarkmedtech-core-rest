import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Client } from '../../domain/client';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IClientsFilters,
  ClientsSortField,
} from '../../dto/find-all-clients.dto';

export abstract class ClientRepository {
  abstract create(data: Partial<Client>): Promise<Client>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IClientsFilters> | null;
    sortOptions?: ISortOptions<ClientsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Client[]; meta: PaginationMetaDto }>;

  abstract findById(id: Client['id']): Promise<NullableType<Client>>;

  abstract findByIds(ids: Client['id'][]): Promise<Client[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Client['id'],
    payload: DeepPartial<Client>,
  ): Promise<Client | null>;

  abstract remove(id: Client['id']): Promise<void>;

  abstract restore(id: Client['id']): Promise<boolean>;

  abstract hardDelete(id: Client['id']): Promise<boolean>;
}
