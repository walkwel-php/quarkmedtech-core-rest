import { Inventorytransaction } from '../../../../domain/inventorytransaction';
import { PartmasterMapper } from '../../../../../partmasters/infrastructure/persistence/relational/mappers/partmaster.mapper';

import { WarehouseMapper } from '../../../../../warehouses/infrastructure/persistence/relational/mappers/warehouse.mapper';

import { InventoryitemMapper } from '../../../../../inventoryitems/infrastructure/persistence/relational/mappers/inventoryitem.mapper';

import { InventorytransactionEntity } from '../entities/inventorytransaction.entity';

export class InventorytransactionMapper {
  static toDomain(raw: InventorytransactionEntity): Inventorytransaction {
    const domainEntity = new Inventorytransaction();
    if (raw.partMaster) {
      domainEntity.partMaster = PartmasterMapper.toDomain(raw.partMaster);
    } else if (raw.partMaster === null) {
      domainEntity.partMaster = null;
    }

    if (raw.warehouse) {
      domainEntity.warehouse = WarehouseMapper.toDomain(raw.warehouse);
    } else if (raw.warehouse === null) {
      domainEntity.warehouse = null;
    }

    if (raw.inventoryItem) {
      domainEntity.inventoryItem = InventoryitemMapper.toDomain(
        raw.inventoryItem,
      );
    }

    domainEntity.executedAt = raw.executedAt;

    domainEntity.reason = raw.reason;

    domainEntity.quantityDelta = raw.quantityDelta;

    domainEntity.transactionType = raw.transactionType;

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
    domainEntity: Partial<Inventorytransaction>,
  ): InventorytransactionEntity {
    const persistenceEntity = new InventorytransactionEntity();
    if (domainEntity.partMaster) {
      persistenceEntity.partMaster = PartmasterMapper.toPersistence(
        domainEntity.partMaster,
      );
    } else if (domainEntity.partMaster === null) {
      persistenceEntity.partMaster = null;
    }

    if (domainEntity.warehouse) {
      persistenceEntity.warehouse = WarehouseMapper.toPersistence(
        domainEntity.warehouse,
      );
    } else if (domainEntity.warehouse === null) {
      persistenceEntity.warehouse = null;
    }

    if (domainEntity.inventoryItem) {
      persistenceEntity.inventoryItem = InventoryitemMapper.toPersistence(
        domainEntity.inventoryItem,
      );
    }

    if (domainEntity.executedAt !== undefined) {
      persistenceEntity.executedAt = domainEntity.executedAt;
    }

    persistenceEntity.reason = domainEntity.reason;

    if (domainEntity.quantityDelta !== undefined) {
      persistenceEntity.quantityDelta = domainEntity.quantityDelta;
    }

    if (domainEntity.transactionType !== undefined) {
      persistenceEntity.transactionType = domainEntity.transactionType;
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
