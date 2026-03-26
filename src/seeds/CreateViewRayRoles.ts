import { DataSource } from 'typeorm';
import { ViewRayRoleEntity } from '../view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';

export class CreateViewRayRolesSeeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(ViewRayRoleEntity);

    const roles = [
      { name: 'Admin', slug: 'admin', description: 'Administrator role' },
      { name: 'User', slug: 'user', description: 'Default user role' },
    ];

    for (const role of roles) {
      const entity = repository.create(role);
      await repository.save(entity);
    }
  }
}
