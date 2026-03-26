import { Module } from '@nestjs/common';
import { ViewRayRoleRepository } from '../view-ray-role.repository';
import { ViewRayRoleRelationalRepository } from './repositories/view-ray-role.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayRoleEntity } from './entities/view-ray-role.entity';
import { RolePermissionEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/role-permission.entity';
import { RoleUserEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/role-users.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ViewRayRoleEntity,
      RolePermissionEntity,
      RoleUserEntity,
      UserEntity,
    ]),
  ],
  providers: [
    {
      provide: ViewRayRoleRepository,
      useClass: ViewRayRoleRelationalRepository,
    },
  ],
  exports: [ViewRayRoleRepository],
})
export class RelationalViewRayRolePersistenceModule {}
