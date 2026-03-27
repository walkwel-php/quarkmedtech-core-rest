import { Machineinstance } from '../../../../domain/machineinstance';
import { ClientMapper } from '../../../../../clients/infrastructure/persistence/relational/mappers/client.mapper';

import { PartmasterMapper } from '../../../../../partmasters/infrastructure/persistence/relational/mappers/partmaster.mapper';

import { MachineinstanceEntity } from '../entities/machineinstance.entity';

export class MachineinstanceMapper {
  static toDomain(raw: MachineinstanceEntity): Machineinstance {
    const domainEntity = new Machineinstance();
    if (raw.client) {
      domainEntity.client = ClientMapper.toDomain(raw.client);
    }

    if (raw.partMaster) {
      domainEntity.partMaster = PartmasterMapper.toDomain(raw.partMaster);
    }

    domainEntity.status = raw.status;

    domainEntity.installedAt = raw.installedAt;

    domainEntity.serialNumber = raw.serialNumber;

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
    domainEntity: Partial<Machineinstance>,
  ): MachineinstanceEntity {
    const persistenceEntity = new MachineinstanceEntity();
    if (domainEntity.client) {
      persistenceEntity.client = ClientMapper.toPersistence(
        domainEntity.client,
      );
    }

    if (domainEntity.partMaster) {
      persistenceEntity.partMaster = PartmasterMapper.toPersistence(
        domainEntity.partMaster,
      );
    }

    if (domainEntity.status !== undefined) {
      persistenceEntity.status = domainEntity.status;
    }

    persistenceEntity.installedAt = domainEntity.installedAt;

    if (domainEntity.serialNumber !== undefined) {
      persistenceEntity.serialNumber = domainEntity.serialNumber;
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
