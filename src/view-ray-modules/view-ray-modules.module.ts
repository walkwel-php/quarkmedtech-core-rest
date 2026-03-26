import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { ViewRayModulesService } from './view-ray-modules.service';
import { ViewRayModulesController } from './view-ray-modules.controller';
import { RelationalViewRayModulesPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    // do not remove this comment
    RelationalViewRayModulesPersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [ViewRayModulesController],
  providers: [ViewRayModulesService],
  exports: [ViewRayModulesService, RelationalViewRayModulesPersistenceModule],
})
export class ViewRayModulesModule {}
