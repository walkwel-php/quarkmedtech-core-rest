import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
// import { IPaginationOptions } from '../../../utils/types/pagination-options';
import { userMfaDevices } from '../../domain/user-mfa-devices';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IDevicesFilters,
  DeviceSortField,
} from '../../dto/user-mfa-devices-filter-options.dto';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';

export abstract class userMfaDevicesRepository {
  abstract create(
    data: Omit<userMfaDevices, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<userMfaDevices>;

  abstract findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<userMfaDevices[]>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDevicesFilters> | null;
    sortOptions?: ISortOptions<DeviceSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: userMfaDevices[]; meta: PaginationMetaDto }>;

  abstract findById(
    id: userMfaDevices['id'],
  ): Promise<NullableType<userMfaDevices>>;

  abstract findByDeviceName(
    user_id: userMfaDevices['user_id'],
    device_name: userMfaDevices['device_name'],
  ): Promise<NullableType<userMfaDevices>>;

  abstract findByIds(ids: userMfaDevices['id'][]): Promise<userMfaDevices[]>;

  abstract findByUserId(userId: string): Promise<userMfaDevices[]>;

  abstract update(
    id: userMfaDevices['id'],
    payload: DeepPartial<userMfaDevices>,
  ): Promise<userMfaDevices | null>;

  abstract remove(id: userMfaDevices['id']): Promise<void>;
}
