import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/domain/user';

export class AuditLog {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
    nullable: true,
  })
  user_id: string | null;

  @ApiProperty({
    type: () => User,
    nullable: true,
  })
  user?: User | null;

  @ApiProperty({
    type: String,
  })
  action: string;

  @ApiProperty({
    type: String,
  })
  module: string;

  @ApiProperty({
    type: String,
    nullable: true,
  })
  module_id: string | null;

  @ApiProperty({
    type: String,
  })
  entity: string;

  @ApiProperty({
    type: String,
  })
  entity_id: string;

  @ApiProperty({
    type: String,
  })
  description: string;

  @ApiProperty({
    type: String,
  })
  audit_id: string;

  @ApiProperty({
    type: String,
  })
  ip_address: string;

  @ApiProperty({
    type: String,
  })
  session_id: string;

  @ApiProperty({
    type: String,
    nullable: true,
  })
  impact: string | null;

  @ApiProperty({
    type: Object,
    nullable: true,
  })
  meta: Record<string, any> | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
