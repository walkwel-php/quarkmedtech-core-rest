import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/domain/user';
import { Exclude } from 'class-transformer';

export class LoginResponseDto {
  @ApiProperty()
  token: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty()
  tokenExpires: number;

  @ApiPropertyOptional()
  @Exclude()
  mfaSessionToken?: string; // Optional property for MFA session token

  @ApiProperty({
    type: () => User,
  })
  user: User;

  @ApiPropertyOptional()
  mfa_enabled?: boolean = false; // Default value set to false
}
