import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ViewRayPermissionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
