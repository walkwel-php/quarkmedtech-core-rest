import { Departmets } from '../../../../domain/departmets';
import { DepartmetsEntity } from '../entities/departmets.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';
import { UserMapper } from 'src/users/infrastructure/persistence/relational/mappers/user.mapper';

export class DepartmetsMapper {
  static toDomain(raw: DepartmetsEntity): Departmets {
    const domainEntity = new Departmets();
    domainEntity.id = raw.id;
    domainEntity.name = raw.name;
    domainEntity.description = raw.description;
    domainEntity.dept_id = raw.dept_id;
    domainEntity.module_id = raw.module_id ?? '';
    // Manager will be populated by the repository layer
    domainEntity.manager = (raw as any).managerObject || null;
    domainEntity.status = raw.status;
    if (raw.author) {
      domainEntity.author = UserMapper.toDomain(raw.author);
    }
    domainEntity.userCount = (raw as any).userCount
      ? parseInt((raw as any).userCount, 10)
      : 0;
    domainEntity.users = (raw as any).users || [];
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;

    return domainEntity;
  }

  static toPersistence(domain: Departmets): DepartmetsEntity {
    const entity = new DepartmetsEntity();
    entity.id = domain.id;
    entity.name = domain.name;
    entity.description = domain.description;
    entity.dept_id = domain.dept_id;
    entity.module_id = domain.module_id || ''; // Ensure module_id is always a string
    // Convert manager User object to ID string
    if (domain.manager && domain.manager.id) {
      entity.manager = domain.manager.id;
    } else {
      entity.manager = null;
    }
    entity.status = domain.status;
    if (domain.author) {
      const u: Partial<UserEntity> = {};
      if (domain.author.id) u.id = domain.author.id;
      entity.author = u as UserEntity;
    }
    entity.createdAt = domain.createdAt;
    entity.updatedAt = domain.updatedAt;
    return entity;
  }
}
