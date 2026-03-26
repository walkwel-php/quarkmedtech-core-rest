import {
  // do not remove this comment
  Module,
} from '@nestjs/common';
import { userMfaDevicesService } from './user-mfa-devices.service';
import { userMfaDevicesController } from './user-mfa-devices.controller';
import { RelationaluserMfaDevicesPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';

@Module({
  imports: [
    // do not remove this comment
    RelationaluserMfaDevicesPersistenceModule,
  ],
  controllers: [userMfaDevicesController],
  providers: [userMfaDevicesService],
  exports: [userMfaDevicesService, RelationaluserMfaDevicesPersistenceModule],
})
export class userMfaDevicesModule {}
