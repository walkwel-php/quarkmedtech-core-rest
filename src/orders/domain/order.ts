import { Client } from '../../clients/domain/client';
import { ApiProperty } from '@nestjs/swagger';

export class Order {
  @ApiProperty({
    type: () => Client,
    nullable: false,
  })
  client: Client;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  specialInstructions?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  shippingAddress?: string | null;

  @ApiProperty({
    type: () => Date,
    nullable: true,
  })
  desiredDeliveryDate?: Date | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  currency: string;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  totalAmount: number;

  @ApiProperty({
    enum: [
      'DRAFT',
      'PENDING_APPROVAL',
      'APPROVED',
      'FULFILLING',
      'SHIPPED',
      'COMPLETED',
      'CANCELLED',
    ],
    type: () => String,
    nullable: false,
  })
  status:
    | 'DRAFT'
    | 'PENDING_APPROVAL'
    | 'APPROVED'
    | 'FULFILLING'
    | 'SHIPPED'
    | 'COMPLETED'
    | 'CANCELLED';

  @ApiProperty({
    enum: ['EXECUTIVE', 'CLIENT_PORTAL'],
    type: () => String,
    nullable: false,
  })
  sourceChannel: 'EXECUTIVE' | 'CLIENT_PORTAL';

  @ApiProperty({
    enum: ['MACHINE_SALE', 'SPARE_PART', 'MAINTENANCE'],
    type: () => String,
    nullable: false,
  })
  orderType: 'MACHINE_SALE' | 'SPARE_PART' | 'MAINTENANCE';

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
