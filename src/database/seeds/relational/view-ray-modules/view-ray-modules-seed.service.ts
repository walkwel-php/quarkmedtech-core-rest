import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ViewRayModulesEntity } from '../../../../view-ray-modules/infrastructure/persistence/relational/entities/view-ray-modules.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';

@Injectable()
export class ViewRayModulesSeedService {
  constructor(
    @InjectRepository(ViewRayModulesEntity)
    private repository: Repository<ViewRayModulesEntity>,

    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ) {}

  async run() {
    const modules_arr = [
      {
        name: 'Users',
        slug: 'users',
        isVisible: true,
      },
      {
        name: 'Roles',
        slug: 'roles',
        isVisible: true,
      },
      {
        name: 'Permission',
        slug: 'permission',
        isVisible: true,
      },
      {
        name: 'Departments',
        slug: 'departments',
        isVisible: true,
      },
      {
        name: 'Products',
        slug: 'products',
        isVisible: true,
      },
      {
        name: 'Inventory Materials',
        slug: 'inventory_materials',
        isVisible: true,
      },
      {
        name: 'InventoryDepot',
        slug: 'inventorydepot',
        isVisible: true,
      },
      {
        name: 'InventoryLocation',
        slug: 'inventorylocation',
        isVisible: true,
      },
      {
        name: 'Inventory Categories',
        slug: 'inventory_categories',
        isVisible: true,
      },
      {
        name: 'Units',
        slug: 'units',
        isVisible: true,
      },
      {
        name: 'Designs',
        slug: 'designs',
        isVisible: true,
      },
      {
        name: 'Design Drawings',
        slug: 'design_drawings',
        isVisible: true,
      },
      {
        name: 'Bill Of Materials',
        slug: 'bill_of_materials',
        isVisible: true,
      },
      {
        name: 'Machine Masters',
        slug: 'machine_masters',
        isVisible: true,
      },
      {
        name: 'Bill Of Processes',
        slug: 'bill_of_processes',
        isVisible: true,
      },
      {
        name: 'Permissions',
        slug: 'permissions',
        isVisible: true,
      },
      {
        name: 'Audit',
        slug: 'audit',
        isVisible: true,
      },
      {
        name: 'Dashboard',
        slug: 'dashboard',
        isVisible: true,
      },
    ];

    const admin = await this.userRepository.findOne({
      where: {
        email: 'admin@example.com',
      },
    });

    if (admin) {
      for (const module of modules_arr) {
        const existingModule = await this.repository.findOne({
          where: { slug: module.slug },
        });

        if (!existingModule) {
          await this.repository.save(
            this.repository.create({
              name: module.name,
              slug: module.slug,
              isVisible: module.isVisible,
              createdBy: { id: admin.id },
            }),
          );
        }
      }
    }
  }
}
