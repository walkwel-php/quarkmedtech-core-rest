import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayPermissionEntity } from 'src/view-ray-permissions/infrastructure/persistence/relational/entities/view-ray-permission.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';

import { PermissionSeedService } from './permission-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([ViewRayPermissionEntity, UserEntity])],
  providers: [PermissionSeedService],
  exports: [PermissionSeedService],
})
export class PermissionSeedModule {}
