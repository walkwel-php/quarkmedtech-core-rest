import { ClientEntity } from '../../../../../clients/infrastructure/persistence/relational/entities/client.entity';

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
  name: 'machineinstance',
})
export class MachineinstanceEntity extends EntityRelationalHelper {
  @ManyToOne(() => ClientEntity, { eager: false, nullable: false })
  client: ClientEntity;

  @ManyToOne(() => PartmasterEntity, { eager: false, nullable: false })
  partMaster: PartmasterEntity;

  @Column({
    nullable: false,
    type: 'enum',
    enum: ['ACTIVE', 'INACTIVE', 'DECOMMISSIONED'],
    array: false,
  })
  status: 'ACTIVE' | 'INACTIVE' | 'DECOMMISSIONED';

  @Column({
    nullable: true,
    type: Date,
  })
  installedAt?: Date | null;

  @Column({
    nullable: false,
    type: String,
  })
  serialNumber: string;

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
