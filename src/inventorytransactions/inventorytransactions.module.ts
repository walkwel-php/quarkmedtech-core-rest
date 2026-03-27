import { PartmastersModule } from '../partmasters/partmasters.module';
import { WarehousesModule } from '../warehouses/warehouses.module';
import { InventoryitemsModule } from '../inventoryitems/inventoryitems.module';
import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { InventorytransactionsService } from './inventorytransactions.service';
import { InventorytransactionsController } from './inventorytransactions.controller';
import { RelationalInventorytransactionPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    forwardRef(() => PartmastersModule),

    forwardRef(() => WarehousesModule),

    forwardRef(() => InventoryitemsModule),

    // do not remove this comment
    RelationalInventorytransactionPersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [InventorytransactionsController],
  providers: [InventorytransactionsService],
  exports: [
    InventorytransactionsService,
    RelationalInventorytransactionPersistenceModule,
  ],
})
export class InventorytransactionsModule {}
