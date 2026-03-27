import { ApiProperty } from '@nestjs/swagger';

export class Partmaster {
  @ApiProperty({
    type: () => Partmaster,
    nullable: true,
  })
  parentPart?: Partmaster | null;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  unitOfMeasure?: string | null;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  revision: number;

  @ApiProperty({
    enum: ['ACTIVE', 'DEPRECATED', 'RETIRED'],
    type: () => String,
    nullable: false,
  })
  lifecycleStatus: 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

  @ApiProperty({
    enum: [
      'MACHINE',
      'PARENT_ASSEMBLY',
      'CHILD_ASSEMBLY',
      'SPARE_PART',
      'CONSUMABLE',
    ],
    type: () => String,
    nullable: false,
  })
  type:
    | 'MACHINE'
    | 'PARENT_ASSEMBLY'
    | 'CHILD_ASSEMBLY'
    | 'SPARE_PART'
    | 'CONSUMABLE';

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  name: string;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  partNumber: string;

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
