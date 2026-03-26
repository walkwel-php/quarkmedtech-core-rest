import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateViewRayPermissionDto {
  @IsNotEmpty()
  @IsString()
  label_name: string;

  @IsOptional()
  @IsString()
  label_description: string | null;

  @IsOptional()
  @IsString()
  label_parent_id: string;

  @IsNotEmpty()
  @IsString()
  label_status: 'ACTIVE' | 'INACTIVE';

  // @ApiProperty({
  //   type: () => User,
  //   description: 'Author of the department',
  // })
  // @IsNotEmpty()
  // @ValidateNested()
  // @Type(() => User)
  // created_by: User;
}
