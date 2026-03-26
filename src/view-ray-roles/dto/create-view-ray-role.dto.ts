import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateViewRayRoleDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description: string | null;

  @IsNotEmpty()
  @IsString()
  slug: string;

  @IsNotEmpty()
  @IsString()
  status: 'ACTIVE' | 'INACTIVE';
}
