import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';

@Entity({
  name: 'partmaster',
})
export class PartmasterEntity extends EntityRelationalHelper {
  @ManyToOne(() => PartmasterEntity, (pm) => pm.children, {
    eager: false,
    nullable: true,
  })
  parentPart?: PartmasterEntity | null;

  @OneToMany(() => PartmasterEntity, (pm) => pm.parentPart)
  children: PartmasterEntity[];

  @Column({
    nullable: true,
    type: String,
  })
  unitOfMeasure?: string | null;

  @Column({
    nullable: false,
    type: Number,
  })
  revision: number;

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['ACTIVE', 'DEPRECATED', 'RETIRED'],
    array: false,
  })
  lifecycleStatus: 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

  @Column({
    nullable: false,
    type: 'enum',
    enum: [
      'MACHINE',
      'PARENT_ASSEMBLY',
      'CHILD_ASSEMBLY',
      'SPARE_PART',
      'CONSUMABLE',
    ],
    array: false,
  })
  type:
    | 'MACHINE'
    | 'PARENT_ASSEMBLY'
    | 'CHILD_ASSEMBLY'
    | 'SPARE_PART'
    | 'CONSUMABLE';

  @Column({
    nullable: false,
    type: String,
  })
  name: string;

  @Column({
    nullable: false,
    type: String,
  })
  partNumber: string;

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
