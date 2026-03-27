import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WarehouseEntity } from '../../../../warehouses/infrastructure/persistence/relational/entities/warehouse.entity';
import { WarehouseSeedService } from './warehouse-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([WarehouseEntity])],
  providers: [WarehouseSeedService],
  exports: [WarehouseSeedService],
})
export class WarehouseSeedModule {}
