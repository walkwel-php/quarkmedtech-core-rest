import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';
import { ViewRayPermissionEntity } from 'src/view-ray-permissions/infrastructure/persistence/relational/entities/view-ray-permission.entity';

@Entity({ name: 'view_ray_user_permission' })
export class UserPermissionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ViewRayPermissionEntity, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'permission_label_id' }) // Map the permission_label_id column to the ViewRayPermissionEntity
  permission: ViewRayPermissionEntity;

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) // Define the relation for user_id
  user_id: UserEntity;
}
