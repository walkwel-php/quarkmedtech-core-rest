import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ViewRayPermissionEntity } from 'src/view-ray-permissions/infrastructure/persistence/relational/entities/view-ray-permission.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';

@Injectable()
export class PermissionSeedService {
  constructor(
    @InjectRepository(ViewRayPermissionEntity)
    private repository: Repository<ViewRayPermissionEntity>,

    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ) {}

  async run() {
    const permission_label_arr = [
      {
        label_name: '*',
        label_description: 'All permissions',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'dashboard.browse',
        label_description: 'Test discription dashboard.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.browse',
        label_description: 'Test discription orders.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.read',
        label_description: 'Test discription orders.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.add',
        label_description: 'Test discription orders.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.edit',
        label_description: 'Test discription orders.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.delete',
        label_description: 'Test discription orders.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.manage',
        label_description: 'Test discription orders.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'orders.all',
        label_description: 'Test discription orders.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.browse',
        label_description: 'Test discription procurement.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.read',
        label_description: 'Test discription procurement.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.add',
        label_description: 'Test discription procurement.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.edit',
        label_description: 'Test discription procurement.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.delete',
        label_description: 'Test discription procurement.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.manage',
        label_description: 'Test discription procurement.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'procurement.all',
        label_description: 'Test discription procurement.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.browse',
        label_description: 'Test discription inventory_categories.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.read',
        label_description: 'Test discription inventory_categories.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.add',
        label_description: 'Test discription inventory_categories.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.edit',
        label_description: 'Test discription inventory_categories.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.delete',
        label_description: 'Test discription inventory_categories.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.manage',
        label_description: 'Test discription inventory_categories.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_categories.all',
        label_description: 'Test discription inventory_categories.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.browse',
        label_description: 'Test discription wip.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.read',
        label_description: 'Test discription wip.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.add',
        label_description: 'Test discription wip.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.edit',
        label_description: 'Test discription wip.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.delete',
        label_description: 'Test discription wip.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.manage',
        label_description: 'Test discription wip.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'wip.all',
        label_description: 'Test discription wip.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.browse',
        label_description: 'Test discription quality.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.read',
        label_description: 'Test discription quality.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.add',
        label_description: 'Test discription quality.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.edit',
        label_description: 'Test discription quality.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.delete',
        label_description: 'Test discription quality.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.manage',
        label_description: 'Test discription quality.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'quality.all',
        label_description: 'Test discription quality.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.browse',
        label_description: 'Test discription designs.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.read',
        label_description: 'Test discription designs.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.add',
        label_description: 'Test discription designs.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.edit',
        label_description: 'Test discription designs.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.delete',
        label_description: 'Test discription designs.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.manage',
        label_description: 'Test discription designs.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'designs.all',
        label_description: 'Test discription designs.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'design_drawings.read',
        label_description: 'Test discription design_drawings.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'design_drawings.add',
        label_description: 'Test discription design_drawings.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'design_drawings.edit',
        label_description: 'Test discription design_drawings.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'design_drawings.delete',
        label_description: 'Test discription design_drawings.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'design_drawings.browse',
        label_description: 'Test discription design_drawings.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.browse',
        label_description: 'Test discription bill_of_materials.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.read',
        label_description: 'Test discription bill_of_materials.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.add',
        label_description: 'Test discription bill_of_materials.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.edit',
        label_description: 'Test discription bill_of_materials.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.delete',
        label_description: 'Test discription bill_of_materials.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.manage',
        label_description: 'Test discription bill_of_materials.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_materials.all',
        label_description: 'Test discription bill_of_materials.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.browse',
        label_description: 'Test discription reports.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.read',
        label_description: 'Test discription reports.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.add',
        label_description: 'Test discription reports.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.edit',
        label_description: 'Test discription reports.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.delete',
        label_description: 'Test discription reports.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.manage',
        label_description: 'Test discription reports.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'reports.all',
        label_description: 'Test discription reports.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.browse',
        label_description: 'Test discription users.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.read',
        label_description: 'Test discription users.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.add',
        label_description: 'Test discription users.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.edit',
        label_description: 'Test discription users.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.delete',
        label_description: 'Test discription users.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.manage',
        label_description: 'Test discription users.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'users.all',
        label_description: 'Test discription users.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.browse',
        label_description: 'Test discription permissions.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.read',
        label_description: 'Test discription permissions.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.add',
        label_description: 'Test discription permissions.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.edit',
        label_description: 'Test discription permissions.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.delete',
        label_description: 'Test discription permissions.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.manage',
        label_description: 'Test discription permissions.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'permissions.all',
        label_description: 'Test discription permissions.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.browse',
        label_description: 'Test discription departments.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.read',
        label_description: 'Test discription departments.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.add',
        label_description: 'Test discription departments.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.edit',
        label_description: 'Test discription departments.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.delete',
        label_description: 'Test discription departments.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.manage',
        label_description: 'Test discription departments.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'departments.all',
        label_description: 'Test discription departments.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.browse',
        label_description: 'Test discription roles.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.read',
        label_description: 'Test discription roles.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.add',
        label_description: 'Test discription roles.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.edit',
        label_description: 'Test discription roles.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.delete',
        label_description: 'Test discription roles.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.manage',
        label_description: 'Test discription roles.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'roles.all',
        label_description: 'Test discription roles.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.browse',
        label_description: 'Test discription inventory_materials.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.read',
        label_description: 'Test discription inventory_materials.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.add',
        label_description: 'Test discription inventory_materials.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.edit',
        label_description: 'Test discription inventory_materials.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.delete',
        label_description: 'Test discription inventory_materials.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.manage',
        label_description: 'Test discription inventory_materials.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'inventory_materials.all',
        label_description: 'Test discription inventory_materials.all',
        label_status: 'ACTIVE',
      },

      {
        label_name: 'audit.browse',
        label_description: 'Test discription audit.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'audit.read',
        label_description: 'Test discription audit.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'audit.add',
        label_description: 'Test discription audit.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'audit.edit',
        label_description: 'Test discription audit.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'audit.delete',
        label_description: 'Test discription audit.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'audit.manage',
        label_description: 'Test discription audit.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'audit.all',
        label_description: 'Test discription audit.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.browse',
        label_description: 'Test discription machine_masters.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.read',
        label_description: 'Test discription machine_masters.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.add',
        label_description: 'Test discription machine_masters.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.edit',
        label_description: 'Test discription machine_masters.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.delete',
        label_description: 'Test discription machine_masters.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.manage',
        label_description: 'Test discription machine_masters.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'machine_masters.all',
        label_description: 'Test discription machine_masters.all',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.browse',
        label_description: 'Test discription bill_of_processes.browse',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.read',
        label_description: 'Test discription bill_of_processes.read',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.add',
        label_description: 'Test discription bill_of_processes.add',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.edit',
        label_description: 'Test discription bill_of_processes.edit',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.delete',
        label_description: 'Test discription bill_of_processes.delete',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.manage',
        label_description: 'Test discription bill_of_processes.manage',
        label_status: 'ACTIVE',
      },
      {
        label_name: 'bill_of_processes.all',
        label_description: 'Test discription bill_of_processes.all',
        label_status: 'ACTIVE',
      },
    ];
    const admin = await this.userRepository.findOne({
      where: {
        email: 'admin@example.com',
      },
    });
    if (admin) {
      for (const permission of permission_label_arr) {
        await this.repository.save(
          this.repository.create({
            label_name: permission.label_name,
            label_description: permission.label_description,
            label_parent_id: null,
            label_status: permission.label_status as 'ACTIVE' | 'INACTIVE',
            created_by: { id: admin.id },
          }),
        );
      }
    }
  }
}
