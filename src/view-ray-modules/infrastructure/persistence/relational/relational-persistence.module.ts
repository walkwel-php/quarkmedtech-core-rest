import { Module } from '@nestjs/common';
import { ViewRayModulesRepository } from '../view-ray-modules.repository';
import { ViewRayModulesRelationalRepository } from './repositories/view-ray-modules.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayModulesEntity } from './entities/view-ray-modules.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ViewRayModulesEntity])],
  providers: [
    {
      provide: ViewRayModulesRepository,
      useClass: ViewRayModulesRelationalRepository,
    },
  ],
  exports: [ViewRayModulesRepository],
})
export class RelationalViewRayModulesPersistenceModule {}
