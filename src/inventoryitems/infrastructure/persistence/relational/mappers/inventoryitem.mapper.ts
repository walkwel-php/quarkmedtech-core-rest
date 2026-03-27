import { Inventoryitem } from '../../../../domain/inventoryitem';
import { WarehouseMapper } from '../../../../../warehouses/infrastructure/persistence/relational/mappers/warehouse.mapper';

import { PartmasterMapper } from '../../../../../partmasters/infrastructure/persistence/relational/mappers/partmaster.mapper';

import { InventoryitemEntity } from '../entities/inventoryitem.entity';

export class InventoryitemMapper {
  static toDomain(raw: InventoryitemEntity): Inventoryitem {
    const domainEntity = new Inventoryitem();
    if (raw.warehouse) {
      domainEntity.warehouse = WarehouseMapper.toDomain(raw.warehouse);
    }

    if (raw.partMaster) {
      domainEntity.partMaster = PartmasterMapper.toDomain(raw.partMaster);
    }

    domainEntity.receivedAt = raw.receivedAt;

    domainEntity.status = raw.status;

    domainEntity.warehouseLocation = raw.warehouseLocation;

    domainEntity.quantityReserved = raw.quantityReserved;

    domainEntity.quantityOnHand = raw.quantityOnHand;

    domainEntity.lotNumber = raw.lotNumber;

    domainEntity.batchNumber = raw.batchNumber;

    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(
    domainEntity: Partial<Inventoryitem>,
  ): InventoryitemEntity {
    const persistenceEntity = new InventoryitemEntity();
    if (domainEntity.warehouse) {
      persistenceEntity.warehouse = WarehouseMapper.toPersistence(
        domainEntity.warehouse,
      );
    }

    if (domainEntity.partMaster) {
      persistenceEntity.partMaster = PartmasterMapper.toPersistence(
        domainEntity.partMaster,
      );
    }

    persistenceEntity.receivedAt = domainEntity.receivedAt;

    if (domainEntity.status !== undefined) {
      persistenceEntity.status = domainEntity.status;
    }

    persistenceEntity.warehouseLocation = domainEntity.warehouseLocation;

    if (domainEntity.quantityReserved !== undefined) {
      persistenceEntity.quantityReserved = domainEntity.quantityReserved;
    }

    if (domainEntity.quantityOnHand !== undefined) {
      persistenceEntity.quantityOnHand = domainEntity.quantityOnHand;
    }

    persistenceEntity.lotNumber = domainEntity.lotNumber;

    if (domainEntity.batchNumber !== undefined) {
      persistenceEntity.batchNumber = domainEntity.batchNumber;
    }

    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    if (domainEntity.title !== undefined) {
      persistenceEntity.title = domainEntity.title;
    }
    if (domainEntity.slug !== undefined) {
      persistenceEntity.slug = domainEntity.slug;
    }
    if (domainEntity.description !== undefined) {
      persistenceEntity.description = domainEntity.description;
    }
    if (domainEntity.createdAt) {
      persistenceEntity.createdAt = domainEntity.createdAt;
    }
    if (domainEntity.updatedAt) {
      persistenceEntity.updatedAt = domainEntity.updatedAt;
    }
    if (domainEntity.deletedAt !== undefined) {
      persistenceEntity.deletedAt = domainEntity.deletedAt;
    }

    return persistenceEntity;
  }
}
