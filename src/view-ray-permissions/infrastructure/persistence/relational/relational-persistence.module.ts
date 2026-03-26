import { Module } from '@nestjs/common';
import { ViewRayPermissionRepository } from '../view-ray-permission.repository';
import { ViewRayPermissionRelationalRepository } from './repositories/view-ray-permission.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ViewRayPermissionEntity } from './entities/view-ray-permission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ViewRayPermissionEntity])],
  providers: [
    {
      provide: ViewRayPermissionRepository,
      useClass: ViewRayPermissionRelationalRepository,
    },
  ],
  exports: [ViewRayPermissionRepository],
})
export class RelationalViewRayPermissionPersistenceModule {}
