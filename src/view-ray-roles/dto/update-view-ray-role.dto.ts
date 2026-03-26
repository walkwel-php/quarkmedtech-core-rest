// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { IsOptional, IsString } from 'class-validator';

export class UpdateViewRayRoleDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  slug?: string;
}
