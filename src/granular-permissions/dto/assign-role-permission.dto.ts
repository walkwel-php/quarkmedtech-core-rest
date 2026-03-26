import { IsNotEmpty, IsString } from 'class-validator';

export class AssignRolePermissionsDto {
  @IsNotEmpty()
  @IsString()
  role_id: string;

  @IsNotEmpty()
  @IsString()
  permission_label_id: string;
}
