import { GranularPermissions } from '../../../../domain/granular-permissions';
import { GranularPermissionsEntity } from '../entities/granular-permissions.entity';

export class GranularPermissionsMapper {
  static toDomain(raw: GranularPermissionsEntity): GranularPermissions {
    const domainEntity = new GranularPermissions();
    domainEntity.id = raw.id;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    return domainEntity;
  }

  static toPersistence(
    domainEntity: GranularPermissions,
  ): GranularPermissionsEntity {
    const persistenceEntity = new GranularPermissionsEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
