import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, SelectQueryBuilder } from 'typeorm';
import { ViewRayRoleEntity } from '../entities/view-ray-role.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { ViewRayRole } from '../../../../domain/view-ray-role';
import { ViewRayRoleRepository } from '../../view-ray-role.repository';
import { ViewRayRoleMapper } from '../mappers/view-ray-role.mapper';
// import { ViewRayRoleUserMapper } from '../mappers/view-ray-role-user.mapper';
// import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IViewRoleFilters,
  ViewRoleSortField,
} from 'src/view-ray-roles/dto/view-role-filter-options.dto';
import { PaginationMetaDto } from 'src/utils/dto/pagination-response.dto';
import { RolePermissionEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/role-permission.entity';
import { RoleUserEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/role-users.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Injectable()
export class ViewRayRoleRelationalRepository implements ViewRayRoleRepository {
  constructor(
    @InjectRepository(ViewRayRoleEntity)
    private readonly viewRayRoleRepository: Repository<ViewRayRoleEntity>,

    @InjectRepository(RolePermissionEntity)
    private readonly rolePermissionRepository: Repository<RolePermissionEntity>,

    @InjectRepository(RoleUserEntity)
    private readonly roleUserRepository: Repository<RoleUserEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async create(data: ViewRayRole): Promise<ViewRayRole> {
    const persistenceModel = ViewRayRoleMapper.toPersistence(data);
    const newEntity = await this.viewRayRoleRepository.save(
      this.viewRayRoleRepository.create(persistenceModel),
    );
    return ViewRayRoleMapper.toDomain(newEntity);
  }

  async findByName(
    name: string,
    withDeleted = false,
  ): Promise<NullableType<ViewRayRole>> {
    const entity = await this.viewRayRoleRepository.findOne({
      where: { name },
      withDeleted,
    });
    if (!entity) {
      return null;
    }
    return ViewRayRoleMapper.toDomain(entity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IViewRoleFilters> | null;
    sortOptions?: ISortOptions<ViewRoleSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: ViewRayRole[]; meta: PaginationMetaDto }> {
    const qb = this.viewRayRoleRepository.createQueryBuilder('viewRayRole');

    // Exclude Admin and Super Admin roles
    qb.andWhere('viewRayRole.name NOT IN (:...excludedRoles)', {
      excludedRoles: ['Admin', 'Super Admin'],
    });

    // Apply filters + sorting for data query
    this.applyCommonQueryOptions(qb, {
      filterOptions,
      sortOptions,
      currentUserId,
    });

    qb.skip((paginationOptions.page - 1) * paginationOptions.limit).take(
      paginationOptions.limit,
    );

    // Use getRawAndEntities to get both raw computed columns and entities
    const { raw, entities } = await qb.getRawAndEntities();

    // Build separate count query without ordering and computed selects
    const countQb = this.buildCountQuery(filterOptions);
    // Exclude Admin and Super Admin roles from count
    countQb.andWhere('viewRayRole.name NOT IN (:...excludedRoles)', {
      excludedRoles: ['Admin', 'Super Admin'],
    });
    const total = await countQb.getCount();

    // Merge computed columns from raw into entities
    const mergedEntities = await this.mergeRawComputedColumns(entities, raw);

    const items = mergedEntities.map((e) => ViewRayRoleMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findAll(): Promise<{
    totalUserCount: number;
    totalPermissionCount: number;
  }> {
    const entities = await this.viewRayRoleRepository.find({
      select: ['id'],
    });

    const roleIds = entities.map((e) => e.id);
    const userCountRaw = await this.roleUserRepository
      .createQueryBuilder('ru')
      .select('COUNT(*)', 'count')
      .where('ru.role_id IN (:...roleIds)', { roleIds })
      .getRawOne();

    const totalUserCount = parseInt(userCountRaw.count, 10) || 0;

    const permissionCountRaw = await this.rolePermissionRepository
      .createQueryBuilder('rp')
      .select('COUNT(*)', 'count')
      .where('rp.role_id IN (:...roleIds)', { roleIds })
      .getRawOne();

    const totalPermissionCount = parseInt(permissionCountRaw.count, 10) || 0;

    return {
      totalUserCount,
      totalPermissionCount,
    };
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<ViewRayRole[]> {
    const entities = await this.viewRayRoleRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });

    return entities.map((entity) => ViewRayRoleMapper.toDomain(entity));
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IViewRoleFilters> | null;
    sortOptions?: ISortOptions<ViewRoleSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: ViewRayRole[]; meta: PaginationMetaDto }> {
    const qb = this.viewRayRoleRepository.createQueryBuilder('viewRayRole');
    // Include only deleted records
    qb.withDeleted().where('viewRayRole.deletedAt IS NOT NULL');

    // Exclude Admin and Super Admin roles
    qb.andWhere('viewRayRole.name NOT IN (:...excludedRoles)', {
      excludedRoles: ['Admin', 'Super Admin'],
    });

    // Apply filters + sorting for data query
    this.applyCommonQueryOptions(qb, {
      filterOptions,
      sortOptions,
      currentUserId,
    });

    qb.skip((paginationOptions.page - 1) * paginationOptions.limit).take(
      paginationOptions.limit,
    );

    const { raw, entities } = await qb.getRawAndEntities();

    // Build separate count query
    const countQb =
      this.viewRayRoleRepository.createQueryBuilder('viewRayRole');
    countQb.withDeleted().where('viewRayRole.deletedAt IS NOT NULL');
    // Exclude Admin and Super Admin roles from count
    countQb.andWhere('viewRayRole.name NOT IN (:...excludedRoles)', {
      excludedRoles: ['Admin', 'Super Admin'],
    });
    this.applyFilters(countQb, filterOptions);
    const total = await countQb.getCount();

    const mergedEntities = await this.mergeRawComputedColumns(entities, raw);
    const items = mergedEntities.map((e) => ViewRayRoleMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findById(
    id: string,
    withDeleted: boolean = false,
  ): Promise<NullableType<ViewRayRole>> {
    return this.findOneWithDeleted({ id }, withDeleted);
  }

  /**findById
   * Find a single role with interaction statistics and user-specific interactions
   */
  private async findOneWithDeleted(
    where: { id?: string },
    withDeleted = false,
  ): Promise<ViewRayRole | null> {
    const qb = this.viewRayRoleRepository.createQueryBuilder('viewRayRole');
    // Apply where condition
    if (where.id) {
      qb.where('viewRayRole.id = :id', { id: where.id });
    }

    // Include soft-deleted if requested
    if (withDeleted) {
      qb.withDeleted();
    }

    // Get raw and entity
    const entities = await qb.getOne();

    if (!entities) {
      return null;
    }
    // Map permissions
    const permissions = await this.getPermissionsByRoleId(entities.id);
    entities.permissions = JSON.stringify(permissions);
    entities.permissionCount = permissions.length;

    // Map user count
    const userCount = await this.roleUserRepository
      .createQueryBuilder('view_ray_role_user')
      .where('view_ray_role_user.role_id = :roleId', { roleId: entities.id })
      .getCount();
    entities.userCount = userCount;

    return ViewRayRoleMapper.toDomain(entities);
  }

  private async getPermissionsByRoleId(
    roleId: string,
  ): Promise<{ id: string; label_name: string }[]> {
    const permissions = await this.rolePermissionRepository
      .createQueryBuilder('view_ray_role_permission')
      .leftJoinAndSelect('view_ray_role_permission.permission', 'permission')
      .where('view_ray_role_permission.role_id = :roleId', { roleId })
      .getMany();

    return permissions.map((rolePermission) => ({
      id: rolePermission.permission?.id || 'No ID',
      label_name: rolePermission.permission?.label_name || 'No Label',
    }));
  }

  async findByIds(ids: ViewRayRole['id'][]): Promise<ViewRayRole[]> {
    const entities = await this.viewRayRoleRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => ViewRayRoleMapper.toDomain(entity));
  }

  async update(
    id: ViewRayRole['id'],
    payload: Partial<ViewRayRole>,
  ): Promise<ViewRayRole> {
    const entity = await this.viewRayRoleRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.viewRayRoleRepository.save(
      this.viewRayRoleRepository.create(
        ViewRayRoleMapper.toPersistence({
          ...ViewRayRoleMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return ViewRayRoleMapper.toDomain(updatedEntity);
  }

  async remove(id: ViewRayRole['id']): Promise<void> {
    await this.viewRayRoleRepository.softDelete(id);
  }

  async hardDelete(id: string): Promise<void> {
    await this.viewRayRoleRepository.delete(id);
  }

  async restore(id: string): Promise<void> {
    await this.viewRayRoleRepository.restore(id);
  }

  /**
   * Shared helper that applies joins, filters and sorting to the provided QueryBuilder.
   */
  private applyCommonQueryOptions(
    qb: SelectQueryBuilder<ViewRayRoleEntity>,
    opts: {
      filterOptions?: IFilterOptions<IViewRoleFilters> | null;
      sortOptions?: ISortOptions<ViewRoleSortField>;
      currentUserId?: string;
    },
  ) {
    const { filterOptions, sortOptions } = opts;

    this.applyFilters(qb, filterOptions);
    this.applySorting(qb, sortOptions);
  }

  /**
   * Build a count query with filters applied
   * Initializes with a base where condition to ensure proper query building
   */
  private buildCountQuery(
    filterOptions?: IFilterOptions<IViewRoleFilters> | null,
  ): SelectQueryBuilder<ViewRayRoleEntity> {
    const countQb =
      this.viewRayRoleRepository.createQueryBuilder('viewRayRole');
    // Initialize with a base where to allow andWhere in filters
    countQb.where('1=1');
    this.applyFilters(countQb, filterOptions);
    return countQb;
  }

  /**
   * Apply common filters to query builder (tags, templates, audience, search, deleted)
   * Uses andWhere() so it works with or without existing where clauses
   */
  private applyFilters(
    qb: SelectQueryBuilder<ViewRayRoleEntity>,
    filterOptions?: IFilterOptions<IViewRoleFilters> | null,
  ): void {
    // Only filter out soft-deleted records when the query builder does not
    // explicitly include deleted rows (i.e. .withDeleted() was NOT called).
    // This prevents contradictory WHERE clauses like "deletedAt IS NOT NULL AND deletedAt IS NULL"
    // when callers intentionally requested deleted records via qb.withDeleted().
    // NOTE: TypeORM sets qb.expressionMap.withDeleted when .withDeleted() is used.
    // if (!qb.expressionMap || !qb.expressionMap.withDeleted) {
    //   qb.andWhere('departmet.deletedAt IS NULL');
    // }

    if (filterOptions?.search) {
      qb.andWhere('viewRayRole.name ILIKE :search', {
        search: `%${filterOptions.search}%`,
      });
    }

    if (filterOptions?.status) {
      qb.andWhere('viewRayRole.status = :status', {
        status: filterOptions.status,
      });
    }
  }

  /**
   * Apply sorting logic to query builder
   */
  private applySorting(
    qb: SelectQueryBuilder<ViewRayRoleEntity>,
    sortOptions?: ISortOptions<ViewRoleSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      qb.addOrderBy(
        `viewRayRole.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
    } else {
      qb.addOrderBy('viewRayRole.createdAt', 'DESC');
    }
  }

  /**
   * Merge raw computed columns from query results into entity objects
   */
  private async mergeRawComputedColumns<T extends { id?: string }>(
    entities: T[],
    raw: any[],
  ): Promise<T[]> {
    // If no raw rows, just return entities unchanged
    if (!raw || raw.length === 0) {
      return entities;
    }

    return Promise.all(
      entities.map(async (entity) => {
        const entityId = (entity as any).id;

        // Fetch user IDs assigned to this role
        const userAssignments = await this.roleUserRepository
          .createQueryBuilder('view_ray_role_user')
          .where('view_ray_role_user.role_id = :roleId', { roleId: entityId })
          .getMany();

        // Get user IDs
        const userIds = userAssignments.map((assignment) => assignment.user_id);

        // Fetch user details for these IDs
        let users: any[] = [];
        if (userIds.length > 0) {
          const userEntities = await this.userRepository.find({
            where: { id: In(userIds) },
          });

          users = userEntities.map((user) => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
          }));
        }

        const userCount = users.length;

        const permissionCount = (await this.getPermissionsByRoleId(entityId))
          .length;

        // Add the user count, users array, and permissions to the entity
        return {
          ...entity,
          userCount,
          users,
          permissionCount,
        };
      }),
    );
  }
}
