import { PartmastersModule } from '../partmasters/partmasters.module';
import { OrdersModule } from '../orders/orders.module';
import {
  // do not remove this comment
  Module,
  forwardRef,
} from '@nestjs/common';
import { OrderlinesService } from './orderlines.service';
import { OrderlinesController } from './orderlines.controller';
import { RelationalOrderlinePersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    forwardRef(() => PartmastersModule),

    forwardRef(() => OrdersModule),

    // do not remove this comment
    RelationalOrderlinePersistenceModule,
    forwardRef(() => GranularPermissionsModule),
    AuditLogsModule,
  ],
  controllers: [OrderlinesController],
  providers: [OrderlinesService],
  exports: [OrderlinesService, RelationalOrderlinePersistenceModule],
})
export class OrderlinesModule {}
