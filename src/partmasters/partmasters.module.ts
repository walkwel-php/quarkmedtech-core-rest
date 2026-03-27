import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { PartmastersService } from './partmasters.service';
import { PartmastersController } from './partmasters.controller';
import { RelationalPartmasterPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    forwardRef(() => PartmastersModule),

    // do not remove this comment
    RelationalPartmasterPersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [PartmastersController],
  providers: [PartmastersService],
  exports: [PartmastersService, RelationalPartmasterPersistenceModule],
})
export class PartmastersModule {}
