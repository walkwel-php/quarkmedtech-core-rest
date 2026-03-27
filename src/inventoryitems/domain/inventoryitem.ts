import { Warehouse } from '../../warehouses/domain/warehouse';
import { Partmaster } from '../../partmasters/domain/partmaster';
import { ApiProperty } from '@nestjs/swagger';

export class Inventoryitem {
  @ApiProperty({
    type: () => Warehouse,
    nullable: false,
  })
  warehouse: Warehouse;

  @ApiProperty({
    type: () => Partmaster,
    nullable: false,
  })
  partMaster: Partmaster;

  @ApiProperty({
    type: () => Date,
    nullable: true,
  })
  receivedAt?: Date | null;

  @ApiProperty({
    enum: ['AVAILABLE', 'RESERVED', 'DEPLETED', 'DAMAGED'],
    type: () => String,
    nullable: false,
  })
  status: 'AVAILABLE' | 'RESERVED' | 'DEPLETED' | 'DAMAGED';

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  warehouseLocation?: string | null;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  quantityReserved: number;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  quantityOnHand: number;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  lotNumber?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  batchNumber: string;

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
