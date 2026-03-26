import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { ViewRayRolesService } from './view-ray-roles.service';
import { ViewRayRolesController } from './view-ray-roles.controller';
import { RelationalViewRayRolePersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    // do not remove this comment
    RelationalViewRayRolePersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [ViewRayRolesController],
  providers: [ViewRayRolesService],
  exports: [ViewRayRolesService, RelationalViewRayRolePersistenceModule],
})
export class ViewRayRolesModule {}
