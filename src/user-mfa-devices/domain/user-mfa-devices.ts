import { ApiProperty } from '@nestjs/swagger';

export class userMfaDevices {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  user_id?: string | null;

  @ApiProperty({
    type: String,
    example: 'Mobile Phone',
  })
  device_name: string;

  @ApiProperty({
    type: String,
    example: 'supersecret',
  })
  // @Exclude()
  device_mfa_secret: string | null;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  updated_at: Date;
}
