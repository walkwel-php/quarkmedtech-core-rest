import {
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Column,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';

@Entity({
  name: 'user_mfa_devices',
})
export class userMfaDevicesEntity extends EntityRelationalHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @ManyToOne(() => UserEntity, { nullable: false })
  // @JoinColumn({ name: 'user_id' })
  // user: UserEntity;

  @Column({ type: 'varchar' })
  user_id: string;

  @Column({ type: 'varchar' })
  device_name: string;

  @Column({ type: 'varchar' })
  device_mfa_secret: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
