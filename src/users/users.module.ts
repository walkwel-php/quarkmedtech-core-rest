import { forwardRef, Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module';
import { RelationalUserPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersMfaService } from './users-mfa.service';
import { GranularPermissionsModule } from '../granular-permissions/granular-permissions.module';

const infrastructurePersistenceModule = RelationalUserPersistenceModule;

@Module({
  imports: [
    forwardRef(() => infrastructurePersistenceModule),
    forwardRef(() => FilesModule),
    forwardRef(() => GranularPermissionsModule),
  ],
  controllers: [UsersController],
  providers: [UsersService, UsersMfaService],
  exports: [UsersService, UsersMfaService, infrastructurePersistenceModule],
})
export class UsersModule {}
