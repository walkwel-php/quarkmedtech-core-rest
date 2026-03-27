import { Partmaster } from '../../partmasters/domain/partmaster';
import { Order } from '../../orders/domain/order';
import { ApiProperty } from '@nestjs/swagger';

export class Orderline {
  @ApiProperty({
    type: () => Partmaster,
    nullable: false,
  })
  partMaster: Partmaster;

  @ApiProperty({
    type: () => Order,
    nullable: false,
  })
  order: Order;

  @ApiProperty({
    enum: ['PENDING', 'FULFILLED', 'CANCELLED'],
    type: () => String,
    nullable: false,
  })
  lineStatus: 'PENDING' | 'FULFILLED' | 'CANCELLED';

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  lineTotal: number;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  unitPrice: number;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  quantity: number;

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
