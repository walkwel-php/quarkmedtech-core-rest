import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { ViewRayPermissionsService } from './view-ray-permissions.service';
import { ViewRayPermissionsController } from './view-ray-permissions.controller';
import { RelationalViewRayPermissionPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    // do not remove this comment
    RelationalViewRayPermissionPersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [ViewRayPermissionsController],
  providers: [ViewRayPermissionsService],
  exports: [
    ViewRayPermissionsService,
    RelationalViewRayPermissionPersistenceModule,
  ],
})
export class ViewRayPermissionsModule {}
