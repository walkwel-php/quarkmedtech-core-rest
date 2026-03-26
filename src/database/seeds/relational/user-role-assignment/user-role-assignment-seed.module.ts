import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayRoleEntity } from '../../../../view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';
import { UserRoleEntity } from '../../../../granular-permissions/infrastructure/persistence/relational/entities/user-role.entity';

import { UserRoleAssignmentSeedService } from './user-role-assignment-seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ViewRayRoleEntity, UserEntity, UserRoleEntity]),
  ],
  providers: [UserRoleAssignmentSeedService],
  exports: [UserRoleAssignmentSeedService],
})
export class UserRoleAssignmentSeedModule {}
