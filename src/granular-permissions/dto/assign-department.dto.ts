import { IsNotEmpty, IsString } from 'class-validator';

export class AssignDepartmentDto {
  @IsNotEmpty()
  @IsString()
  user_id: string;

  @IsNotEmpty()
  @IsString()
  department_id: string;
}
