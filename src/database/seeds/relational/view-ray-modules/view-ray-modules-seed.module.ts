import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayModulesEntity } from '../../../../view-ray-modules/infrastructure/persistence/relational/entities/view-ray-modules.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';
import { ViewRayModulesSeedService } from './view-ray-modules-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([ViewRayModulesEntity, UserEntity])],
  providers: [ViewRayModulesSeedService],
  exports: [ViewRayModulesSeedService],
})
export class ViewRayModulesSeedModule {}
