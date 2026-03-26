import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/domain/user';
import { ManyToOne, JoinColumn, Any } from 'typeorm';

export class ViewRayRole {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'Admin',
  })
  name: string;

  @ApiProperty({ required: false, nullable: true })
  description: string | null;

  @ApiProperty({
    type: String,
    example: 'admin',
  })
  slug: string;

  @ApiProperty({
    type: String,
    example: 'ACTIVE',
  })
  status: 'ACTIVE' | 'INACTIVE';

  @ApiProperty({ type: () => User })
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'authorId' })
  author?: Partial<User> | null;

  @ApiProperty({
    type: Any,
  })
  permissions?: any | null;

  @ApiProperty({
    type: Date,
  })
  createdAt: Date;

  @ApiProperty({
    type: Date,
  })
  updatedAt: Date;

  @ApiProperty()
  deletedAt: Date | null;

  @ApiProperty()
  userCount?: number; // This will hold the count of users assigned to the role

  @ApiProperty({ type: () => [User] })
  users?: Partial<User>[]; // Array of users assigned to this role

  @ApiProperty()
  permissionCount?: number; // This will hold the count of permissions assigned to the role
}
