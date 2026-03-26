import { Module } from '@nestjs/common';
import { DepartmetsRepository } from '../departmets.repository';
import { DepartmetsRelationalRepository } from './repositories/departmets.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepartmetsEntity } from './entities/departmets.entity';
import { UserAssignedDepartmentEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-assigned-department.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([DepartmetsEntity]),
    TypeOrmModule.forFeature([UserAssignedDepartmentEntity]),
    TypeOrmModule.forFeature([UserEntity]),
  ],
  providers: [
    {
      provide: DepartmetsRepository,
      useClass: DepartmetsRelationalRepository,
    },
  ],
  exports: [DepartmetsRepository],
})
export class RelationalDepartmetsPersistenceModule {}
