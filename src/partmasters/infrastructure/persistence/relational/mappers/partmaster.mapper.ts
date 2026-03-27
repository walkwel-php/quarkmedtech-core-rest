import { Partmaster } from '../../../../domain/partmaster';

import { PartmasterEntity } from '../entities/partmaster.entity';

export class PartmasterMapper {
  static toDomain(raw: PartmasterEntity): Partmaster {
    const domainEntity = new Partmaster();
    if (raw.parentPart) {
      domainEntity.parentPart = PartmasterMapper.toDomain(raw.parentPart);
    } else if (raw.parentPart === null) {
      domainEntity.parentPart = null;
    }

    domainEntity.unitOfMeasure = raw.unitOfMeasure;

    domainEntity.revision = raw.revision;

    domainEntity.lifecycleStatus = raw.lifecycleStatus;

    domainEntity.type = raw.type;

    domainEntity.description = raw.description;

    domainEntity.name = raw.name;

    domainEntity.partNumber = raw.partNumber;

    domainEntity.id = raw.id;
    domainEntity.title = raw.title;
    domainEntity.slug = raw.slug;
    domainEntity.description = raw.description;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Partial<Partmaster>): PartmasterEntity {
    const persistenceEntity = new PartmasterEntity();
    if (domainEntity.parentPart) {
      persistenceEntity.parentPart = PartmasterMapper.toPersistence(
        domainEntity.parentPart,
      );
    } else if (domainEntity.parentPart === null) {
      persistenceEntity.parentPart = null;
    }

    persistenceEntity.unitOfMeasure = domainEntity.unitOfMeasure;

    if (domainEntity.revision !== undefined) {
      persistenceEntity.revision = domainEntity.revision;
    }

    if (domainEntity.lifecycleStatus !== undefined) {
      persistenceEntity.lifecycleStatus = domainEntity.lifecycleStatus;
    }

    if (domainEntity.type !== undefined) {
      persistenceEntity.type = domainEntity.type;
    }

    if (domainEntity.name !== undefined) {
      persistenceEntity.name = domainEntity.name;
    }

    if (domainEntity.partNumber !== undefined) {
      persistenceEntity.partNumber = domainEntity.partNumber;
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
