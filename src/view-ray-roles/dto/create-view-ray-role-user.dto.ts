import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateViewRayRoleUserDto {
  @IsNotEmpty()
  @IsString()
  role_id: string;

  @IsOptional()
  @IsString()
  user_id: string;
}
