// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateViewRayModulesDto {
  @ApiPropertyOptional({
    type: String,
    example: 'Human Resources',
    description: 'Name of the module',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: Boolean,
    example: true,
    description: 'Whether the module is visible',
  })
  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;
}
