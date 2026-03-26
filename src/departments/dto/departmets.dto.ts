import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DepartmetsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
