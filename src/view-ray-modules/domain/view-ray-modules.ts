import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/domain/user';

export class ViewRayModules {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'Module Name',
  })
  name: string;

  @ApiProperty({
    type: String,
    example: 'module-name',
  })
  slug: string;

  @ApiProperty({
    type: Boolean,
    example: true,
  })
  isVisible: boolean;

  @ApiProperty({ type: () => User })
  createdBy?: Partial<User> | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt?: Date | null;
}
