import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { DepartmetsEntity } from 'src/departments/infrastructure/persistence/relational/entities/departmets.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Entity({ name: 'view_ray_user_department' })
export class UserAssignedDepartmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) // Map the user_id column to the UserEntity
  user: UserEntity;

  @ManyToOne(() => DepartmetsEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'department_id' }) // Define the relation for department_id
  department: DepartmetsEntity;
}
