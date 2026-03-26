import { Module } from '@nestjs/common';
import { GranularPermissionsRepository } from '../granular-permissions.repository';
import { GranularPermissionsRelationalRepository } from './repositories/granular-permissions.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GranularPermissionsEntity } from './entities/granular-permissions.entity';
import { RoleUserEntity } from './entities/role-users.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { UserDepartmentEntity } from './entities/user-departments.entity';
import { UserAssignedDepartmentEntity } from './entities/user-assigned-department.entity';
import { ViewRayPermissionEntity } from 'src/view-ray-permissions/infrastructure/persistence/relational/entities/view-ray-permission.entity';
import { UserPermissionEntity } from './entities/user-permission.entity';
import { RolePermissionEntity } from './entities/role-permission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      GranularPermissionsEntity,
      RoleUserEntity,
      UserDepartmentEntity,
      UserRoleEntity,
      UserAssignedDepartmentEntity,
      ViewRayPermissionEntity,
      UserPermissionEntity,
      RolePermissionEntity,
    ]),
  ],
  providers: [
    {
      provide: GranularPermissionsRepository,
      useClass: GranularPermissionsRelationalRepository,
    },
  ],
  exports: [GranularPermissionsRepository],
})
export class RelationalGranularPermissionsPersistenceModule {}
