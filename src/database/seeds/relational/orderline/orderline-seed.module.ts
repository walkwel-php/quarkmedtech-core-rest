import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderlineEntity } from '../../../../orderlines/infrastructure/persistence/relational/entities/orderline.entity';
import { OrderlineSeedService } from './orderline-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrderlineEntity])],
  providers: [OrderlineSeedService],
  exports: [OrderlineSeedService],
})
export class OrderlineSeedModule {}
