import {
  // common
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateViewRayModulesDto } from './dto/create-view-ray-modules.dto';
import { UpdateViewRayModulesDto } from './dto/update-view-ray-modules.dto';
import { ViewRayModulesRepository } from './infrastructure/persistence/view-ray-modules.repository';
import { ViewRayModules } from './domain/view-ray-modules';
import { User } from '../users/domain/user';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IViewRayModulesFilters,
  ViewRayModulesSortField,
} from './dto/find-all-view-ray-modules.dto';

@Injectable()
export class ViewRayModulesService {
  constructor(
    // Dependencies here
    private readonly viewRayModulesRepository: ViewRayModulesRepository,
  ) {}

  async create(
    createViewRayModulesDto: CreateViewRayModulesDto,
    user: User,
  ): Promise<ViewRayModules> {
    const existingModule = await this.viewRayModulesRepository.findByName(
      createViewRayModulesDto.name,
    );
    if (existingModule) {
      throw new Error('A module with this name already exists.');
    }

    const module: Partial<ViewRayModules> = {
      name: createViewRayModulesDto.name,
      slug: createViewRayModulesDto.name.toLowerCase().replace(/\s+/g, '_'),
      isVisible: createViewRayModulesDto.isVisible ?? true,
      createdBy: { id: user.id },
    };

    const savedEntity = await this.viewRayModulesRepository.create(
      module as ViewRayModules,
    );

    return savedEntity;
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IViewRayModulesFilters> | null;
    sortOptions?: ISortOptions<ViewRayModulesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: ViewRayModules[]; meta: PaginationMetaDto }> {
    return this.viewRayModulesRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findAll() {
    return this.viewRayModulesRepository.findAll();
  }

  findById(id: ViewRayModules['id']) {
    return this.viewRayModulesRepository.findById(id);
  }

  findByIds(ids: ViewRayModules['id'][]) {
    return this.viewRayModulesRepository.findByIds(ids);
  }

  async update(
    id: string,
    updateViewRayModulesDto: UpdateViewRayModulesDto,
  ): Promise<ViewRayModules> {
    const module = await this.viewRayModulesRepository.findById(id);
    if (!module) {
      throw new Error('Module not found');
    }

    if (
      updateViewRayModulesDto.name &&
      updateViewRayModulesDto.name !== module.name
    ) {
      const existingModule = await this.viewRayModulesRepository.findByName(
        updateViewRayModulesDto.name,
      );
      if (existingModule) {
        throw new Error('A module with this name already exists.');
      }

      // Regenerate slug if name changed
      updateViewRayModulesDto = {
        ...updateViewRayModulesDto,
        slug: updateViewRayModulesDto.name.toLowerCase().replace(/\s+/g, '_'),
      } as any;
    }

    const updatedModule = {
      ...module,
      ...updateViewRayModulesDto,
    };

    const savedModule = await this.viewRayModulesRepository.update(
      id,
      updatedModule,
    );

    if (!savedModule) {
      throw new Error('Failed to update module');
    }

    return savedModule;
  }

  async remove(id: ViewRayModules['id']): Promise<void> {
    const module = await this.viewRayModulesRepository.findById(id);
    if (!module) {
      throw new NotFoundException('Module not found');
    }

    await this.viewRayModulesRepository.remove(module.id);
  }
}
