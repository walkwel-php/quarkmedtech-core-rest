import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartmasterEntity } from '../../../../partmasters/infrastructure/persistence/relational/entities/partmaster.entity';
import { PartmasterSeedService } from './partmaster-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([PartmasterEntity])],
  providers: [PartmasterSeedService],
  exports: [PartmasterSeedService],
})
export class PartmasterSeedModule {}
