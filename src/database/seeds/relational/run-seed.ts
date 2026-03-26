import { NestFactory } from '@nestjs/core';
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

  await app.close();
};

void runSeed();
