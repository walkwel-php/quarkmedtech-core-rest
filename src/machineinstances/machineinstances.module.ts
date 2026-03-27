import { ClientsModule } from '../clients/clients.module';
import { PartmastersModule } from '../partmasters/partmasters.module';
import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { MachineinstancesService } from './machineinstances.service';
import { MachineinstancesController } from './machineinstances.controller';
import { RelationalMachineinstancePersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    forwardRef(() => ClientsModule),

    forwardRef(() => PartmastersModule),

    // do not remove this comment
    RelationalMachineinstancePersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [MachineinstancesController],
  providers: [MachineinstancesService],
  exports: [
    MachineinstancesService,
    RelationalMachineinstancePersistenceModule,
  ],
})
export class MachineinstancesModule {}
