import { AuditLog } from '../../../../domain/audit-log';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { UserMapper } from '../../../../../users/infrastructure/persistence/relational/mappers/user.mapper';

export class AuditLogMapper {
  static toDomain(raw: AuditLogEntity): AuditLog {
    const domainEntity = new AuditLog();
    domainEntity.id = raw.id;
    domainEntity.user_id = raw.user_id;
    if (raw.user) {
      domainEntity.user = UserMapper.toDomain(raw.user);
    }
    domainEntity.action = raw.action;
    domainEntity.module = raw.module;
    domainEntity.module_id = raw.module_id;
    domainEntity.entity = raw.entity;
    domainEntity.entity_id = raw.entity_id;
    domainEntity.description = raw.description;
    domainEntity.audit_id = raw.audit_id;
    domainEntity.ip_address = raw.ip_address;
    domainEntity.session_id = raw.session_id;
    domainEntity.impact = raw.impact;
    domainEntity.meta = raw.meta;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: AuditLog): AuditLogEntity {
    const persistenceEntity = new AuditLogEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.user_id = domainEntity.user_id;
    persistenceEntity.action = domainEntity.action;
    persistenceEntity.module = domainEntity.module;
    persistenceEntity.module_id = domainEntity.module_id;
    persistenceEntity.entity = domainEntity.entity;
    persistenceEntity.entity_id = domainEntity.entity_id;
    persistenceEntity.description = domainEntity.description;
    persistenceEntity.audit_id = domainEntity.audit_id;
    persistenceEntity.ip_address = domainEntity.ip_address;
    persistenceEntity.session_id = domainEntity.session_id;
    persistenceEntity.impact = domainEntity.impact;
    persistenceEntity.meta = domainEntity.meta;
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
