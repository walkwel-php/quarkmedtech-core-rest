import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GranularPermissionsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
