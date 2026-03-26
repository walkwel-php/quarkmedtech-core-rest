import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import { ViewRayRole } from '../../domain/view-ray-role';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';
import {
  IViewRoleFilters,
  ViewRoleSortField,
} from 'src/view-ray-roles/dto/view-role-filter-options.dto';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';

export abstract class ViewRayRoleRepository {
  abstract create(
    data: Omit<ViewRayRole, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ViewRayRole>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IViewRoleFilters> | null;
    sortOptions?: ISortOptions<ViewRoleSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayRole[]; meta: PaginationMetaDto }>;
  abstract findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<ViewRayRole[]>;

  abstract findAll(): Promise<{
    totalUserCount: number;
    totalPermissionCount: number;
  }>;

  abstract findById(
    id: ViewRayRole['id'],
    withDeleted?: boolean,
  ): Promise<NullableType<ViewRayRole>>;

  abstract findByIds(ids: ViewRayRole['id'][]): Promise<ViewRayRole[]>;

  abstract findByName(
    name: string,
    withDeleted?: boolean,
  ): Promise<NullableType<ViewRayRole>>;

  abstract update(
    id: ViewRayRole['id'],
    payload: DeepPartial<ViewRayRole>,
  ): Promise<ViewRayRole | null>;

  abstract remove(id: ViewRayRole['id']): Promise<void>;

  // New: restore a soft-deleted role
  abstract restore(id: string): Promise<void>;

  // New: pagination for soft-deleted roles
  abstract findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IViewRoleFilters> | null;
    sortOptions?: ISortOptions<ViewRoleSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: ViewRayRole[]; meta: PaginationMetaDto }>;

  // New: permanently delete a role and optionally return deleted file metadata
  abstract hardDelete(id: string): Promise<void>;
}
