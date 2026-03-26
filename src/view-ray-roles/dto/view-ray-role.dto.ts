import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ViewRayRoleDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
