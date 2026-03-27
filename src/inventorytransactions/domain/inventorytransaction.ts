import { Partmaster } from '../../partmasters/domain/partmaster';
import { Warehouse } from '../../warehouses/domain/warehouse';
import { Inventoryitem } from '../../inventoryitems/domain/inventoryitem';
import { ApiProperty } from '@nestjs/swagger';

export class Inventorytransaction {
  @ApiProperty({
    type: () => Partmaster,
    nullable: true,
  })
  partMaster?: Partmaster | null;

  @ApiProperty({
    type: () => Warehouse,
    nullable: true,
  })
  warehouse?: Warehouse | null;

  @ApiProperty({
    type: () => Inventoryitem,
    nullable: false,
  })
  inventoryItem: Inventoryitem;

  @ApiProperty({
    type: () => Date,
    nullable: false,
  })
  executedAt: Date;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  reason?: string | null;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  quantityDelta: number;

  @ApiProperty({
    enum: ['RECEIPT', 'ISSUE', 'RETURN', 'ADJUSTMENT', 'RESERVATION'],
    type: () => String,
    nullable: false,
  })
  transactionType:
    | 'RECEIPT'
    | 'ISSUE'
    | 'RETURN'
    | 'ADJUSTMENT'
    | 'RESERVATION';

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
