import { Module } from '@nestjs/common';
import { MachineinstanceRepository } from '../machineinstance.repository';
import { MachineinstanceRelationalRepository } from './repositories/machineinstance.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MachineinstanceEntity } from './entities/machineinstance.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MachineinstanceEntity])],
  providers: [
    {
      provide: MachineinstanceRepository,
      useClass: MachineinstanceRelationalRepository,
    },
  ],
  exports: [MachineinstanceRepository],
})
export class RelationalMachineinstancePersistenceModule {}
