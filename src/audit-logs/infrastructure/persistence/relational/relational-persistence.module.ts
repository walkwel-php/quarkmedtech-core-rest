import { Module } from '@nestjs/common';
import { AuditLogRepository } from '../audit-log.repository';
import { AuditLogRelationalRepository } from './repositories/audit-log.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogEntity } from './entities/audit-log.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';
import { ViewRayModulesEntity } from '../../../../view-ray-modules/infrastructure/persistence/relational/entities/view-ray-modules.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AuditLogEntity,
      UserEntity,
      ViewRayModulesEntity,
    ]),
  ],
  providers: [
    {
      provide: AuditLogRepository,
      useClass: AuditLogRelationalRepository,
    },
  ],
  exports: [AuditLogRepository],
})
export class RelationalAuditLogPersistenceModule {}
