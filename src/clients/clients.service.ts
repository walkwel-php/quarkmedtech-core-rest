import {
  // common
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ClientRepository } from './infrastructure/persistence/client.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Client } from './domain/client';
import { User } from '../users/domain/user';
import { IClientsFilters, ClientsSortField } from './dto/find-all-clients.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class ClientsService {
  constructor(
    // Dependencies here
    private readonly clientRepository: ClientRepository,
  ) {}

  async create(createClientDto: CreateClientDto, user: User): Promise<Client> {
    void user;

    const requestedSlug = createClientDto.slug?.trim();
    const slugSource = requestedSlug || createClientDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.clientRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />

    return this.clientRepository.create({
      ...(createClientDto as Partial<Client>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      status: createClientDto.status,

      address: createClientDto.address,

      contactPhone: createClientDto.contactPhone,

      contactEmail: createClientDto.contactEmail,

      companyName: createClientDto.companyName,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IClientsFilters> | null;
    sortOptions?: ISortOptions<ClientsSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Client[]; meta: PaginationMetaDto }> {
    return this.clientRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Client['id']) {
    return this.clientRepository.findById(id);
  }

  findByIds(ids: Client['id'][]) {
    return this.clientRepository.findByIds(ids);
  }

  async update(
    id: Client['id'],
    updateClientDto: UpdateClientDto,
  ): Promise<Client> {
    const current = await this.clientRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Client not found');
    }

    const updated = await this.clientRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      status: updateClientDto.status,

      address: updateClientDto.address,

      contactPhone: updateClientDto.contactPhone,

      contactEmail: updateClientDto.contactEmail,

      companyName: updateClientDto.companyName,

      ...updateClientDto,
    });

    if (!updated) {
      throw new NotFoundException('Client not found');
    }

    return updated;
  }

  async remove(id: Client['id']): Promise<void> {
    const existing = await this.clientRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Client not found');
    }

    await this.clientRepository.remove(id);
  }

  async restore(id: Client['id']): Promise<boolean> {
    return this.clientRepository.restore(id);
  }

  async hardDelete(id: Client['id']): Promise<boolean> {
    return this.clientRepository.hardDelete(id);
  }
}
