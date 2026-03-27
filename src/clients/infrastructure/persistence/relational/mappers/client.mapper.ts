import { Client } from '../../../../domain/client';

import { ClientEntity } from '../entities/client.entity';

export class ClientMapper {
  static toDomain(raw: ClientEntity): Client {
    const domainEntity = new Client();
    domainEntity.status = raw.status;

    domainEntity.address = raw.address;

    domainEntity.contactPhone = raw.contactPhone;

    domainEntity.contactEmail = raw.contactEmail;

    domainEntity.companyName = raw.companyName;

    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Partial<Client>): ClientEntity {
    const persistenceEntity = new ClientEntity();
    if (domainEntity.status !== undefined) {
      persistenceEntity.status = domainEntity.status;
    }

    persistenceEntity.address = domainEntity.address;

    persistenceEntity.contactPhone = domainEntity.contactPhone;

    if (domainEntity.contactEmail !== undefined) {
      persistenceEntity.contactEmail = domainEntity.contactEmail;
    }

    if (domainEntity.companyName !== undefined) {
      persistenceEntity.companyName = domainEntity.companyName;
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
