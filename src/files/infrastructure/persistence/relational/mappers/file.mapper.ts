import { FileType } from '../../../../domain/file';
import { FileEntity } from '../entities/file.entity';

export class FileMapper {
  static toDomain(raw: FileEntity): FileType {
    const domainEntity = new FileType();
    domainEntity.id = raw.id;
    domainEntity.path = raw.path;
    domainEntity.status = raw.status;

    if (raw.type) {
      domainEntity.type = raw.type;
    }

    // Generate URL from path
    domainEntity.url = `${process.env.APP_URL || 'http://localhost:7000'}${raw.path}`;

    if (raw.size) {
      domainEntity.size = raw.size;
    }
    if (raw.name) {
      domainEntity.name = raw.name;
    }
    if (raw.createdAt) {
      domainEntity.createdAt = raw.createdAt;
    }

    return domainEntity;
  }

  static toPersistence(domainEntity: FileType): FileEntity {
    const persistenceEntity = new FileEntity();
    persistenceEntity.id = domainEntity.id;
    persistenceEntity.path = domainEntity.path;
    return persistenceEntity;
  }
}
