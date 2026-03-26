import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/domain/user';

export class ViewRayPermission {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'Manage Users',
  })
  label_name: string;

  @ApiProperty({
    type: String,
    example: 'HR Department',
  })
  label_description: string | null;

  @ApiProperty({
    type: String,
    example: 'parent-label-id',
  })
  label_parent_id: string;

  @ApiProperty({
    type: String,
    example: 'ACTIVE',
  })
  label_status: 'ACTIVE' | 'INACTIVE';

  @ApiProperty({ type: () => User })
  created_by?: Partial<User> | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
