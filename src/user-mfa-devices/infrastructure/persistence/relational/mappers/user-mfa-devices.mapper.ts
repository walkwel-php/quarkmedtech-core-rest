import { userMfaDevices } from '../../../../domain/user-mfa-devices';
import { userMfaDevicesEntity } from '../entities/user-mfa-devices.entity';

export class userMfaDevicesMapper {
  static toDomain(raw: userMfaDevicesEntity): userMfaDevices {
    const domainEntity = new userMfaDevices();
    domainEntity.id = raw.id;
    domainEntity.user_id = raw.user_id || null; // Ensure user_id is either a string or null
    domainEntity.device_name = raw.device_name;
    domainEntity.device_mfa_secret = raw.device_mfa_secret;
    domainEntity.created_at = raw.created_at;
    domainEntity.updated_at = raw.updated_at;

    return domainEntity;
  }

  static toPersistence(domainEntity: userMfaDevices): userMfaDevicesEntity {
    const persistenceEntity = new userMfaDevicesEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.user_id = domainEntity.user_id || ''; // Ensure user_id is a string, defaulting to an empty string if undefined
    persistenceEntity.device_name = domainEntity.device_name;
    persistenceEntity.device_mfa_secret =
      domainEntity.device_mfa_secret || null; // Ensure device_mfa_secret is either a string or null
    persistenceEntity.created_at = domainEntity.created_at;
    persistenceEntity.updated_at = domainEntity.updated_at;

    return persistenceEntity;
  }
}
