import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/domain/user';

export class Departmets {
  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'HR',
  })
  name: string;

  @ApiProperty({
    type: String,
    example: 'HR Department',
  })
  description: string | null;

  @ApiProperty({
    type: String,
    example: 'hr',
  })
  dept_id: string;

  @ApiProperty({
    type: String,
    example: 'module1',
  })
  module_id: string;

  @ApiProperty({ type: () => User })
  manager?: Partial<User> | null;

  @ApiProperty({
    type: String,
    example: 'ACTIVE',
  })
  status: 'ACTIVE' | 'INACTIVE';

  @ApiProperty({ type: () => User })
  author?: Partial<User> | null;

  @ApiProperty()
  userCount?: number; // This will hold the count of users assigned to the department

  @ApiProperty({ type: () => [User] })
  users?: Partial<User>[]; // Array of users assigned to this department

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt: Date | null;
}
