import { IsUUID, IsString } from 'class-validator';

export class CreateUserMfaDevicesDto {
  @IsUUID()
  user_id: string;

  @IsString()
  device_name: string;

  // @IsString()
  // @Optional()
  // device_mfa_secret?: string;
}
