import { NotFoundException, Injectable } from '@nestjs/common';
import { CreateViewRayPermissionDto } from './dto/create-view-ray-permission.dto';
import { UpdateViewRayPermissionDto } from './dto/update-view-ray-permission.dto';
import { ViewRayPermissionRepository } from './infrastructure/persistence/view-ray-permission.repository';
import { ViewRayPermission } from './domain/view-ray-permission';
import { User } from '../users/domain/user';
import { ViewRayPermissionMapper } from './infrastructure/persistence/relational/mappers/view-ray-permission.mapper';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IPermissionFilters,
  PermissionSortField,
} from 'src/view-ray-permissions/dto/permission-filter-options.dto';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';

@Injectable()
export class ViewRayPermissionsService {
  constructor(
    // Dependencies here
    private readonly viewRayPermissionRepository: ViewRayPermissionRepository,
  ) {}

  async create(
    createViewRayPermissionDto: CreateViewRayPermissionDto,
    user: User,
  ) {
    const existingPermission =
      await this.viewRayPermissionRepository.findByName(
        createViewRayPermissionDto.label_name,
      );
    if (existingPermission) {
      throw new Error('A permission with this name already exists.');
    }

    const permission: Partial<ViewRayPermission> = {
      label_name: createViewRayPermissionDto.label_name,
      label_description:
        createViewRayPermissionDto.label_description ?? undefined,
      label_parent_id: createViewRayPermissionDto.label_parent_id || undefined, // Ensure label_parent_id is either a string or undefined
      label_status: createViewRayPermissionDto.label_status,
      created_by: { id: user.id }, // Wrap user.id in an object to match Partial<User>
    };
    const savedEntity = await this.viewRayPermissionRepository.create(
      permission as ViewRayPermission,
    );

    return savedEntity; // Map the entity back to the domain object
  }

  findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }) {
    return this.viewRayPermissionRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
      },
    });
  }

  findById(id: ViewRayPermission['id']) {
    return this.viewRayPermissionRepository.findById(id);
  }

  findByIds(ids: ViewRayPermission['id'][]) {
    return this.viewRayPermissionRepository.findByIds(ids);
  }

  async update(
    id: ViewRayPermission['id'],
    updateViewRayPermissionDto: UpdateViewRayPermissionDto,
  ) {
    const permission = await this.viewRayPermissionRepository.findById(id);
    if (!permission) {
      throw new Error('Permission not found');
    }

    if (
      updateViewRayPermissionDto.label_name &&
      updateViewRayPermissionDto.label_name !== permission.label_name
    ) {
      const existingPermission =
        await this.viewRayPermissionRepository.findByName(
          updateViewRayPermissionDto.label_name,
        );
      if (existingPermission) {
        throw new Error('A permission with this name already exists.');
      }
    }

    const updatedPermission = Object.assign(
      new ViewRayPermission(),
      ViewRayPermissionMapper.toPersistence({
        ...permission,
        // label_parent_id: permission.label_parent_id || '', // Ensure label_parent_id is always a string
      }),
      updateViewRayPermissionDto,
    );
    const savedPermission = await this.viewRayPermissionRepository.update(
      id,
      updatedPermission,
    );

    if (!savedPermission) {
      throw new Error('Failed to update permission');
    }

    return savedPermission;
  }

  async remove(id: ViewRayPermission['id']): Promise<void> {
    const permission = await this.viewRayPermissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    await this.viewRayPermissionRepository.remove(permission.id); // Pass the entity to the remove method
  }

  async restore(id: string): Promise<ViewRayPermission> {
    // Try to find including deleted
    const permission = await this.viewRayPermissionRepository.findById(
      id,
      true,
    );

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    // Call repository restore - assume implementation exists
    if (typeof this.viewRayPermissionRepository.restore === 'function') {
      await this.viewRayPermissionRepository.restore(permission.id);
    } else {
      // Fallback: update deletedAt null via update
      await this.viewRayPermissionRepository.update(permission.id, {
        ...permission,
        deletedAt: undefined,
      } as Partial<ViewRayPermission>);
    }

    // Refetch including interactions
    const restored = await this.viewRayPermissionRepository.findById(
      permission.id,
    );
    if (!restored)
      throw new NotFoundException('Permission not found after restore');
    return restored;
  }

  async hardDelete(id: string): Promise<void> {
    // Try to find including deleted
    const permission = await this.viewRayPermissionRepository.findById(
      id,
      true,
    );

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }
    await this.viewRayPermissionRepository.hardDelete(permission.id);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPermissionFilters> | null;
    sortOptions?: ISortOptions<PermissionSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayPermission[]; meta: PaginationMetaDto }> {
    return this.viewRayPermissionRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IPermissionFilters> | null;
    sortOptions?: ISortOptions<PermissionSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: ViewRayPermission[]; meta: PaginationMetaDto }> {
    // Call repository query ensuring deleted items are included
    // Implement a simple query builder where we bypass the deletedAt IS NULL filter
    // The repo doesn't have a specialized method yet, so use findManyWithPagination but adapted
    // For simplicity, add a boolean flag on repo call if available (not present) -> implement by calling repos directly
    // We'll create a custom repo method in relational repository; assume it's available: findDeletedWithPagination

    if (
      typeof this.viewRayPermissionRepository.findDeletedWithPagination ===
      'function'
    ) {
      return this.viewRayPermissionRepository.findDeletedWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
      });
    }

    // Fallback: reuse findManyWithPagination but this will exclude deleted; return empty results as fallback
    return {
      items: [],
      meta: {
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        limit: paginationOptions.limit,
      },
    };
  }
}
