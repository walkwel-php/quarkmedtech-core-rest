import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { Departmets } from '../../domain/departmets';
import { CreateDepartmetsDto } from '../../dto/create-departmets.dto';
import {
  IDepartmentFilters,
  DepartmentSortField,
} from '../../dto/departmet-filter-options.dto';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';

export abstract class DepartmetsRepository {
  abstract create(data: Departmets | CreateDepartmetsDto): Promise<Departmets>;
  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDepartmentFilters> | null;
    sortOptions?: ISortOptions<DepartmentSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Departmets[]; meta: PaginationMetaDto }>;
  abstract findById(
    id: Departmets['id'],
    withDeleted?: boolean,
  ): Promise<NullableType<Departmets>>;

  abstract findByName(name: string): Promise<NullableType<Departmets>>;

  abstract findAll(): Promise<{
    totalEmployeesCount: number;
    totalActiveDepartment: number;
    totalInActiveDepartment: number;
  }>;

  abstract update(
    id: Departmets['id'],
    payload: Partial<Departmets>,
  ): Promise<Departmets>;

  abstract remove(id: Departmets['id']): Promise<void>;

  // New: pagination for soft-deleted departments
  abstract findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IDepartmentFilters> | null;
    sortOptions?: ISortOptions<DepartmentSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: Departmets[]; meta: PaginationMetaDto }>;

  // New: restore a soft-deleted department
  abstract restore(id: string): Promise<void>;

  // New: permanently delete a department and optionally return deleted file metadata
  abstract hardDelete(id: string): Promise<void>;
}
