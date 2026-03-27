import { WarehouseEntity } from '../../../../../warehouses/infrastructure/persistence/relational/entities/warehouse.entity';

import { PartmasterEntity } from '../../../../../partmasters/infrastructure/persistence/relational/entities/partmaster.entity';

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
  name: 'inventoryitem',
})
export class InventoryitemEntity extends EntityRelationalHelper {
  @ManyToOne(() => WarehouseEntity, { eager: false, nullable: false })
  warehouse: WarehouseEntity;

  @ManyToOne(() => PartmasterEntity, { eager: false, nullable: false })
  partMaster: PartmasterEntity;

  @Column({
    nullable: true,
    type: Date,
  })
  receivedAt?: Date | null;

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['AVAILABLE', 'RESERVED', 'DEPLETED', 'DAMAGED'],
    array: false,
  })
  status: 'AVAILABLE' | 'RESERVED' | 'DEPLETED' | 'DAMAGED';

  @Column({
    nullable: true,
    type: String,
  })
  warehouseLocation?: string | null;

  @Column({
    nullable: false,
    type: Number,
  })
  quantityReserved: number;

  @Column({
    nullable: false,
    type: Number,
  })
  quantityOnHand: number;

  @Column({
    nullable: true,
    type: String,
  })
  lotNumber?: string | null;

  @Column({
    nullable: false,
    type: String,
  })
  batchNumber: string;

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
