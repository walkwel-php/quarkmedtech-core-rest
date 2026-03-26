import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDepartmetsDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description: string | null;

  @IsString()
  @IsOptional()
  dept_id: string;

  @IsNotEmpty()
  @IsString()
  module_id: string;

  @IsNotEmpty()
  @IsString()
  status: 'ACTIVE' | 'INACTIVE';

  @IsNotEmpty()
  @IsString()
  manager: string;

  // @ApiProperty({
  //   type: () => User,
  //   description: 'Author of the department',
  // })
  // @IsNotEmpty()
  // @ValidateNested()
  // @Type(() => User)
  // author: User;
}
