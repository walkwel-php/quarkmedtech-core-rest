import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { GranularPermissionsService } from './granular-permissions.service';
import { GranularPermissionsController } from './granular-permissions.controller';
import { RelationalGranularPermissionsPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { ViewRayRolesModule } from '../view-ray-roles/view-ray-roles.module';
import { UsersModule } from '../users/users.module';
import { DepartmetsModule } from '../departments/departmets.module';
import { ViewRayPermissionsModule } from '../view-ray-permissions/view-ray-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    // do not remove this comment
    RelationalGranularPermissionsPersistenceModule,
    ViewRayRolesModule, // Add ViewRayRolesModule to imports
    forwardRef(() => UsersModule),
    DepartmetsModule,
    ViewRayPermissionsModule,
    AuditLogsModule,
  ],
  controllers: [GranularPermissionsController],
  providers: [GranularPermissionsService],
  exports: [
    GranularPermissionsService,
    RelationalGranularPermissionsPersistenceModule,
  ],
})
export class GranularPermissionsModule {}
