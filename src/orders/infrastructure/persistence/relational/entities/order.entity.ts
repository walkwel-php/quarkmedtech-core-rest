import { ClientEntity } from '../../../../../clients/infrastructure/persistence/relational/entities/client.entity';

import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';

@Entity({
  name: 'order',
})
export class OrderEntity extends EntityRelationalHelper {
  @ManyToOne(() => ClientEntity, { eager: false, nullable: false })
  client: ClientEntity;

  @Column({
    nullable: true,
    type: String,
  })
  specialInstructions?: string | null;

  @Column({
    nullable: true,
    type: String,
  })
  shippingAddress?: string | null;

  @Column({
    nullable: true,
    type: Date,
  })
  desiredDeliveryDate?: Date | null;

  @Column({
    nullable: false,
    type: String,
  })
  currency: string;

  @Column({
    nullable: false,
    type: Number,
  })
  totalAmount: number;

  @Column({
    nullable: false,
    type: 'enum',
    enum: [
      'DRAFT',
      'PENDING_APPROVAL',
      'APPROVED',
      'FULFILLING',
      'SHIPPED',
      'COMPLETED',
      'CANCELLED',
    ],
    array: false,
  })
  status:
    | 'DRAFT'
    | 'PENDING_APPROVAL'
    | 'APPROVED'
    | 'FULFILLING'
    | 'SHIPPED'
    | 'COMPLETED'
    | 'CANCELLED';

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['EXECUTIVE', 'CLIENT_PORTAL'],
    array: false,
  })
  sourceChannel: 'EXECUTIVE' | 'CLIENT_PORTAL';

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['MACHINE_SALE', 'SPARE_PART', 'MAINTENANCE'],
    array: false,
  })
  orderType: 'MACHINE_SALE' | 'SPARE_PART' | 'MAINTENANCE';

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}
