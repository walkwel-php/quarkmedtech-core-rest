import { ViewRayModules } from '../../../../domain/view-ray-modules';
import { ViewRayModulesEntity } from '../entities/view-ray-modules.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';
import { UserMapper } from 'src/users/infrastructure/persistence/relational/mappers/user.mapper';

export class ViewRayModulesMapper {
  static toDomain(raw: ViewRayModulesEntity): ViewRayModules {
    const domainEntity = new ViewRayModules();
    domainEntity.id = raw.id;
    domainEntity.name = raw.name;
    domainEntity.slug = raw.slug;
    domainEntity.isVisible = raw.isVisible;
    if (raw.createdBy) {
      domainEntity.createdBy = UserMapper.toDomain(raw.createdBy);
    }
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: ViewRayModules): ViewRayModulesEntity {
    const persistenceEntity = new ViewRayModulesEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.name = domainEntity.name;
    persistenceEntity.slug = domainEntity.slug;
    persistenceEntity.isVisible = domainEntity.isVisible;
    if (domainEntity.createdBy) {
      const u: Partial<UserEntity> = {};
      if (domainEntity.createdBy.id) u.id = domainEntity.createdBy.id;
      persistenceEntity.createdBy = u as UserEntity;
    }
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
