// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { IsUUID, IsString, IsOptional } from 'class-validator';

export class UpdateUserMfaDevicesDto {
  @IsUUID()
  user_id: string;

  @IsString()
  device_name: string;

  @IsString()
  @IsOptional()
  device_mfa_secret?: string;
}
