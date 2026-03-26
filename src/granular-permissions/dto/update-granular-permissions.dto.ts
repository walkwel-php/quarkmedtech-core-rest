// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { CreateGranularPermissionsDto } from './create-granular-permissions.dto';

export class UpdateGranularPermissionsDto extends PartialType(
  CreateGranularPermissionsDto,
) {}
