import { Module } from '@nestjs/common';
import { InventorytransactionRepository } from '../inventorytransaction.repository';
import { InventorytransactionRelationalRepository } from './repositories/inventorytransaction.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventorytransactionEntity } from './entities/inventorytransaction.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InventorytransactionEntity])],
  providers: [
    {
      provide: InventorytransactionRepository,
      useClass: InventorytransactionRelationalRepository,
    },
  ],
  exports: [InventorytransactionRepository],
})
export class RelationalInventorytransactionPersistenceModule {}
