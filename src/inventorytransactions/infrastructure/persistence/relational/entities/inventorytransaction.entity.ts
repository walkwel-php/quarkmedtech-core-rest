import { PartmasterEntity } from '../../../../../partmasters/infrastructure/persistence/relational/entities/partmaster.entity';

import { WarehouseEntity } from '../../../../../warehouses/infrastructure/persistence/relational/entities/warehouse.entity';

import { InventoryitemEntity } from '../../../../../inventoryitems/infrastructure/persistence/relational/entities/inventoryitem.entity';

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
  name: 'inventorytransaction',
})
export class InventorytransactionEntity extends EntityRelationalHelper {
  @ManyToOne(() => PartmasterEntity, { eager: false, nullable: true })
  partMaster?: PartmasterEntity | null;

  @ManyToOne(() => WarehouseEntity, { eager: false, nullable: true })
  warehouse?: WarehouseEntity | null;

  @ManyToOne(() => InventoryitemEntity, { eager: false, nullable: false })
  inventoryItem: InventoryitemEntity;

  @Column({
    nullable: false,
    type: Date,
  })
  executedAt: Date;

  @Column({
    nullable: true,
    type: String,
  })
  reason?: string | null;

  @Column({
    nullable: false,
    type: Number,
  })
  quantityDelta: number;

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['RECEIPT', 'ISSUE', 'RETURN', 'ADJUSTMENT', 'RESERVATION'],
    array: false,
  })
  transactionType:
    | 'RECEIPT'
    | 'ISSUE'
    | 'RETURN'
    | 'ADJUSTMENT'
    | 'RESERVATION';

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
