import { Module } from '@nestjs/common';
import { PartmasterRepository } from '../partmaster.repository';
import { PartmasterRelationalRepository } from './repositories/partmaster.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartmasterEntity } from './entities/partmaster.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PartmasterEntity])],
  providers: [
    {
      provide: PartmasterRepository,
      useClass: PartmasterRelationalRepository,
    },
  ],
  exports: [PartmasterRepository],
})
export class RelationalPartmasterPersistenceModule {}
