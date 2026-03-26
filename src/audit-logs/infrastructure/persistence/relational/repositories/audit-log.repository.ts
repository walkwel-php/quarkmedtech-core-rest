import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, SelectQueryBuilder } from 'typeorm';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { UserEntity } from '../../../../../users/infrastructure/persistence/relational/entities/user.entity';
import { ViewRayModulesEntity } from 'src/view-ray-modules/infrastructure/persistence/relational/entities/view-ray-modules.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { AuditLog } from '../../../../domain/audit-log';
import { AuditLogRepository } from '../../audit-log.repository';
import { AuditLogMapper } from '../mappers/audit-log.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IAuditLogFilters,
  AuditLogSortField,
} from '../../../../dto/audit-log-filter-options.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class AuditLogRelationalRepository implements AuditLogRepository {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditLogRepository: Repository<AuditLogEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(ViewRayModulesEntity)
    private readonly viewRayModulesRepository: Repository<ViewRayModulesEntity>,
  ) {}

  async create(data: AuditLog): Promise<AuditLog> {
    let moduleId: string | null = null;

    // Create module entry if module name is provided and get the module_id
    if (data.module) {
      moduleId = await this.createModuleIfNotExists(data.module, data.user_id);
    }

    // Add module_id to the data
    const dataWithModuleId = {
      ...data,
      module_id: moduleId,
    };

    const persistenceModel = AuditLogMapper.toPersistence(dataWithModuleId);
    const newEntity = await this.auditLogRepository.save(
      this.auditLogRepository.create(persistenceModel),
    );
    return AuditLogMapper.toDomain(newEntity);
  }

  /**
   * Create a module entry in view_ray_modules table if it doesn't exist
   * @param moduleName - The name of the module
   * @param userId - The ID of the user creating the module (optional)
   * @returns The module ID
   */
  private async createModuleIfNotExists(
    moduleName: string,
    userId?: string | null,
  ): Promise<string | null> {
    try {
      // Check if module already exists by name
      let existingModule = await this.viewRayModulesRepository.findOne({
        where: { name: moduleName },
      });

      // Only create if it doesn't exist
      if (!existingModule) {
        // If no userId provided, fetch admin user
        let creatorUserId = userId;
        if (!creatorUserId) {
          const adminUser = await this.userRepository.findOne({
            where: { email: 'admin@example.com' },
          });

          if (!adminUser) {
            console.error('Admin user not found for module creation');
            return null;
          }

          creatorUserId = adminUser.id;
        }

        // Create new module entry
        const newModule = this.viewRayModulesRepository.create({
          name: moduleName,
          slug: moduleName.toLowerCase().replace(/\s+/g, '_'),
          isVisible: true,
          createdBy: { id: creatorUserId } as UserEntity,
        });

        existingModule = await this.viewRayModulesRepository.save(newModule);
      }

      return existingModule?.id || null;
    } catch (error) {
      // Log the error but don't fail the audit log creation
      console.error('Failed to create module entry:', error);
      return null;
    }
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<AuditLog[]> {
    const entities = await this.auditLogRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      relations: ['user'],
    });

    return entities.map((entity) => AuditLogMapper.toDomain(entity));
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IAuditLogFilters> | null;
    sortOptions?: ISortOptions<AuditLogSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: AuditLog[]; meta: PaginationMetaDto }> {
    const queryBuilder = this.auditLogRepository
      .createQueryBuilder('auditLog')
      .leftJoinAndSelect('auditLog.user', 'user');

    // Apply filters
    if (filterOptions) {
      this.applyFilters(queryBuilder, filterOptions);
    }

    // Apply sorting
    if (sortOptions?.orderBy) {
      const order = sortOptions.order || 'DESC';
      queryBuilder.orderBy(`auditLog.${sortOptions.orderBy}`, order);
    } else {
      // Default sort by createdAt DESC
      queryBuilder.orderBy('auditLog.createdAt', 'DESC');
    }

    // Apply pagination
    queryBuilder
      .skip((paginationOptions.page - 1) * paginationOptions.limit)
      .take(paginationOptions.limit);

    // Get results and count
    const [entities, totalItems] = await queryBuilder.getManyAndCount();

    // Create pagination metadata
    const meta: PaginationMetaDto = {
      totalItems,
      totalPages: Math.ceil(totalItems / paginationOptions.limit),
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return {
      items: entities.map((entity) => AuditLogMapper.toDomain(entity)),
      meta,
    };
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<AuditLogEntity>,
    filterOptions: IFilterOptions<IAuditLogFilters>,
  ): void {
    // Search filter (searches across description, entity, and module)
    if (filterOptions.search) {
      queryBuilder.andWhere(
        '(auditLog.action ILIKE :search OR auditLog.description ILIKE :search OR auditLog.entity ILIKE :search OR auditLog.module ILIKE :search)',
        { search: `%${filterOptions.search}%` },
      );
    }

    if (filterOptions?.module) {
      queryBuilder.andWhere('auditLog.module = :module', {
        module: filterOptions.module,
      });
    }

    if (filterOptions?.impact) {
      queryBuilder.andWhere('auditLog.impact = :impact', {
        impact: filterOptions.impact,
      });
    }

    // Action filter
    if (filterOptions.action) {
      const actions = Array.isArray(filterOptions.action)
        ? filterOptions.action
        : [filterOptions.action];

      if (actions.length > 0) {
        const actionConditions = actions
          .map((_, index) => `auditLog.action ILIKE :action${index}`)
          .join(' OR ');

        const actionParameters = actions.reduce(
          (params, action, index) => {
            params[`action${index}`] = `%${action}%`;
            return params;
          },
          {} as Record<string, string>,
        );

        queryBuilder.andWhere(`(${actionConditions})`, actionParameters);
      }
    }

    // Module filter
    if (filterOptions.module) {
      const modules = Array.isArray(filterOptions.module)
        ? filterOptions.module
        : [filterOptions.module];

      if (modules.length > 0) {
        queryBuilder.andWhere('auditLog.module IN (:...modules)', {
          modules,
        });
      }
    }

    // Entity name filter
    if (filterOptions.entityName) {
      const entityNames = Array.isArray(filterOptions.entityName)
        ? filterOptions.entityName
        : [filterOptions.entityName];

      if (entityNames.length > 0) {
        queryBuilder.andWhere('auditLog.entity IN (:...entityNames)', {
          entityNames,
        });
      }
    }

    // User ID filter
    if (filterOptions.userId) {
      const userIds = Array.isArray(filterOptions.userId)
        ? filterOptions.userId
        : [filterOptions.userId];

      if (userIds.length > 0) {
        queryBuilder.andWhere('auditLog.user_id IN (:...userIds)', {
          userIds,
        });
      }
    }

    // IP Address filter
    if (filterOptions.ipAddress) {
      const ipAddresses = Array.isArray(filterOptions.ipAddress)
        ? filterOptions.ipAddress
        : [filterOptions.ipAddress];

      if (ipAddresses.length > 0) {
        queryBuilder.andWhere('auditLog.ip_address IN (:...ipAddresses)', {
          ipAddresses,
        });
      }
    }

    // Date range filters
    if (filterOptions.dateFrom) {
      queryBuilder.andWhere('auditLog.createdAt >= :dateFrom', {
        dateFrom: filterOptions.dateFrom,
      });
    }

    if (filterOptions.dateTo) {
      queryBuilder.andWhere('auditLog.createdAt <= :dateTo', {
        dateTo: filterOptions.dateTo,
      });
    }
  }

  async findById(id: AuditLog['id']): Promise<NullableType<AuditLog>> {
    const entity = await this.auditLogRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    return entity ? AuditLogMapper.toDomain(entity) : null;
  }

  async findByIds(ids: AuditLog['id'][]): Promise<AuditLog[]> {
    const entities = await this.auditLogRepository.find({
      where: { id: In(ids) },
      relations: ['user'],
    });

    return entities.map((entity) => AuditLogMapper.toDomain(entity));
  }

  async update(
    id: AuditLog['id'],
    payload: Partial<AuditLog>,
  ): Promise<AuditLog> {
    const entity = await this.auditLogRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.auditLogRepository.save(
      this.auditLogRepository.create(
        AuditLogMapper.toPersistence({
          ...AuditLogMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return AuditLogMapper.toDomain(updatedEntity);
  }

  async remove(id: AuditLog['id']): Promise<void> {
    await this.auditLogRepository.delete(id);
  }

  async getStats(): Promise<{
    totalTodayActivities: number;
    totalCriticalChanges: number;
    totalLastHourActiveUsers: number;
    totalFailedAuthAttempts: number;
  }> {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    // Get total today activities
    const totalTodayActivities = await this.auditLogRepository
      .createQueryBuilder('auditLog')
      .where('auditLog.createdAt >= :todayStart', { todayStart })
      .getCount();

    // Get total critical changes (impact = 'HIGH' or 'CRITICAL')
    const totalCriticalChanges = await this.auditLogRepository
      .createQueryBuilder('auditLog')
      .where('auditLog.createdAt >= :todayStart', { todayStart })
      .andWhere("(auditLog.impact = 'high' OR auditLog.impact = 'medium')") // Adjust impact levels as needed
      .getCount();

    // Get total last hour active users (distinct users from user table using lastLoginAt)
    const totalLastHourActiveUsers = await this.userRepository
      .createQueryBuilder('user')
      .where('user.lastLoginAt >= :oneHourAgo', { oneHourAgo })
      .andWhere('user.lastLoginAt IS NOT NULL')
      .getCount();

    // Get total failed auth attempts (assuming action contains 'login' and description contains 'failed')
    const totalFailedAuthAttempts = await this.auditLogRepository
      .createQueryBuilder('auditLog')
      .andWhere(
        "LOWER(CAST(auditLog.meta ->> 'responseData' AS JSON) ->> 'message') LIKE '%failed%'",
      )
      .getCount();

    return {
      totalTodayActivities,
      totalCriticalChanges,
      totalLastHourActiveUsers,
      totalFailedAuthAttempts,
    };
  }
}
