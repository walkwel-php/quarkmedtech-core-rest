import { Module } from '@nestjs/common';
import { InventoryitemRepository } from '../inventoryitem.repository';
import { InventoryitemRelationalRepository } from './repositories/inventoryitem.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryitemEntity } from './entities/inventoryitem.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryitemEntity])],
  providers: [
    {
      provide: InventoryitemRepository,
      useClass: InventoryitemRelationalRepository,
    },
  ],
  exports: [InventoryitemRepository],
})
export class RelationalInventoryitemPersistenceModule {}
