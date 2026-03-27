import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { ClientEntity } from '../entities/client.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Client } from '../../../../domain/client';
import { ClientRepository } from '../../client.repository';
import { ClientMapper } from '../mappers/client.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IClientsFilters,
  ClientsSortField,
} from '../../../../dto/find-all-clients.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class ClientRelationalRepository implements ClientRepository {
  constructor(
    @InjectRepository(ClientEntity)
    private readonly clientRepository: Repository<ClientEntity>,
  ) {}

  async create(data: Partial<Client>): Promise<Client> {
    const persistenceModel = ClientMapper.toPersistence(data);
    const newEntity = await this.clientRepository.save(
      this.clientRepository.create(persistenceModel),
    );
    return ClientMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IClientsFilters> | null;
    sortOptions?: ISortOptions<ClientsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Client[]; meta: PaginationMetaDto }> {
    const queryBuilder = this.clientRepository.createQueryBuilder('client');

    this.applyFilters(queryBuilder, filterOptions);
    this.applySorting(queryBuilder, sortOptions);

    queryBuilder
      .skip((paginationOptions.page - 1) * paginationOptions.limit)
      .take(paginationOptions.limit);

    const [entities, totalItems] = await queryBuilder.getManyAndCount();

    const meta: PaginationMetaDto = {
      totalItems,
      totalPages: Math.ceil(totalItems / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return {
      items: entities.map((entity) => ClientMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(id: Client['id']): Promise<NullableType<Client>> {
    const entity = await this.clientRepository.findOne({
      where: { id },
    });

    return entity ? ClientMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Client['id'][]): Promise<Client[]> {
    const entities = await this.clientRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => ClientMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.clientRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Client['id'],
    payload: Partial<Client>,
  ): Promise<Client | null> {
    const entity = await this.clientRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.clientRepository.save(
      this.clientRepository.create(
        ClientMapper.toPersistence({
          ...ClientMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return ClientMapper.toDomain(updatedEntity);
  }

  async remove(id: Client['id']): Promise<void> {
    await this.clientRepository.softDelete(id);
  }

  async restore(id: Client['id']): Promise<boolean> {
    const result = await this.clientRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Client['id']): Promise<boolean> {
    const result = await this.clientRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<ClientEntity>,
    filterOptions?: IFilterOptions<IClientsFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          client.id::text ILIKE :search
          OR client.title ILIKE :search
          OR client.slug ILIKE :search
          OR COALESCE(client.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`client.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`client.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.companyName) {
      queryBuilder.andWhere(`client.companyName ILIKE :companyName`, {
        companyName: `%${filterOptions.companyName}%`,
      });
    }

    if (filterOptions.contactEmail) {
      queryBuilder.andWhere(`client.contactEmail ILIKE :contactEmail`, {
        contactEmail: `%${filterOptions.contactEmail}%`,
      });
    }

    if (filterOptions.contactPhone) {
      queryBuilder.andWhere(`client.contactPhone ILIKE :contactPhone`, {
        contactPhone: `%${filterOptions.contactPhone}%`,
      });
    }

    if (filterOptions.address) {
      queryBuilder.andWhere(`client.address ILIKE :address`, {
        address: `%${filterOptions.address}%`,
      });
    }

    if (filterOptions.status !== undefined) {
      queryBuilder.andWhere(`client.status = :status`, {
        status: filterOptions.status,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<ClientEntity>,
    sortOptions?: ISortOptions<ClientsSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `client.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('client.createdAt', 'DESC');
  }
}
