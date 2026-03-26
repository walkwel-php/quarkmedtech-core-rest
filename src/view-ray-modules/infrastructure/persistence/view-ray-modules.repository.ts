import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { ViewRayModules } from '../../domain/view-ray-modules';
import {
  IViewRayModulesFilters,
  ViewRayModulesSortField,
} from '../../dto/find-all-view-ray-modules.dto';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';

export abstract class ViewRayModulesRepository {
  abstract create(
    data: Omit<ViewRayModules, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ViewRayModules>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IViewRayModulesFilters> | null;
    sortOptions?: ISortOptions<ViewRayModulesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayModules[]; meta: PaginationMetaDto }>;

  abstract findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<ViewRayModules[]>;

  abstract findById(
    id: ViewRayModules['id'],
  ): Promise<NullableType<ViewRayModules>>;
  abstract findByIds(ids: ViewRayModules['id'][]): Promise<ViewRayModules[]>;

  abstract findByName(name: string): Promise<NullableType<ViewRayModules>>;

  abstract findAll(): Promise<any>;

  abstract update(
    id: ViewRayModules['id'],
    payload: DeepPartial<ViewRayModules>,
  ): Promise<ViewRayModules | null>;

  abstract remove(id: ViewRayModules['id']): Promise<void>;
}
