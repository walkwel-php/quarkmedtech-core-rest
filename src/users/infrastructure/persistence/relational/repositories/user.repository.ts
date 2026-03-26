import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import {
  FindOptionsWhere,
  ILike,
  In,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { User } from '../../../../domain/user';
import { FilterUserDto, SortUserDto } from '../../../../dto/query-user.dto';
import { UserRepository } from '../../user.repository';
import { UserEntity } from '../entities/user.entity';
import { UserMapper } from '../mappers/user.mapper';
// import {
//   IFilterOptions,
//   IPaginationOptions,
//   ISortOptions,
// } from '../../../../../utils/types/pagination-options';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IUserFilters,
  UserSortField,
} from '../../../../dto/user-filter-options.dto';
import { PaginationMetaDto } from 'src/utils/dto/pagination-response.dto';
import { UserRoleEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-role.entity';
import { userMfaDevicesEntity } from 'src/user-mfa-devices/infrastructure/persistence/relational/entities/user-mfa-devices.entity';
import { UserPermissionEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-permission.entity';
import { RolePermissionEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/role-permission.entity';
import { UserAssignedDepartmentEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-assigned-department.entity';

@Injectable()
export class UsersRelationalRepository implements UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,

    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepository: Repository<UserRoleEntity>,

    @InjectRepository(UserAssignedDepartmentEntity)
    private readonly userDepartmentRepository: Repository<UserAssignedDepartmentEntity>,

    @InjectRepository(userMfaDevicesEntity)
    private readonly userMfaDevicesRepository: Repository<userMfaDevicesEntity>,

    @InjectRepository(UserPermissionEntity)
    private readonly userPermissionRepository: Repository<UserPermissionEntity>,

    @InjectRepository(RolePermissionEntity)
    private readonly rolePermissionRepository: Repository<RolePermissionEntity>,
  ) {}

  async create(data: User): Promise<User> {
    const persistenceModel = UserMapper.toPersistence(data);
    const newEntity = await this.usersRepository.save(
      this.usersRepository.create(persistenceModel),
    );
    return UserMapper.toDomain(newEntity);
  }

  async findManyWithPaginationNew({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IUserFilters> | null;
    sortOptions?: ISortOptions<UserSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: User[]; meta: PaginationMetaDto }> {
    const qb = this.usersRepository.createQueryBuilder('user');

    // Apply filters + sorting for data query
    this.applyCommonQueryOptions(qb, {
      filterOptions,
      sortOptions,
      currentUserId,
    });

    // Join the status relation and select its fields
    // qb.leftJoinAndSelect('user.status', 'status');

    qb.skip((paginationOptions.page - 1) * paginationOptions.limit).take(
      paginationOptions.limit,
    );

    // Use getRawAndEntities to get both raw computed columns and entities
    const { raw, entities } = await qb.getRawAndEntities();

    // Build separate count query without ordering and computed selects
    const countQb = this.buildCountQuery(filterOptions);
    const total = await countQb.getCount();

    // Merge computed columns from raw into entities
    const mergedEntities = await this.mergeRawComputedColumns(entities, raw);

    const items = mergedEntities.map((e) => UserMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterUserDto;
    sortOptions?: SortUserDto;
    paginationOptions: IPaginationOptions;
  }): Promise<{ data: UserEntity[]; totalItems: number }> {
    const where: FindOptionsWhere<UserEntity> = {};

    if (filterOptions?.firstName) {
      where.firstName = ILike(`%${filterOptions.firstName}%`);
    }

    if (filterOptions?.lastName) {
      where.lastName = ILike(`%${filterOptions.lastName}%`);
    }

    if (filterOptions?.email) {
      where.email = ILike(`%${filterOptions.email}%`);
    }

    if (filterOptions?.status) {
      where.status = filterOptions.status as any;
    }

    if (filterOptions?.role) {
      where.role = {
        id: filterOptions.role as any,
      };
    }

    const order: any = {};
    if (sortOptions?.orderBy && sortOptions?.order) {
      order[sortOptions.orderBy] = sortOptions.order;
    }

    const [entities, totalItems] = await this.usersRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: where,
      order: order,
    });

    return {
      data: entities,
      totalItems,
    };
  }

  async findAll(): Promise<{
    totalActiveUsers: number;
    totalAdministrators: number;
    totalMfaEnabledUsers: number;
  }> {
    const totalActiveUsers = await this.usersRepository
      .createQueryBuilder('user')
      .where('user.status = :status', { status: 'ACTIVE' })
      .getCount();

    const totalAdministrators = await this.userRoleRepository
      .createQueryBuilder('view_ray_role_user')
      .innerJoin('view_ray_role_user.user', 'user')
      .innerJoin('view_ray_role_user.role', 'view_ray_role')
      .where('user.status = :status', { status: 'ACTIVE' })
      .andWhere('view_ray_role.slug IN (:...names)', {
        names: ['admin', 'su-admin'],
      })
      .getCount();

    const totalMfaEnabledUsers = await this.userMfaDevicesRepository
      .createQueryBuilder('user_mfa_devices')
      .select('COUNT(DISTINCT user_mfa_devices.user_id)', 'count')
      .getRawOne()
      .then((res) => Number(res.count));

    return {
      totalActiveUsers,
      totalAdministrators,
      totalMfaEnabledUsers,
    };
  }

  async findById(
    id: User['id'],
    includeDeleted = false,
  ): Promise<NullableType<User>> {
    const entity = await this.usersRepository.findOne({
      where: { id: id as any },
      withDeleted: includeDeleted,
    });
    if (entity) {
      // Fetch roles for the user
      const userRoles = await this.getUserRoles(id);
      const rolesName = userRoles.map((role) => ({
        id: role.id,
        name: role.name,
      })) as any; // Ensure the property exists before assigning
      entity.roles = JSON.stringify(rolesName);

      // Fetch permissions for the user
      const userPermissions = await this.getUserPermissions(id, rolesName);

      // Extract unique permission names only
      const permissionNames = Array.from(
        new Set([
          ...(userRoles.some((role) => role.name === 'Admin') ? ['*'] : []),
          ...userPermissions.map((perm) => perm.label_name).filter(Boolean),
        ]),
      );

      entity.permissions = JSON.stringify(permissionNames);

      // Fetch departments for the user
      const userDepartments = await this.getUserDepartments(id);
      entity.departments = JSON.stringify(
        userDepartments.map((dept) => ({
          id: dept.id,
          name: dept.name,
        })),
      );
    }

    return entity ? UserMapper.toDomain(entity) : null;
  }

  private async getUserRoles(userId: string): Promise<any[]> {
    const roles = await this.userRoleRepository
      .createQueryBuilder('view_ray_role_user')
      .leftJoinAndSelect('view_ray_role_user.role', 'role') // Use the relation name
      .where('view_ray_role_user.user_id = :userId', { userId })
      .getMany();

    return roles.map((roleUser) => roleUser.role); // Return the role entity
  }

  private async getUserDepartments(userId: string): Promise<any[]> {
    const departments = await this.userDepartmentRepository
      .createQueryBuilder('view_ray_user_department')
      .leftJoinAndSelect('view_ray_user_department.department', 'department')
      .where('view_ray_user_department.user_id = :userId', { userId })
      .getMany();

    // Map the result to return an array of objects with id and name
    return departments
      .filter((deptUser) => deptUser.department) // Ensure the department relation exists
      .map((deptUser) => ({
        id: deptUser.department.id, // Assuming department has an 'id' field
        name: deptUser.department.name, // Assuming department has a 'name' field
      }));
  }

  private async getUserPermissions(
    userId: string,
    roleNames: { id: any; name: any }[],
  ): Promise<any[]> {
    const userPermissions = await this.userPermissionRepository
      .createQueryBuilder('view_ray_user_permission')
      .leftJoinAndSelect('view_ray_user_permission.permission', 'permission')
      .where('view_ray_user_permission.user_id = :userId', { userId })
      .getMany();

    const roleIds = roleNames.map((role) => role.id);
    if (roleIds.length === 0) {
      return userPermissions.map((up) => up.permission);
    }

    const rolePermissions = await this.rolePermissionRepository
      .createQueryBuilder('view_ray_role_permission')
      .leftJoinAndSelect('view_ray_role_permission.permission', 'permission')
      .where('view_ray_role_permission.role_id IN (:...roleIds)', {
        roleIds,
      })
      .getMany();

    const allPermissions = [
      ...userPermissions.map((up) => up.permission),
      ...rolePermissions.map((rp) => rp.permission),
    ];

    return allPermissions;
  }

  async restore(id: string): Promise<void> {
    await this.usersRepository.restore(id);
  }

  async findByUserId(
    id: string,
    withDeleted = false, // Default value for the second parameter
  ): Promise<NullableType<User>> {
    if (!id || typeof id !== 'string') {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.findOneWithDeleted({ id }, withDeleted);
  }

  async hardDelete(id: string): Promise<void> {
    await this.usersRepository.delete(id);
  }

  /**
   * Find a single user with interaction statistics and user-specific interactions
   */
  private async findOneWithDeleted(
    where: { id?: string },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _withDeleted = false,
  ): Promise<User | null> {
    const qb = this.usersRepository.createQueryBuilder('user');

    // Apply where condition
    if (where.id) {
      qb.andWhere('user.id = :id', { id: where.id });
    }

    // Include soft-deleted if requested
    qb.withDeleted(); // Ensure soft-deleted rows are included

    const entity = await qb.getOne();

    if (!entity) {
      return null;
    }
    return UserMapper.toDomain(entity);
  }

  async findByIds(ids: User['id'][]): Promise<User[]> {
    const entities = await this.usersRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((user) => UserMapper.toDomain(user));
  }

  async findByEmail(email: User['email']): Promise<NullableType<User>> {
    if (!email) return null;

    const entity = await this.usersRepository.findOne({
      where: { email },
    });

    return entity ? UserMapper.toDomain(entity) : null;
  }

  async findBySocialIdAndProvider({
    socialId,
    provider,
  }: {
    socialId: User['socialId'];
    provider: User['provider'];
  }): Promise<NullableType<User>> {
    if (!socialId || !provider) return null;

    const entity = await this.usersRepository.findOne({
      where: { socialId, provider },
    });

    return entity ? UserMapper.toDomain(entity) : null;
  }

  async update(id: User['id'], payload: Partial<User>): Promise<User> {
    const entity = await this.usersRepository.findOne({
      where: { id: id as any },
    });

    if (!entity) {
      throw new Error('User not found');
    }

    const updatedEntity = await this.usersRepository.save(
      this.usersRepository.create(
        UserMapper.toPersistence({
          ...UserMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return UserMapper.toDomain(updatedEntity);
  }

  async remove(id: User['id']): Promise<void> {
    await this.usersRepository.softDelete(id);
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IUserFilters> | null;
    sortOptions?: ISortOptions<UserSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: User[]; meta: PaginationMetaDto }> {
    const qb = this.usersRepository.createQueryBuilder('user');

    // Include only deleted records
    qb.withDeleted().where('user.deletedAt IS NOT NULL');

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
    const countQb = this.usersRepository.createQueryBuilder('user');
    countQb.withDeleted().where('user.deletedAt IS NOT NULL');
    this.applyFilters(countQb, filterOptions);
    const total = await countQb.getCount();

    const mergedEntities = await this.mergeRawComputedColumns(entities, raw);
    const items = mergedEntities.map((e) => UserMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  /**
   * Shared helper that applies joins, filters and sorting to the provided QueryBuilder.
   */
  private applyCommonQueryOptions(
    qb: SelectQueryBuilder<UserEntity>,
    opts: {
      filterOptions?: IFilterOptions<IUserFilters> | null;
      sortOptions?: ISortOptions<UserSortField>;
      currentUserId?: string;
    },
  ) {
    const { filterOptions, sortOptions } = opts;

    this.applyFilters(qb, filterOptions);
    this.applySorting(qb, sortOptions);
  }

  /**
   * Apply common filters to query builder (tags, templates, audience, search, deleted)
   * Uses andWhere() so it works with or without existing where clauses
   */
  private applyFilters(
    qb: SelectQueryBuilder<UserEntity>,
    filterOptions?: IFilterOptions<IUserFilters> | null,
  ): void {
    // Only filter out soft-deleted records when the query builder does not
    // explicitly include deleted rows (i.e. .withDeleted() was NOT called).
    // This prevents contradictory WHERE clauses like "deletedAt IS NOT NULL AND deletedAt IS NULL"
    // when callers intentionally requested deleted records via qb.withDeleted().
    // NOTE: TypeORM sets qb.expressionMap.withDeleted when .withDeleted() is used.
    // if (!qb.expressionMap || !qb.expressionMap.withDeleted) {
    //   qb.andWhere('user.deletedAt IS NULL');
    // }

    if (filterOptions?.search) {
      const searchTerm = filterOptions.search.trim();
      qb.andWhere(
        "(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search OR CONCAT(user.firstName, ' ', user.lastName) ILIKE :search)",
        {
          search: `%${searchTerm}%`,
        },
      );
    }

    if (filterOptions?.status) {
      qb.andWhere('user.status = :status', {
        status: filterOptions.status,
      });
    }
    if (filterOptions?.mfa_enabled !== undefined) {
      if (filterOptions.mfa_enabled) {
        // Filter users who have MFA enabled (at least one device)
        qb.andWhere(
          `EXISTS (
            SELECT 1 FROM user_mfa_devices 
            WHERE user_mfa_devices.user_id = "user"."id"
          )`,
        );
      } else {
        // Filter users who don't have MFA enabled (no devices)
        qb.andWhere(
          `NOT EXISTS (
            SELECT 1 FROM user_mfa_devices 
            WHERE user_mfa_devices.user_id = "user"."id"
          )`,
        );
      }
    }

    // if (filterOptions?.tags && filterOptions.tags.length > 0) {
    //   qb.andWhere('(tags.name IN (:...tagIds) OR tags.slug IN (:...tagIds))', {
    //     tagIds: filterOptions.tags,
    //   }).distinct(true);
    // }
  }

  /**
   * Apply sorting logic to query builder
   */
  private applySorting(
    qb: SelectQueryBuilder<UserEntity>,
    sortOptions?: ISortOptions<UserSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      qb.addOrderBy(`user.${sortOptions.orderBy}`, sortOptions.order ?? 'DESC');
    } else {
      qb.addOrderBy('user.createdAt', 'DESC');
    }
  }

  /**
   * Build a count query with filters applied
   * Initializes with a base where condition to ensure proper query building
   */
  private buildCountQuery(
    filterOptions?: IFilterOptions<IUserFilters> | null,
  ): SelectQueryBuilder<UserEntity> {
    const countQb = this.usersRepository.createQueryBuilder('user');
    // Initialize with a base where to allow andWhere in filters
    countQb.where('1=1');
    this.applyFilters(countQb, filterOptions);
    return countQb;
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
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      entities.map(async (entity, _idx) => {
        const entityId = (entity as any).id;
        const roles = await this.getUserRoles(entityId);
        const departments = await this.getUserDepartments(entityId);
        // const roleNames = roles.map((role) => ({
        //   id: role.id,
        //   name: role.name,
        // })); // Convert role names to JSON objects

        const rolesCount = roles.length;
        const departmentsCount = departments.length;

        // Check if user has any MFA devices enabled
        const userDevices = await this.userMfaDevicesRepository.find({
          where: { user_id: entityId },
        });
        const mfa_enabled = userDevices.length > 0;

        // Add the user count and permissions to the entity
        return {
          ...entity,
          // roles: roleNames,
          rolesCount,
          departmentsCount,
          mfa_enabled,
        };
      }),
    );
  }
  // private mergeRawComputedColumns<T extends { id?: string }>(
  //   entities: T[],
  //   raw: any[],
  // ): T[] {
  //   const computedColumns = [];

  //   // If no raw rows, just return entities unchanged
  //   if (!raw || raw.length === 0) {
  //     return entities;
  //   }

  //   return entities.map((entity, idx) => {
  //     const entityId = (entity as any).id;

  //     // Try to find the raw row that corresponds to this entity by matching any value to the entity id.
  //     // This handles cases where joins produced multiple raw rows per entity and ordering doesn't match.
  //     let matchedRow = raw.find((r) =>
  //       Object.values(r).some((v) => v === entityId || v === String(entityId)),
  //     );

  //     // Fallback: if no match found, use raw at same index (preserve previous behavior)
  //     if (!matchedRow) {
  //       matchedRow = raw[idx] ?? {};
  //     }

  //     computedColumns.forEach((key) => {
  //       (entity as any)[key] = matchedRow[key];
  //     });
  //     // console.log('merged entity', entity);
  //     return entity;
  //   });
  // }
}
