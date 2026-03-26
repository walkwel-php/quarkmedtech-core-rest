import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayRoleEntity } from '../../../../view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';

import { ViewRayRoleSeedService } from './view-ray-role-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([ViewRayRoleEntity, UserEntity])],
  providers: [ViewRayRoleSeedService],
  exports: [ViewRayRoleSeedService],
})
export class ViewRayRoleSeedModule {}
