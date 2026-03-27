import { Client } from '../../clients/domain/client';
import { Partmaster } from '../../partmasters/domain/partmaster';
import { ApiProperty } from '@nestjs/swagger';

export class Machineinstance {
  @ApiProperty({
    type: () => Client,
    nullable: false,
  })
  client: Client;

  @ApiProperty({
    type: () => Partmaster,
    nullable: false,
  })
  partMaster: Partmaster;

  @ApiProperty({
    enum: ['ACTIVE', 'INACTIVE', 'DECOMMISSIONED'],
    type: () => String,
    nullable: false,
  })
  status: 'ACTIVE' | 'INACTIVE' | 'DECOMMISSIONED';

  @ApiProperty({
    type: () => Date,
    nullable: true,
  })
  installedAt?: Date | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  serialNumber: string;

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
