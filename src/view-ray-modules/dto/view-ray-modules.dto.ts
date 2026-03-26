import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ViewRayModulesDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
