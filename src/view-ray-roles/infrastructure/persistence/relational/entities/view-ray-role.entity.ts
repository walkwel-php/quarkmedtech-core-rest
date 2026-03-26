import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Entity({
  name: 'view_ray_role',
})
export class ViewRayRoleEntity extends EntityRelationalHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar' })
  slug: string;

  @Column({ type: 'enum', enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' })
  status: 'ACTIVE' | 'INACTIVE';

  @Column({ name: 'authorId', type: 'uuid', nullable: true })
  authorId?: string;

  @ManyToOne(() => UserEntity, {
    eager: true,
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'authorId' }) // Explicitly map to the authorId column
  author: UserEntity;

  @Column({
    type: String,
    select: false,
    insert: false,
    update: false,
    nullable: true,
  })
  permissions?: string | null;

  @Column({
    type: Number,
    select: false,
    insert: false,
    update: false,
    nullable: true,
  })
  permissionCount?: number;

  @Column({
    type: Number,
    select: false,
    insert: false,
    update: false,
    nullable: true,
  })
  userCount?: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
