import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MachineinstanceEntity } from '../../../../machineinstances/infrastructure/persistence/relational/entities/machineinstance.entity';
import { MachineinstanceSeedService } from './machineinstance-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([MachineinstanceEntity])],
  providers: [MachineinstanceSeedService],
  exports: [MachineinstanceSeedService],
})
export class MachineinstanceSeedModule {}
