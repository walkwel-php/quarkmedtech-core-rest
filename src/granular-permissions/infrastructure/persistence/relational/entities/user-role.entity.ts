import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ViewRayRoleEntity } from 'src/view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Entity({ name: 'view_ray_role_user' })
export class UserRoleEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) // Map the user_id column to the UserEntity
  user: UserEntity;

  @ManyToOne(() => ViewRayRoleEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'role_id' }) // Define the relation for role_id
  role: ViewRayRoleEntity;
}
