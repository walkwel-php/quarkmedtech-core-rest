import { ApiProperty } from '@nestjs/swagger';

export class Warehouse {
  @ApiProperty({
    enum: ['ACTIVE', 'INACTIVE'],
    type: () => String,
    nullable: false,
  })
  status: 'ACTIVE' | 'INACTIVE';

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  contactPhone?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  location: string;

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
