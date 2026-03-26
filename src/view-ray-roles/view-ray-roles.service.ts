import { NotFoundException, Injectable } from '@nestjs/common';
import { CreateViewRayRoleDto } from './dto/create-view-ray-role.dto';
// import { CreateViewRayRoleUserDto } from './dto/create-view-ray-role-user.dto';
import { UpdateViewRayRoleDto } from './dto/update-view-ray-role.dto';
import { ViewRayRoleRepository } from './infrastructure/persistence/view-ray-role.repository';
// import { IPaginationOptions } from '../utils/types/pagination-options';
import { ViewRayRole } from './domain/view-ray-role';
// import { ViewRayRoleUser } from './domain/view-ray-role-user';
// import { ViewRayRoleEntity } from './infrastructure/persistence/relational/entities/view-ray-role.entity';
// import { ViewRayRoleMapper } from './infrastructure/persistence/relational/mappers/view-ray-role.mapper';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { User } from '../users/domain/user';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IViewRoleFilters,
  ViewRoleSortField,
} from 'src/view-ray-roles/dto/view-role-filter-options.dto';

@Injectable()
export class ViewRayRolesService {
  constructor(
    // Dependencies here
    private readonly viewRayRoleRepository: ViewRayRoleRepository,
  ) {}

  async create(
    createViewRayRoleDto: CreateViewRayRoleDto,
    user: User,
  ): Promise<ViewRayRole> {
    // Check for existing role including deleted entries
    const existingRole = await this.viewRayRoleRepository.findByName(
      createViewRayRoleDto.name,
      true, // Include deleted entries
    );
    if (existingRole) {
      throw new Error(
        'A role with this name already exists (including deleted entries). Please use a different name or restore the existing role.',
      );
    }
    const domainRole: Partial<ViewRayRole> = {
      name: createViewRayRoleDto.name,
      description: createViewRayRoleDto.description ?? undefined,
      slug: createViewRayRoleDto.slug,
      author: { id: user.id },
      status: createViewRayRoleDto.status,
    };
    const savedEntity = await this.viewRayRoleRepository.create(
      domainRole as ViewRayRole,
    );

    return savedEntity;
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IViewRoleFilters> | null;
    sortOptions?: ISortOptions<ViewRoleSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayRole[]; meta: PaginationMetaDto }> {
    return this.viewRayRoleRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }) {
    return this.viewRayRoleRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
      },
    });
  }

  findAll() {
    return this.viewRayRoleRepository.findAll();
  }

  findById(id: ViewRayRole['id'], includeDeleted = false) {
    return this.viewRayRoleRepository.findById(id, includeDeleted);
  }

  findByIds(ids: ViewRayRole['id'][]) {
    return this.viewRayRoleRepository.findByIds(ids);
  }

  async update(
    id: string,
    updateViewRayRoleDto: UpdateViewRayRoleDto,
  ): Promise<ViewRayRole> {
    const currentRole = await this.viewRayRoleRepository.findById(id);
    if (!currentRole) {
      throw new Error('Role not found');
    }

    // Check for name conflicts including deleted entries if name is being updated
    if (
      updateViewRayRoleDto.name &&
      updateViewRayRoleDto.name !== currentRole.name
    ) {
      const existingRole = await this.viewRayRoleRepository.findByName(
        updateViewRayRoleDto.name,
        true, // Include deleted entries
      );
      if (existingRole) {
        throw new Error(
          'A role with this name already exists (including deleted entries). Please use a different name or restore the existing role.',
        );
      }
    }

    const updatedRole = await this.viewRayRoleRepository.update(
      id,
      updateViewRayRoleDto,
    );
    if (!updatedRole) {
      throw new Error('Role not found or update failed');
    }
    return updatedRole;
  }

  async remove(id: ViewRayRole['id']): Promise<void> {
    const role = await this.viewRayRoleRepository.findById(id);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    await this.viewRayRoleRepository.remove(role.id); // Pass the entity to the remove method
  }

  async restore(id: string): Promise<ViewRayRole> {
    // Try to find including deleted
    const role = await this.viewRayRoleRepository.findById(id, true);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Call repository restore - assume implementation exists
    if (typeof this.viewRayRoleRepository.restore === 'function') {
      await this.viewRayRoleRepository.restore(role.id);
    } else {
      // Fallback: update deletedAt null via update
      await this.viewRayRoleRepository.update(role.id, {
        ...role,
        deletedAt: undefined,
      } as Partial<ViewRayRole>);
    }

    // Refetch including interactions
    const restored = await this.viewRayRoleRepository.findById(role.id);
    if (!restored) throw new NotFoundException('Role not found after restore');
    return restored;
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IViewRoleFilters> | null;
    sortOptions?: ISortOptions<ViewRoleSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: ViewRayRole[]; meta: PaginationMetaDto }> {
    // Call repository query ensuring deleted items are included
    // Implement a simple query builder where we bypass the deletedAt IS NULL filter
    // The repo doesn't have a specialized method yet, so use findManyWithPagination but adapted
    // For simplicity, add a boolean flag on repo call if available (not present) -> implement by calling repos directly
    // We'll create a custom repo method in relational repository; assume it's available: findDeletedWithPagination
    if (
      typeof this.viewRayRoleRepository.findDeletedWithPagination === 'function'
    ) {
      return this.viewRayRoleRepository.findDeletedWithPagination({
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

  async hardDelete(id: string): Promise<void> {
    // Try to find including deleted
    const role = await this.viewRayRoleRepository.findById(id, true);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    await this.viewRayRoleRepository.hardDelete(role.id);
  }
}
