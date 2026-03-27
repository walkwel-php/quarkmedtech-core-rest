import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryitemEntity } from '../../../../inventoryitems/infrastructure/persistence/relational/entities/inventoryitem.entity';
import { InventoryitemSeedService } from './inventoryitem-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryitemEntity])],
  providers: [InventoryitemSeedService],
  exports: [InventoryitemSeedService],
})
export class InventoryitemSeedModule {}
