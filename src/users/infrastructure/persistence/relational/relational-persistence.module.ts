import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserRepository } from '../user.repository';
import { UserEntity } from './entities/user.entity';
import { UserRoleEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-role.entity';
import { UsersRelationalRepository } from './repositories/user.repository';
import { userMfaDevicesEntity } from 'src/user-mfa-devices/infrastructure/persistence/relational/entities/user-mfa-devices.entity';
import { UserPermissionEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-permission.entity';
import { RolePermissionEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/role-permission.entity';
import { UserDepartmentEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-departments.entity';
import { UserAssignedDepartmentEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-assigned-department.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      UserRoleEntity,
      userMfaDevicesEntity,
      UserPermissionEntity,
      RolePermissionEntity,
      UserDepartmentEntity,
      UserAssignedDepartmentEntity,
    ]),
  ],
  providers: [
    {
      provide: UserRepository,
      useClass: UsersRelationalRepository,
    },
  ],
  exports: [UserRepository],
})
export class RelationalUserPersistenceModule {}
