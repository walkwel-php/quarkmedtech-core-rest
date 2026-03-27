import { ApiProperty } from '@nestjs/swagger';

export class Client {
  @ApiProperty({
    enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
    type: () => String,
    nullable: false,
  })
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  address?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  contactPhone?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  contactEmail: string;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  companyName: string;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty({
    type: String,
  })
  title: string;

  @ApiProperty({
    type: String,
  })
  slug: string;

  @ApiProperty({
    type: String,
    example: 'HR Department',
  })
  description: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt: Date | null;
}
