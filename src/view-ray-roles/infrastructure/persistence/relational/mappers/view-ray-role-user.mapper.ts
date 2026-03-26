// import { ViewRayRole } from '../../../../domain/view-ray-role';
// import { ViewRayRoleUser } from '../../../../domain/view-ray-role-user';
// import { ViewRayRoleUserEntity } from '../entities/view-ray-role-user.entity';
// import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';
// import { UserMapper } from 'src/users/infrastructure/persistence/relational/mappers/user.mapper';

// export class ViewRayRoleUserMapper {
//   static toDomain(raw: ViewRayRoleUserEntity): ViewRayRoleUser {
//     const domainEntity = new ViewRayRoleUser();
//     domainEntity.id = raw.id;
//     domainEntity.user_id = raw.user_id;
//     domainEntity.role_id = raw.role_id;
//     return domainEntity;
//   }

//   static toPersistence(domainEntity: ViewRayRoleUser): ViewRayRoleUserEntity {
//     const persistenceEntity = new ViewRayRoleUserEntity();
//     if (domainEntity.id) {
//       persistenceEntity.id = domainEntity.id;
//     }
//     persistenceEntity.user_id = domainEntity.user_id;
//     persistenceEntity.role_id = domainEntity.role_id;
//     return persistenceEntity;
//   }
// }
