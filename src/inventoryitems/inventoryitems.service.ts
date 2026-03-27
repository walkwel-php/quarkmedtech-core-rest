import {
  // common
  Injectable,
  forwardRef,
  NotFoundException,
  HttpStatus,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { WarehousesService } from '../warehouses/warehouses.service';
import { Warehouse } from '../warehouses/domain/warehouse';
import { PartmastersService } from '../partmasters/partmasters.service';
import { Partmaster } from '../partmasters/domain/partmaster';
import { CreateInventoryitemDto } from './dto/create-inventoryitem.dto';
import { UpdateInventoryitemDto } from './dto/update-inventoryitem.dto';
import { InventoryitemRepository } from './infrastructure/persistence/inventoryitem.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Inventoryitem } from './domain/inventoryitem';
import { User } from '../users/domain/user';
import {
  IInventoryitemsFilters,
  InventoryitemsSortField,
} from './dto/find-all-inventoryitems.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class InventoryitemsService {
  constructor(
    @Inject(forwardRef(() => WarehousesService))
    private readonly warehouseService: WarehousesService,

    @Inject(forwardRef(() => PartmastersService))
    private readonly partmasterService: PartmastersService,

    // Dependencies here
    private readonly inventoryitemRepository: InventoryitemRepository,
  ) {}

  async create(
    createInventoryitemDto: CreateInventoryitemDto,
    user: User,
  ): Promise<Inventoryitem> {
    void user;

    const requestedSlug = createInventoryitemDto.slug?.trim();
    const slugSource = requestedSlug || createInventoryitemDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.inventoryitemRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />
    const warehouseObject = await this.warehouseService.findById(
      createInventoryitemDto.warehouse.id,
    );
    if (!warehouseObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          warehouse: 'notExists',
        },
      });
    }
    const warehouse = warehouseObject;

    const partMasterObject = await this.partmasterService.findById(
      createInventoryitemDto.partMaster.id,
    );
    if (!partMasterObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          partMaster: 'notExists',
        },
      });
    }
    const partMaster = partMasterObject;

    return this.inventoryitemRepository.create({
      ...(createInventoryitemDto as Partial<Inventoryitem>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      warehouse,

      partMaster,

      receivedAt: createInventoryitemDto.receivedAt,

      status: createInventoryitemDto.status,

      warehouseLocation: createInventoryitemDto.warehouseLocation,

      quantityReserved: createInventoryitemDto.quantityReserved,

      quantityOnHand: createInventoryitemDto.quantityOnHand,

      lotNumber: createInventoryitemDto.lotNumber,

      batchNumber: createInventoryitemDto.batchNumber,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IInventoryitemsFilters> | null;
    sortOptions?: ISortOptions<InventoryitemsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Inventoryitem[]; meta: PaginationMetaDto }> {
    return this.inventoryitemRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Inventoryitem['id']) {
    return this.inventoryitemRepository.findById(id);
  }

  findByIds(ids: Inventoryitem['id'][]) {
    return this.inventoryitemRepository.findByIds(ids);
  }

  async update(
    id: Inventoryitem['id'],
    updateInventoryitemDto: UpdateInventoryitemDto,
  ): Promise<Inventoryitem> {
    const current = await this.inventoryitemRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Inventoryitem not found');
    }

    let warehouse: Warehouse | undefined = undefined;
    if (updateInventoryitemDto.warehouse) {
      const warehouseObject = await this.warehouseService.findById(
        updateInventoryitemDto.warehouse.id,
      );
      if (!warehouseObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            warehouse: 'notExists',
          },
        });
      }
      warehouse = warehouseObject;
    }

    let partMaster: Partmaster | undefined = undefined;
    if (updateInventoryitemDto.partMaster) {
      const partMasterObject = await this.partmasterService.findById(
        updateInventoryitemDto.partMaster.id,
      );
      if (!partMasterObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            partMaster: 'notExists',
          },
        });
      }
      partMaster = partMasterObject;
    }

    const updated = await this.inventoryitemRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      warehouse,

      partMaster,

      receivedAt: updateInventoryitemDto.receivedAt,

      status: updateInventoryitemDto.status,

      warehouseLocation: updateInventoryitemDto.warehouseLocation,

      quantityReserved: updateInventoryitemDto.quantityReserved,

      quantityOnHand: updateInventoryitemDto.quantityOnHand,

      lotNumber: updateInventoryitemDto.lotNumber,

      batchNumber: updateInventoryitemDto.batchNumber,

      ...updateInventoryitemDto,
    });

    if (!updated) {
      throw new NotFoundException('Inventoryitem not found');
    }

    return updated;
  }

  async remove(id: Inventoryitem['id']): Promise<void> {
    const existing = await this.inventoryitemRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Inventoryitem not found');
    }

    await this.inventoryitemRepository.remove(id);
  }

  async restore(id: Inventoryitem['id']): Promise<boolean> {
    return this.inventoryitemRepository.restore(id);
  }

  async hardDelete(id: Inventoryitem['id']): Promise<boolean> {
    return this.inventoryitemRepository.hardDelete(id);
  }
}
