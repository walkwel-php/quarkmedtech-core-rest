import { NestFactory } from '@nestjs/core';
import { OrderlineSeedService } from './orderline/orderline-seed.service';

import { OrderSeedService } from './order/order-seed.service';

import { InventorytransactionSeedService } from './inventorytransaction/inventorytransaction-seed.service';

import { InventoryitemSeedService } from './inventoryitem/inventoryitem-seed.service';

import { MachineinstanceSeedService } from './machineinstance/machineinstance-seed.service';

import { WarehouseSeedService } from './warehouse/warehouse-seed.service';

import { PartmasterSeedService } from './partmaster/partmaster-seed.service';

import { ClientSeedService } from './client/client-seed.service';

import { FileSeedService } from './file/file-seed.service';
import { RoleSeedService } from './role/role-seed.service';
import { SeedModule } from './seed.module';
import { StatusSeedService } from './status/status-seed.service';
import { UserSeedService } from './user/user-seed.service';
import { PermissionSeedService } from './permission/permission-seed.service';
import { ViewRayRoleSeedService } from './view-ray-role/view-ray-role-seed.service';
import { UserRoleAssignmentSeedService } from './user-role-assignment/user-role-assignment-seed.service';
import { ViewRayModulesSeedService } from './view-ray-modules/view-ray-modules-seed.service';

const runSeed = async () => {
  const app = await NestFactory.create(SeedModule);

  // run
  await app.get(RoleSeedService).run();
  await app.get(StatusSeedService).run();
  await app.get(UserSeedService).run();

  await app.get(FileSeedService).run();
  await app.get(PermissionSeedService).run();
  await app.get(ViewRayRoleSeedService).run();
  await app.get(UserRoleAssignmentSeedService).run();
  await app.get(ViewRayModulesSeedService).run();

  await app.get(ClientSeedService).run();

  await app.get(PartmasterSeedService).run();

  await app.get(WarehouseSeedService).run();

  await app.get(MachineinstanceSeedService).run();

  await app.get(InventoryitemSeedService).run();

  await app.get(InventorytransactionSeedService).run();

  await app.get(OrderSeedService).run();

  await app.get(OrderlineSeedService).run();

  await app.close();
};

void runSeed();
