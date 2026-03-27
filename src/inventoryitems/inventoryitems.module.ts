import { WarehousesModule } from '../warehouses/warehouses.module';
import { PartmastersModule } from '../partmasters/partmasters.module';
import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { InventoryitemsService } from './inventoryitems.service';
import { InventoryitemsController } from './inventoryitems.controller';
import { RelationalInventoryitemPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    forwardRef(() => WarehousesModule),

    forwardRef(() => PartmastersModule),

    // do not remove this comment
    RelationalInventoryitemPersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [InventoryitemsController],
  providers: [InventoryitemsService],
  exports: [InventoryitemsService, RelationalInventoryitemPersistenceModule],
})
export class InventoryitemsModule {}
