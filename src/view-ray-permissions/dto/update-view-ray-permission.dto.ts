import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateViewRayPermissionDto {
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  label_name: string;

  @IsOptional()
  @IsString()
  label_description: string | null;

  @IsOptional()
  @IsString()
  label_parent_id: string | null;

  @IsNotEmpty()
  @IsString()
  @IsOptional()
  label_status: 'ACTIVE' | 'INACTIVE';
}
