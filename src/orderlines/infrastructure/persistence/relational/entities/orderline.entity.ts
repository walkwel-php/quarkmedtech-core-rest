import { PartmasterEntity } from '../../../../../partmasters/infrastructure/persistence/relational/entities/partmaster.entity';

import { OrderEntity } from '../../../../../orders/infrastructure/persistence/relational/entities/order.entity';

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
  name: 'orderline',
})
export class OrderlineEntity extends EntityRelationalHelper {
  @ManyToOne(() => PartmasterEntity, { eager: false, nullable: false })
  partMaster: PartmasterEntity;

  @ManyToOne(() => OrderEntity, { eager: false, nullable: false })
  order: OrderEntity;

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['PENDING', 'FULFILLED', 'CANCELLED'],
    array: false,
  })
  lineStatus: 'PENDING' | 'FULFILLED' | 'CANCELLED';

  @Column({
    nullable: false,
    type: Number,
  })
  lineTotal: number;

  @Column({
    nullable: false,
    type: Number,
  })
  unitPrice: number;

  @Column({
    nullable: false,
    type: Number,
  })
  quantity: number;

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
