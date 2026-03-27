import { Warehouse } from '../../../../domain/warehouse';

import { WarehouseEntity } from '../entities/warehouse.entity';

export class WarehouseMapper {
  static toDomain(raw: WarehouseEntity): Warehouse {
    const domainEntity = new Warehouse();
    domainEntity.status = raw.status;

    domainEntity.contactPhone = raw.contactPhone;

    domainEntity.location = raw.location;

    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Partial<Warehouse>): WarehouseEntity {
    const persistenceEntity = new WarehouseEntity();
    if (!domainEntity) return persistenceEntity;

    if (domainEntity.status !== undefined) {
      persistenceEntity.status = domainEntity.status;
    }

    if (domainEntity.location !== undefined) {
      persistenceEntity.location = domainEntity.location;
    }

    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }

    persistenceEntity.contactPhone = domainEntity.contactPhone;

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
