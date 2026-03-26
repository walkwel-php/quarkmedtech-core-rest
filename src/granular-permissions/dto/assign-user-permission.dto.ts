import { IsNotEmpty, IsString } from 'class-validator';

export class AssignUserPermissionsDto {
  @IsNotEmpty()
  @IsString()
  user_id: string;

  @IsNotEmpty()
  @IsString()
  permission_label_id: string;
}
