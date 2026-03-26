import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateViewRayModulesDto {
  @ApiProperty({
    type: String,
    example: 'Human Resources',
    description: 'Name of the module',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({
    type: Boolean,
    example: true,
    description: 'Whether the module is visible',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;
}
