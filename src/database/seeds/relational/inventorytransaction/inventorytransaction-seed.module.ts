import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventorytransactionEntity } from '../../../../inventorytransactions/infrastructure/persistence/relational/entities/inventorytransaction.entity';
import { InventorytransactionSeedService } from './inventorytransaction-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([InventorytransactionEntity])],
  providers: [InventorytransactionSeedService],
  exports: [InventorytransactionSeedService],
})
export class InventorytransactionSeedModule {}
