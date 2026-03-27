import {
  // common
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import { WarehouseRepository } from './infrastructure/persistence/warehouse.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Warehouse } from './domain/warehouse';
import { User } from '../users/domain/user';
import {
  IWarehousesFilters,
  WarehousesSortField,
} from './dto/find-all-warehouses.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class WarehousesService {
  constructor(
    // Dependencies here
    private readonly warehouseRepository: WarehouseRepository,
  ) {}

  async create(
    createWarehouseDto: CreateWarehouseDto,
    user: User,
  ): Promise<Warehouse> {
    void user;

    const requestedSlug = createWarehouseDto.slug?.trim();
    const slugSource = requestedSlug || createWarehouseDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.warehouseRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />

    return this.warehouseRepository.create({
      ...(createWarehouseDto as Partial<Warehouse>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      status: createWarehouseDto.status,

      contactPhone: createWarehouseDto.contactPhone,

      location: createWarehouseDto.location,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IWarehousesFilters> | null;
    sortOptions?: ISortOptions<WarehousesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Warehouse[]; meta: PaginationMetaDto }> {
    return this.warehouseRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Warehouse['id']) {
    return this.warehouseRepository.findById(id);
  }

  findByIds(ids: Warehouse['id'][]) {
    return this.warehouseRepository.findByIds(ids);
  }

  async update(
    id: Warehouse['id'],
    updateWarehouseDto: UpdateWarehouseDto,
  ): Promise<Warehouse> {
    const current = await this.warehouseRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Warehouse not found');
    }

    const updated = await this.warehouseRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      status: updateWarehouseDto.status,

      contactPhone: updateWarehouseDto.contactPhone,

      location: updateWarehouseDto.location,

      name: updateWarehouseDto.name,

      ...updateWarehouseDto,
    });

    if (!updated) {
      throw new NotFoundException('Warehouse not found');
    }

    return updated;
  }

  async remove(id: Warehouse['id']): Promise<void> {
    const existing = await this.warehouseRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Warehouse not found');
    }

    await this.warehouseRepository.remove(id);
  }

  async restore(id: Warehouse['id']): Promise<boolean> {
    return this.warehouseRepository.restore(id);
  }

  async hardDelete(id: Warehouse['id']): Promise<boolean> {
    return this.warehouseRepository.hardDelete(id);
  }
}
