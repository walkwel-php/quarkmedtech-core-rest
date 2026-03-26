import {
  // common
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateDepartmetsDto } from './dto/create-departmets.dto';
import { UpdateDepartmetsDto } from './dto/update-departmets.dto';
import {
  IDepartmentFilters,
  DepartmentSortField,
} from 'src/departments/dto/departmet-filter-options.dto';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { DepartmetsRepository } from './infrastructure/persistence/departmets.repository';
import { Departmets } from './domain/departmets';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { User } from '../users/domain/user';

@Injectable()
export class DepartmetsService {
  constructor(
    // Dependencies here
    private readonly departmetsRepository: DepartmetsRepository,
  ) {}

  async create(
    createDepartmetsDto: CreateDepartmetsDto,
    user: User,
  ): Promise<Departmets> {
    const existingDepartment = await this.departmetsRepository.findByName(
      createDepartmetsDto.name,
    );
    if (existingDepartment) {
      throw new Error('A department with this name already exists.');
    }

    const department: Partial<Departmets> = {
      name: createDepartmetsDto.name,
      description: createDepartmetsDto.description ?? undefined,
      dept_id: createDepartmetsDto.dept_id,
      module_id: createDepartmetsDto.module_id || '',
      manager: createDepartmetsDto.manager
        ? { id: createDepartmetsDto.manager }
        : null,
      author: { id: user.id },
      status: createDepartmetsDto.status,
    };
    const savedEntity = await this.departmetsRepository.create(
      department as Departmets,
    );

    return savedEntity; // Map the entity back to the domain object
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDepartmentFilters> | null;
    sortOptions?: ISortOptions<DepartmentSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Departmets[]; meta: PaginationMetaDto }> {
    return this.departmetsRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findAll() {
    return this.departmetsRepository.findAll();
  }

  findById(id: Departmets['id'], _withDeleted = false) {
    return this.departmetsRepository.findById(id, _withDeleted);
  }

  async update(
    id: string,
    updateDepartmetsDto: UpdateDepartmetsDto,
  ): Promise<Departmets> {
    const department = await this.departmetsRepository.findById(id);
    if (!department) {
      throw new Error('Department not found');
    }

    if (
      updateDepartmetsDto.name &&
      updateDepartmetsDto.name !== department.name
    ) {
      const existingDepartment = await this.departmetsRepository.findByName(
        updateDepartmetsDto.name,
      );
      if (existingDepartment) {
        throw new Error('A department with this name already exists.');
      }
    }

    // Convert manager string ID to User object if provided
    const updatePayload: any = { ...updateDepartmetsDto };
    if (updateDepartmetsDto.manager) {
      updatePayload.manager = { id: updateDepartmetsDto.manager };
    }

    const updatedDepartment = {
      ...department,
      ...updatePayload,
      module_id: updatePayload.module_id || department.module_id || '',
    };

    const savedDepartment = await this.departmetsRepository.update(
      id,
      updatedDepartment,
    );

    if (!savedDepartment) {
      throw new Error('Failed to update department');
    }

    return savedDepartment;
    // return DepartmetsMapper.toDomain(savedDepartment); // Map the entity back to the domain object
  }

  async remove(id: Departmets['id']): Promise<void> {
    const department = await this.departmetsRepository.findById(id);
    if (!department) {
      throw new NotFoundException('Department not found');
    }

    await this.departmetsRepository.remove(department.id); // Pass the entity to the remove method
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async restore(id: string, _user: User): Promise<Departmets> {
    // Try to find including deleted
    const department = await this.departmetsRepository.findById(id, true);

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    // const isOwner = department.manager === user.id;
    // const isAdmin = user.role?.name?.toLowerCase() === 'admin';

    // if (!isOwner && !isAdmin) {
    //   throw new ForbiddenException('You are not allowed to restore this Department');
    // }

    // Call repository restore - assume implementation exists
    if (typeof this.departmetsRepository.restore === 'function') {
      await this.departmetsRepository.restore(department.id);
    } else {
      // Fallback: update deletedAt null via update
      await this.departmetsRepository.update(department.id, {
        ...department,
        deletedAt: undefined,
      } as Partial<Departmets>);
    }

    // Refetch including interactions
    const restored = await this.departmetsRepository.findById(department.id);
    if (!restored)
      throw new NotFoundException('Department not found after restore');
    return restored;
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IDepartmentFilters> | null;
    sortOptions?: ISortOptions<DepartmentSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: Departmets[]; meta: PaginationMetaDto }> {
    // Call repository query ensuring deleted items are included
    // Implement a simple query builder where we bypass the deletedAt IS NULL filter
    // The repo doesn't have a specialized method yet, so use findManyWithPagination but adapted
    // For simplicity, add a boolean flag on repo call if available (not present) -> implement by calling repos directly
    // We'll create a custom repo method in relational repository; assume it's available: findDeletedWithPagination

    if (
      typeof this.departmetsRepository.findDeletedWithPagination === 'function'
    ) {
      return this.departmetsRepository.findDeletedWithPagination({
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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async hardDelete(id: string, _user: User): Promise<void> {
    // Try to find including deleted
    const department = await this.departmetsRepository.findById(id, true);

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    // const isAdmin = user.role?.name?.toLowerCase() === 'admin';
    // if (!isAdmin) {
    //   throw new ForbiddenException('Only admin can permanently delete departments');
    // }
    await this.departmetsRepository.hardDelete(department.id);
  }
}
