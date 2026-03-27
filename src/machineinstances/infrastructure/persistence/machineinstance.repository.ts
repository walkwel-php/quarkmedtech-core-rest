import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Machineinstance } from '../../domain/machineinstance';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IMachineinstancesFilters,
  MachineinstancesSortField,
} from '../../dto/find-all-machineinstances.dto';

export abstract class MachineinstanceRepository {
  abstract create(data: Partial<Machineinstance>): Promise<Machineinstance>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IMachineinstancesFilters> | null;
    sortOptions?: ISortOptions<MachineinstancesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Machineinstance[]; meta: PaginationMetaDto }>;

  abstract findById(
    id: Machineinstance['id'],
  ): Promise<NullableType<Machineinstance>>;

  abstract findByIds(ids: Machineinstance['id'][]): Promise<Machineinstance[]>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract update(
    id: Machineinstance['id'],
    payload: DeepPartial<Machineinstance>,
  ): Promise<Machineinstance | null>;

  abstract remove(id: Machineinstance['id']): Promise<void>;

  abstract restore(id: Machineinstance['id']): Promise<boolean>;

  abstract hardDelete(id: Machineinstance['id']): Promise<boolean>;
}
