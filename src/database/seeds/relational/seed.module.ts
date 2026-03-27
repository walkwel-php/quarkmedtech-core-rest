import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DataSource, DataSourceOptions } from 'typeorm';
import appConfig from '../../../config/app.config';
import databaseConfig from '../../config/database.config';
import { TypeOrmConfigService } from '../../typeorm-config.service';

import { FileSeedModule } from './file/file-seed.module';
import { RoleSeedModule } from './role/role-seed.module';
import { StatusSeedModule } from './status/status-seed.module';
import { UserSeedModule } from './user/user-seed.module';
import { PermissionSeedModule } from './permission/permission-seed.module';
import { ViewRayRoleSeedModule } from './view-ray-role/view-ray-role-seed.module';
import { UserRoleAssignmentSeedModule } from './user-role-assignment/user-role-assignment-seed.module';
import { ViewRayModulesSeedModule } from './view-ray-modules/view-ray-modules-seed.module';

import { ClientSeedModule } from './client/client-seed.module';

import { PartmasterSeedModule } from './partmaster/partmaster-seed.module';

import { WarehouseSeedModule } from './warehouse/warehouse-seed.module';

import { MachineinstanceSeedModule } from './machineinstance/machineinstance-seed.module';

import { InventoryitemSeedModule } from './inventoryitem/inventoryitem-seed.module';

import { InventorytransactionSeedModule } from './inventorytransaction/inventorytransaction-seed.module';

import { OrderSeedModule } from './order/order-seed.module';

import { OrderlineSeedModule } from './orderline/orderline-seed.module';

@Module({
  imports: [
    OrderlineSeedModule,

    OrderSeedModule,

    InventorytransactionSeedModule,

    InventoryitemSeedModule,

    MachineinstanceSeedModule,

    WarehouseSeedModule,

    PartmasterSeedModule,

    ClientSeedModule,

    FileSeedModule,
    RoleSeedModule,
    StatusSeedModule,
    UserSeedModule,
    PermissionSeedModule,
    ViewRayRoleSeedModule,
    UserRoleAssignmentSeedModule,
    ViewRayModulesSeedModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig],
      envFilePath: ['.env'],
    }),
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
      dataSourceFactory: async (options: DataSourceOptions) => {
        return new DataSource(options).initialize();
      },
    }),
  ],
})
export class SeedModule {}
