import { Order } from '../../../../domain/order';
import { ClientMapper } from '../../../../../clients/infrastructure/persistence/relational/mappers/client.mapper';

import { OrderEntity } from '../entities/order.entity';

export class OrderMapper {
  static toDomain(raw: OrderEntity): Order {
    const domainEntity = new Order();
    if (raw.client) {
      domainEntity.client = ClientMapper.toDomain(raw.client);
    }

    domainEntity.specialInstructions = raw.specialInstructions;

    domainEntity.shippingAddress = raw.shippingAddress;

    domainEntity.desiredDeliveryDate = raw.desiredDeliveryDate;

    domainEntity.currency = raw.currency;

    domainEntity.totalAmount = raw.totalAmount;

    domainEntity.status = raw.status;

    domainEntity.sourceChannel = raw.sourceChannel;

    domainEntity.orderType = raw.orderType;

    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Partial<Order>): OrderEntity {
    const persistenceEntity = new OrderEntity();
    if (domainEntity.client) {
      persistenceEntity.client = ClientMapper.toPersistence(
        domainEntity.client,
      );
    }

    persistenceEntity.specialInstructions = domainEntity.specialInstructions;

    persistenceEntity.shippingAddress = domainEntity.shippingAddress;

    persistenceEntity.desiredDeliveryDate = domainEntity.desiredDeliveryDate;

    if (domainEntity.currency !== undefined) {
      persistenceEntity.currency = domainEntity.currency;
    }

    if (domainEntity.totalAmount !== undefined) {
      persistenceEntity.totalAmount = domainEntity.totalAmount;
    }

    if (domainEntity.status !== undefined) {
      persistenceEntity.status = domainEntity.status;
    }

    if (domainEntity.sourceChannel !== undefined) {
      persistenceEntity.sourceChannel = domainEntity.sourceChannel;
    }

    if (domainEntity.orderType !== undefined) {
      persistenceEntity.orderType = domainEntity.orderType;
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
