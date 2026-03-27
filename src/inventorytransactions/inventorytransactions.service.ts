import {
  // common
  Injectable,
  forwardRef,
  NotFoundException,
  HttpStatus,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { PartmastersService } from '../partmasters/partmasters.service';
import { Partmaster } from '../partmasters/domain/partmaster';
import { WarehousesService } from '../warehouses/warehouses.service';
import { Warehouse } from '../warehouses/domain/warehouse';
import { InventoryitemsService } from '../inventoryitems/inventoryitems.service';
import { Inventoryitem } from '../inventoryitems/domain/inventoryitem';
import { CreateInventorytransactionDto } from './dto/create-inventorytransaction.dto';
import { UpdateInventorytransactionDto } from './dto/update-inventorytransaction.dto';
import { InventorytransactionRepository } from './infrastructure/persistence/inventorytransaction.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Inventorytransaction } from './domain/inventorytransaction';
import { User } from '../users/domain/user';
import {
  IInventorytransactionsFilters,
  InventorytransactionsSortField,
} from './dto/find-all-inventorytransactions.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class InventorytransactionsService {
  constructor(
    @Inject(forwardRef(() => PartmastersService))
    private readonly partmasterService: PartmastersService,

    @Inject(forwardRef(() => WarehousesService))
    private readonly warehouseService: WarehousesService,

    @Inject(forwardRef(() => InventoryitemsService))
    private readonly inventoryitemService: InventoryitemsService,

    // Dependencies here
    private readonly inventorytransactionRepository: InventorytransactionRepository,
  ) {}

  async create(
    createInventorytransactionDto: CreateInventorytransactionDto,
    user: User,
  ): Promise<Inventorytransaction> {
    void user;

    const requestedSlug = createInventorytransactionDto.slug?.trim();
    const slugSource = requestedSlug || createInventorytransactionDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.inventorytransactionRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />
    let partMaster: Partmaster | null | undefined = undefined;

    if (createInventorytransactionDto.partMaster) {
      const partMasterObject = await this.partmasterService.findById(
        createInventorytransactionDto.partMaster.id,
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
    } else if (createInventorytransactionDto.partMaster === null) {
      partMaster = null;
    }

    let warehouse: Warehouse | null | undefined = undefined;

    if (createInventorytransactionDto.warehouse) {
      const warehouseObject = await this.warehouseService.findById(
        createInventorytransactionDto.warehouse.id,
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
    } else if (createInventorytransactionDto.warehouse === null) {
      warehouse = null;
    }

    const inventoryItemObject = await this.inventoryitemService.findById(
      createInventorytransactionDto.inventoryItem.id,
    );
    if (!inventoryItemObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          inventoryItem: 'notExists',
        },
      });
    }
    const inventoryItem = inventoryItemObject;

    return this.inventorytransactionRepository.create({
      ...(createInventorytransactionDto as Partial<Inventorytransaction>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      partMaster,

      warehouse,

      inventoryItem,

      executedAt: createInventorytransactionDto.executedAt,

      reason: createInventorytransactionDto.reason,

      quantityDelta: createInventorytransactionDto.quantityDelta,

      transactionType: createInventorytransactionDto.transactionType,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IInventorytransactionsFilters> | null;
    sortOptions?: ISortOptions<InventorytransactionsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Inventorytransaction[]; meta: PaginationMetaDto }> {
    return this.inventorytransactionRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Inventorytransaction['id']) {
    return this.inventorytransactionRepository.findById(id);
  }

  findByIds(ids: Inventorytransaction['id'][]) {
    return this.inventorytransactionRepository.findByIds(ids);
  }

  async update(
    id: Inventorytransaction['id'],
    updateInventorytransactionDto: UpdateInventorytransactionDto,
  ): Promise<Inventorytransaction> {
    const current = await this.inventorytransactionRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    let partMaster: Partmaster | null | undefined = undefined;
    if (updateInventorytransactionDto.partMaster) {
      const partMasterObject = await this.partmasterService.findById(
        updateInventorytransactionDto.partMaster.id,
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
    } else if (updateInventorytransactionDto.partMaster === null) {
      partMaster = null;
    }

    let warehouse: Warehouse | null | undefined = undefined;
    if (updateInventorytransactionDto.warehouse) {
      const warehouseObject = await this.warehouseService.findById(
        updateInventorytransactionDto.warehouse.id,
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
    } else if (updateInventorytransactionDto.warehouse === null) {
      warehouse = null;
    }

    let inventoryItem: Inventoryitem | undefined = undefined;
    if (updateInventorytransactionDto.inventoryItem) {
      const inventoryItemObject = await this.inventoryitemService.findById(
        updateInventorytransactionDto.inventoryItem.id,
      );
      if (!inventoryItemObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            inventoryItem: 'notExists',
          },
        });
      }
      inventoryItem = inventoryItemObject;
    }

    const updated = await this.inventorytransactionRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      partMaster,

      warehouse,

      inventoryItem,

      executedAt: updateInventorytransactionDto.executedAt,

      reason: updateInventorytransactionDto.reason,

      quantityDelta: updateInventorytransactionDto.quantityDelta,

      transactionType: updateInventorytransactionDto.transactionType,

      ...updateInventorytransactionDto,
    });

    if (!updated) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    return updated;
  }

  async remove(id: Inventorytransaction['id']): Promise<void> {
    const existing = await this.inventorytransactionRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    await this.inventorytransactionRepository.remove(id);
  }

  async restore(id: Inventorytransaction['id']): Promise<boolean> {
    return this.inventorytransactionRepository.restore(id);
  }

  async hardDelete(id: Inventorytransaction['id']): Promise<boolean> {
    return this.inventorytransactionRepository.hardDelete(id);
  }
}
