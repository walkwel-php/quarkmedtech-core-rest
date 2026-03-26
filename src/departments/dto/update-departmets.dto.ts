import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateDepartmetsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  dept_id?: string;

  @IsOptional()
  @IsString()
  module_id?: string;

  @IsNotEmpty()
  @IsString()
  status: 'ACTIVE' | 'INACTIVE';

  @IsOptional()
  @IsString()
  manager?: string;
}
