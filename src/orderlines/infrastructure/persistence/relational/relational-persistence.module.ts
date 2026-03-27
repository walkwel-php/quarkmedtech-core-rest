import { Module } from '@nestjs/common';
import { OrderlineRepository } from '../orderline.repository';
import { OrderlineRelationalRepository } from './repositories/orderline.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderlineEntity } from './entities/orderline.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderlineEntity])],
  providers: [
    {
      provide: OrderlineRepository,
      useClass: OrderlineRelationalRepository,
    },
  ],
  exports: [OrderlineRepository],
})
export class RelationalOrderlinePersistenceModule {}
