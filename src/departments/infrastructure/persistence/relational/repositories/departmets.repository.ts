import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { DepartmetsEntity } from '../entities/departmets.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Departmets } from '../../../../domain/departmets';
import { DepartmetsRepository } from '../../departmets.repository';
import { DepartmetsMapper } from '../mappers/departmets.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import {
  IFilterOptions,
  ISortOptions,
} from 'src/utils/types/pagination-options';
import {
  IDepartmentFilters,
  DepartmentSortField,
} from 'src/departments/dto/departmet-filter-options.dto';
import { PaginationMetaDto } from 'src/utils/dto/pagination-response.dto';
import { UserAssignedDepartmentEntity } from 'src/granular-permissions/infrastructure/persistence/relational/entities/user-assigned-department.entity';
import { UserEntity } from 'src/users/infrastructure/persistence/relational/entities/user.entity';

@Injectable()
export class DepartmetsRelationalRepository implements DepartmetsRepository {
  constructor(
    @InjectRepository(DepartmetsEntity)
    private readonly departmetsRepository: Repository<DepartmetsEntity>,

    @InjectRepository(UserAssignedDepartmentEntity)
    private readonly userAssignedDepartmentRepository: Repository<UserAssignedDepartmentEntity>,

    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async create(data: Departmets): Promise<Departmets> {
    const persistenceModel = DepartmetsMapper.toPersistence(data);
    const newEntity = await this.departmetsRepository.save(
      this.departmetsRepository.create(persistenceModel),
    );
    return DepartmetsMapper.toDomain(newEntity);
  }

  async update(id: string, payload: Partial<Departmets>): Promise<Departmets> {
    const safePayload = { ...payload } as any;

    if (safePayload.template && safePayload.template.description === null)
      safePayload.template.description = undefined;

    // Convert the domain payload to persistence model
    const persistencePayload = DepartmetsMapper.toPersistence(
      safePayload as Departmets,
    );

    const departmet = await this.departmetsRepository.preload({
      ...persistencePayload,
      id, // Ensure we're updating the correct entity
    } as any);

    if (!departmet) throw new NotFoundException('Departmet not found');
    const updated = await this.departmetsRepository.save(departmet);
    return DepartmetsMapper.toDomain(updated);
  }

  async remove(id: Departmets['id']): Promise<void> {
    await this.departmetsRepository.softDelete(id);
  }

  async restore(id: string): Promise<void> {
    await this.departmetsRepository.restore(id);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDepartmentFilters> | null;
    sortOptions?: ISortOptions<DepartmentSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: Departmets[]; meta: PaginationMetaDto }> {
    const qb = this.departmetsRepository.createQueryBuilder('departmet');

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
    const total = await countQb.getCount();

    // Merge computed columns from raw into entities
    const mergedEntities = await this.mergeRawComputedColumns(entities, raw);

    const items = mergedEntities.map((e) => DepartmetsMapper.toDomain(e));

    // const counts = items.reduce(
    //   (acc, item) => {
    //     if (item.status === 'ACTIVE') acc.ACTIVE++;
    //     else if (item.status === 'INACTIVE') acc.INACTIVE++;
    //     return acc;
    //   },
    //   { ACTIVE: 0, INACTIVE: 0 },
    // );

    const meta = {
      // totalActiveDepartments: counts.ACTIVE,
      // totalInactiveDepartments: counts.INACTIVE,
      // totalEmployees: items.reduce(
      //   (acc, item) => acc + (item.userCount || 0),
      //   0,
      // ),
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDepartmentFilters> | null;
    sortOptions?: ISortOptions<DepartmentSortField>;
    paginationOptions: { page: number; limit: number };
    currentUserId?: string;
  }): Promise<{ items: Departmets[]; meta: PaginationMetaDto }> {
    const qb = this.departmetsRepository.createQueryBuilder('departmet');

    // Include only deleted records
    qb.withDeleted().where('departmet.deletedAt IS NOT NULL');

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
    const countQb = this.departmetsRepository.createQueryBuilder('departmet');
    countQb.withDeleted().where('departmet.deletedAt IS NOT NULL');
    this.applyFilters(countQb, filterOptions);
    const total = await countQb.getCount();

    const mergedEntities = await this.mergeRawComputedColumns(entities, raw);
    const items = mergedEntities.map((e) => DepartmetsMapper.toDomain(e));

    const meta = {
      totalItems: total,
      totalPages: Math.ceil(total / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return { items, meta };
  }

  async createDepartmet(data: Departmets): Promise<DepartmetsEntity> {
    const persistenceModel = DepartmetsMapper.toPersistence(data);
    const newEntity = this.departmetsRepository.create(persistenceModel);
    return this.departmetsRepository.save(newEntity);
  }

  async removeDepartmet(id: string): Promise<void> {
    const entity = await this.departmetsRepository.findOne({ where: { id } });
    if (!entity) {
      throw new Error('Record not found');
    }
    await this.departmetsRepository.remove(entity);
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<DepartmetsEntity[]> {
    return this.departmetsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async updateDepartmet(
    id: string,
    payload: Partial<DepartmetsEntity>,
  ): Promise<DepartmetsEntity | null> {
    const entity = await this.departmetsRepository.findOne({ where: { id } });
    if (!entity) {
      throw new Error('Record not found');
    }
    const updatedEntity = await this.departmetsRepository.save({
      ...entity,
      ...payload,
    });
    return updatedEntity;
  }

  async findAll(): Promise<{
    totalEmployeesCount: number;
    totalActiveDepartment: number;
    totalInActiveDepartment: number;
  }> {
    const totalEmployeesCount = await this.userAssignedDepartmentRepository
      .createQueryBuilder('view_ray_user_department')
      .getCount();

    const totalActiveDepartment = await this.departmetsRepository
      .createQueryBuilder('departmet')
      .where('departmet.status = :status', { status: 'ACTIVE' })
      .getCount();

    const totalInActiveDepartment = await this.departmetsRepository
      .createQueryBuilder('departmet')
      .where('departmet.status = :status', { status: 'INACTIVE' })
      .getCount();
    return {
      totalEmployeesCount,
      totalActiveDepartment,
      totalInActiveDepartment,
    };
  }

  async findById(
    id: string,
    withDeleted = false, // Default value for the second parameter
  ): Promise<NullableType<Departmets>> {
    return this.findOneWithDeleted({ id }, withDeleted);
  }

  async findByName(name: string): Promise<NullableType<Departmets>> {
    const entity = await this.departmetsRepository
      .createQueryBuilder('departmet')
      .withDeleted()
      .where('departmet.name = :name', { name })
      .getOne();
    if (!entity) {
      return null;
    }
    return DepartmetsMapper.toDomain(entity);
  }

  async hardDelete(id: string): Promise<void> {
    await this.departmetsRepository.delete(id);
  }

  /**
   * Find a single department with interaction statistics and user-specific interactions
   */
  private async findOneWithDeleted(
    where: { id?: string },
    _withDeleted = false,
  ): Promise<Departmets | null> {
    const qb = this.departmetsRepository.createQueryBuilder('departmets');

    // Apply where condition
    if (where.id) {
      qb.andWhere('departmets.id = :id', { id: where.id });
    }

    // Include soft-deleted if requested
    if (_withDeleted) {
      qb.withDeleted();
    }
    const entity = await qb.getOne();

    if (!entity) {
      return null;
    }
    return DepartmetsMapper.toDomain(entity);
  }

  /**
   * Shared helper that applies joins, filters and sorting to the provided QueryBuilder.
   */
  private applyCommonQueryOptions(
    qb: SelectQueryBuilder<DepartmetsEntity>,
    opts: {
      filterOptions?: IFilterOptions<IDepartmentFilters> | null;
      sortOptions?: ISortOptions<DepartmentSortField>;
      currentUserId?: string;
    },
  ) {
    const { filterOptions, sortOptions } = opts;

    // Add LEFT JOIN for manager user for search functionality
    if (filterOptions?.search) {
      qb.leftJoin(
        'user',
        'managerUser',
        'managerUser.id = CAST(departmet.manager AS UUID)',
      );
      qb.addSelect(['managerUser.firstName', 'managerUser.lastName']);
    }

    this.applyFilters(qb, filterOptions);
    this.applySorting(qb, sortOptions);
  }

  /**
   * Apply common filters to query builder (tags, templates, audience, search, deleted)
   * Uses andWhere() so it works with or without existing where clauses
   */
  private applyFilters(
    qb: SelectQueryBuilder<DepartmetsEntity>,
    filterOptions?: IFilterOptions<IDepartmentFilters> | null,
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
      qb.andWhere(
        '(departmet.name ILIKE :search OR departmet.dept_id ILIKE :search OR managerUser.firstName ILIKE :search OR managerUser.lastName ILIKE :search)',
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions?.status) {
      qb.andWhere('departmet.status = :status', {
        status: filterOptions.status,
      });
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
    qb: SelectQueryBuilder<DepartmetsEntity>,
    sortOptions?: ISortOptions<DepartmentSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      qb.addOrderBy(
        `departmet.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
    } else {
      qb.addOrderBy('departmet.createdAt', 'DESC');
    }
  }

  /**
   * Build a count query with filters applied
   * Initializes with a base where condition to ensure proper query building
   */
  private buildCountQuery(
    filterOptions?: IFilterOptions<IDepartmentFilters> | null,
  ): SelectQueryBuilder<DepartmetsEntity> {
    const countQb = this.departmetsRepository.createQueryBuilder('departmet');
    // Initialize with a base where to allow andWhere in filters
    countQb.where('1=1');

    // Add LEFT JOIN for manager if search is being used
    if (filterOptions?.search) {
      countQb.leftJoin(
        'user',
        'managerUser',
        'managerUser.id = CAST(departmet.manager AS UUID)',
      );
    }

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

        // Fetch users assigned to this department
        const userAssignments = await this.userAssignedDepartmentRepository
          .createQueryBuilder('view_ray_user_department')
          .leftJoinAndSelect('view_ray_user_department.user', 'user')
          .where('view_ray_user_department.department_id = :departmentId', {
            departmentId: entityId,
          })
          .getMany();

        // Map to user objects with only necessary fields
        const users = userAssignments.map((assignment) => ({
          id: assignment.user.id,
          firstName: assignment.user.firstName,
          lastName: assignment.user.lastName,
          email: assignment.user.email,
        }));

        const userCount = users.length;

        // Load manager details if manager ID exists
        let managerObject: any = null;
        const managerValue = (entity as any).manager;

        if (managerValue && typeof managerValue === 'string') {
          // Check if it's a valid UUID format before querying
          const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

          if (uuidRegex.test(managerValue)) {
            const manager = await this.usersRepository.findOne({
              where: { id: managerValue },
            });

            if (manager) {
              managerObject = {
                id: manager.id,
                firstName: manager.firstName,
                lastName: manager.lastName,
                email: manager.email,
              };
            }
          }
        }

        // Add the user count, users array, and manager info to the entity
        return {
          ...entity,
          userCount,
          users,
          managerObject,
        } as T & { userCount: number; users: any[]; managerObject: any };
      }),
    );
  }
}
