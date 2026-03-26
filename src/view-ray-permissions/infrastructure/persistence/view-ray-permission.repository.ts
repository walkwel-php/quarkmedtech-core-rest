import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import { ViewRayPermission } from '../../domain/view-ray-permission';
import {
  IPermissionFilters,
  PermissionSortField,
} from 'src/view-ray-permissions/dto/permission-filter-options.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';

export abstract class ViewRayPermissionRepository {
  abstract create(
    data: Omit<ViewRayPermission, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ViewRayPermission>;

  abstract findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<ViewRayPermission[]>;

  abstract findByName(name: string): Promise<NullableType<ViewRayPermission>>;

  abstract findById(
    id: ViewRayPermission['id'],
    withDeleted?: boolean,
  ): Promise<NullableType<ViewRayPermission>>;

  abstract findByIds(
    ids: ViewRayPermission['id'][],
  ): Promise<ViewRayPermission[]>;

  abstract update(
    id: ViewRayPermission['id'],
    payload: DeepPartial<ViewRayPermission>,
  ): Promise<ViewRayPermission | null>;

  abstract remove(id: ViewRayPermission['id']): Promise<void>;

  // New: restore a soft-deleted permission
  abstract restore(id: string): Promise<void>;

  // New: permanently delete a permission and optionally return deleted file metadata
  abstract hardDelete(id: string): Promise<void>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPermissionFilters> | null;
    sortOptions?: ISortOptions<PermissionSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayPermission[]; meta: PaginationMetaDto }>;

  // New: pagination for soft-deleted permissions
  abstract findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IPermissionFilters> | null;
    sortOptions?: ISortOptions<PermissionSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: ViewRayPermission[]; meta: PaginationMetaDto }>;
}
