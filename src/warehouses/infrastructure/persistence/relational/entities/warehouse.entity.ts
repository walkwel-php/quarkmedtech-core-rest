import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';

@Entity({
  name: 'warehouse',
})
export class WarehouseEntity extends EntityRelationalHelper {
  @Column({
    nullable: false,
    type: 'enum',
    enum: ['ACTIVE', 'INACTIVE'],
    array: false,
  })
  status: 'ACTIVE' | 'INACTIVE';

  @Column({
    nullable: true,
    type: String,
  })
  contactPhone?: string | null;

  @Column({
    nullable: false,
    type: String,
  })
  location: string;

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
