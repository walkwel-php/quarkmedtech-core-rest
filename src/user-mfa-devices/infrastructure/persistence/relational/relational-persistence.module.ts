import { Module } from '@nestjs/common';
import { userMfaDevicesRepository } from '../user-mfa-devices.repository';
import { userMfaDevicesRelationalRepository } from './repositories/user-mfa-devices.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { userMfaDevicesEntity } from './entities/user-mfa-devices.entity';

@Module({
  imports: [TypeOrmModule.forFeature([userMfaDevicesEntity])],
  providers: [
    {
      provide: userMfaDevicesRepository,
      useClass: userMfaDevicesRelationalRepository,
    },
  ],
  exports: [userMfaDevicesRepository],
})
export class RelationaluserMfaDevicesPersistenceModule {}
