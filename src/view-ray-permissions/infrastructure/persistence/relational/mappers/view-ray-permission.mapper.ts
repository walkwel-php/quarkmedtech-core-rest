import { ViewRayPermission } from '../../../../domain/view-ray-permission';
import { ViewRayPermissionEntity } from '../entities/view-ray-permission.entity';
import { UserMapper } from 'src/users/infrastructure/persistence/relational/mappers/user.mapper';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

export class ViewRayPermissionMapper {
  static toDomain(raw: ViewRayPermissionEntity): ViewRayPermission {
    const domainEntity = new ViewRayPermission();
    domainEntity.id = raw.id;
    domainEntity.label_name = raw.label_name;
    domainEntity.label_description = raw.label_description;
    domainEntity.label_parent_id = raw.label_parent_id || '';
    domainEntity.label_status = raw.label_status;
    if (raw.created_by) {
      domainEntity.created_by = UserMapper.toDomain(raw.created_by);
    }
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    return domainEntity;
  }

  static toPersistence(
    domainEntity: ViewRayPermission,
  ): ViewRayPermissionEntity {
    const persistenceEntity = new ViewRayPermissionEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.label_name = domainEntity.label_name;
    persistenceEntity.label_description = domainEntity.label_description;
    persistenceEntity.label_parent_id = domainEntity.label_parent_id;
    persistenceEntity.label_status = domainEntity.label_status;
    if (domainEntity.created_by) {
      const u: Partial<UserEntity> = {};
      if (domainEntity.created_by.id) u.id = domainEntity.created_by.id;
      persistenceEntity.created_by = u as UserEntity;
    }
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
