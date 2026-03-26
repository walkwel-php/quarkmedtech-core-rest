import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { User } from '../../domain/user';

import { FilterUserDto, SortUserDto } from '../../dto/query-user.dto';
import { UserEntity } from './relational/entities/user.entity';
import { IUserFilters, UserSortField } from '../../dto/user-filter-options.dto';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';

export abstract class UserRepository {
  abstract create(
    data: Omit<User, 'id' | 'createdAt' | 'deletedAt' | 'updatedAt'>,
  ): Promise<User>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterUserDto;
    sortOptions?: SortUserDto;
    paginationOptions: IPaginationOptions;
  }): Promise<{ data: UserEntity[]; totalItems: number }>;

  abstract findAll(): Promise<{
    totalActiveUsers: number;
    totalAdministrators: number;
    totalMfaEnabledUsers: number;
  }>;

  abstract findById(
    id: User['id'],
    includeDeleted?: boolean,
  ): Promise<NullableType<User>>;
  abstract findByUserId(
    id: User['id'],
    withDeleted?: boolean,
  ): Promise<NullableType<User>>;
  abstract findByIds(ids: User['id'][]): Promise<User[]>;
  abstract findByEmail(email: User['email']): Promise<NullableType<User>>;
  abstract findBySocialIdAndProvider({
    socialId,
    provider,
  }: {
    socialId: User['socialId'];
    provider: User['provider'];
  }): Promise<NullableType<User>>;

  abstract update(
    id: User['id'],
    payload: DeepPartial<User>,
  ): Promise<User | null>;

  abstract remove(id: User['id']): Promise<void>;

  // New: restore a soft-deleted user
  abstract restore(id: string): Promise<void>;

  // New: permanently delete a user
  abstract hardDelete(id: string): Promise<void>;

  // New: pagination for soft-deleted users
  abstract findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IUserFilters> | null;
    sortOptions?: ISortOptions<UserSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: User[]; meta: PaginationMetaDto }>;

  abstract findManyWithPaginationNew({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IUserFilters> | null;
    sortOptions?: ISortOptions<UserSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: User[]; meta: PaginationMetaDto }>;
}
