import { ApiProperty } from '@nestjs/swagger';

export class AuditLogStatsDataDto {
  @ApiProperty({
    type: Number,
    example: 0,
  })
  totalTodayActivities: number;

  @ApiProperty({
    type: Number,
    example: 0,
  })
  totalCriticalChanges: number;

  @ApiProperty({
    type: Number,
    example: 0,
  })
  totalLastHourActiveUsers: number;

  @ApiProperty({
    type: Number,
    example: 0,
  })
  totalFailedAuthAttempts: number;
}

export class AuditLogStatsResponseDto {
  @ApiProperty({
    type: Boolean,
    example: true,
  })
  success: boolean;

  @ApiProperty({
    type: String,
    example: 'Stats processed successfully',
  })
  message: string;

  @ApiProperty({
    type: AuditLogStatsDataDto,
  })
  data?: AuditLogStatsDataDto;
}
