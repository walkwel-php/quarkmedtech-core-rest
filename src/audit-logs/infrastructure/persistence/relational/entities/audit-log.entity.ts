import {
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';
import { UserEntity } from '../../../../../users/infrastructure/persistence/relational/entities/user.entity';

@Entity({
  name: 'audit_logs',
})
export class AuditLogEntity extends EntityRelationalHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  user_id: string | null;

  @ManyToOne(() => UserEntity, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity | null;

  @Column({ nullable: false })
  action: string;

  @Column({ nullable: false })
  module: string;

  @Column({ type: 'uuid', nullable: true })
  module_id: string | null;

  @Column({ nullable: false })
  entity: string;

  @Column({ nullable: false })
  entity_id: string;

  @Column({ type: 'text', nullable: false })
  description: string;

  @Column({ nullable: false })
  audit_id: string;

  @Column({ nullable: false })
  ip_address: string;

  @Column({ nullable: false })
  session_id: string;

  @Column({ type: 'text', nullable: true })
  impact: string | null;

  @Column({ type: 'jsonb', nullable: true })
  meta: Record<string, any> | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
