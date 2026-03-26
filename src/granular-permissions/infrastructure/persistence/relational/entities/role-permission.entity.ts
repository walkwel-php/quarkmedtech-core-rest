import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ViewRayRoleEntity } from 'src/view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';
import { ViewRayPermissionEntity } from 'src/view-ray-permissions/infrastructure/persistence/relational/entities/view-ray-permission.entity';

@Entity({ name: 'view_ray_role_permission' })
export class RolePermissionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ViewRayPermissionEntity, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'permission_label_id' }) // Map the permission_label_id column to the ViewRayPermissionEntity
  permission: ViewRayPermissionEntity;

  @ManyToOne(() => ViewRayRoleEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'role_id' }) // Define the relation for role_id
  role: ViewRayRoleEntity;
}
