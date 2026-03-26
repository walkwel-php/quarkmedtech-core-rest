import { ViewRayRole } from '../../../../domain/view-ray-role';
import { ViewRayRoleEntity } from '../entities/view-ray-role.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';
import { UserMapper } from 'src/users/infrastructure/persistence/relational/mappers/user.mapper';

export class ViewRayRoleMapper {
  static toDomain(raw: ViewRayRoleEntity): ViewRayRole {
    const domainEntity = new ViewRayRole();
    domainEntity.id = raw.id;

    domainEntity.name = raw.name;
    domainEntity.description = raw.description;
    domainEntity.slug = raw.slug;
    domainEntity.status = raw.status;
    if (raw.author) {
      domainEntity.author = UserMapper.toDomain(raw.author); // Map author relation
    } else if (raw.authorId) {
      domainEntity.author = UserMapper.toDomain({
        id: raw.authorId,
      } as UserEntity); // Map using authorId
    } else {
      domainEntity.author = null; // Explicitly set to null if not present
    }
    domainEntity.permissions = raw.permissions
      ? JSON.parse(raw.permissions)
      : [];

    domainEntity.userCount = (raw as any).userCount
      ? parseInt((raw as any).userCount, 10)
      : 0;
    domainEntity.users = (raw as any).users || [];
    domainEntity.permissionCount = (raw as any).permissionCount
      ? parseInt((raw as any).permissionCount, 10)
      : 0;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: ViewRayRole): ViewRayRoleEntity {
    const persistenceEntity = new ViewRayRoleEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }

    persistenceEntity.name = domainEntity.name;
    persistenceEntity.description = domainEntity.description;
    persistenceEntity.slug = domainEntity.slug;
    persistenceEntity.status = domainEntity.status;
    if (domainEntity.author) {
      const u: Partial<UserEntity> = {};
      if (domainEntity.author.id) u.id = domainEntity.author.id;
      persistenceEntity.author = u as UserEntity;
    }
    persistenceEntity.permissions = domainEntity.permissions
      ? JSON.stringify(domainEntity.permissions)
      : null;

    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
