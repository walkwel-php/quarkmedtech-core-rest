import { Orderline } from '../../../../domain/orderline';
import { PartmasterMapper } from '../../../../../partmasters/infrastructure/persistence/relational/mappers/partmaster.mapper';

import { OrderMapper } from '../../../../../orders/infrastructure/persistence/relational/mappers/order.mapper';

import { OrderlineEntity } from '../entities/orderline.entity';

export class OrderlineMapper {
  static toDomain(raw: OrderlineEntity): Orderline {
    const domainEntity = new Orderline();
    if (raw.partMaster) {
      domainEntity.partMaster = PartmasterMapper.toDomain(raw.partMaster);
    }

    if (raw.order) {
      domainEntity.order = OrderMapper.toDomain(raw.order);
    }

    domainEntity.lineStatus = raw.lineStatus;

    domainEntity.lineTotal = raw.lineTotal;

    domainEntity.unitPrice = raw.unitPrice;

    domainEntity.quantity = raw.quantity;

    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Partial<Orderline>): OrderlineEntity {
    const persistenceEntity = new OrderlineEntity();
    if (domainEntity.partMaster) {
      persistenceEntity.partMaster = PartmasterMapper.toPersistence(
        domainEntity.partMaster,
      );
    }

    if (domainEntity.order) {
      persistenceEntity.order = OrderMapper.toPersistence(domainEntity.order);
    }

    if (domainEntity.lineStatus !== undefined) {
      persistenceEntity.lineStatus = domainEntity.lineStatus;
    }

    if (domainEntity.lineTotal !== undefined) {
      persistenceEntity.lineTotal = domainEntity.lineTotal;
    }

    if (domainEntity.unitPrice !== undefined) {
      persistenceEntity.unitPrice = domainEntity.unitPrice;
    }

    if (domainEntity.quantity !== undefined) {
      persistenceEntity.quantity = domainEntity.quantity;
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
