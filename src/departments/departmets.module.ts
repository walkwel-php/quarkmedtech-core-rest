import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { DepartmetsService } from './departmets.service';
import { DepartmetsController } from './departmets.controller';
import { RelationalDepartmetsPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    // do not remove this comment
    RelationalDepartmetsPersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [DepartmetsController],
  providers: [DepartmetsService],
  exports: [DepartmetsService, RelationalDepartmetsPersistenceModule],
})
export class DepartmetsModule {}
