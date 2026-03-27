import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { faker } from '@faker-js/faker';
import { Repository } from 'typeorm';
import { InventoryitemEntity } from '../../../../inventoryitems/infrastructure/persistence/relational/entities/inventoryitem.entity';

@Injectable()
export class InventoryitemSeedService {
  constructor(
    @InjectRepository(InventoryitemEntity)
    private repository: Repository<InventoryitemEntity>,
  ) {}

  async run() {
    const count = await this.repository.count();

    if (count > 0) {
      return;
    }

    const items = Array.from({ length: 10 }, () => {
      const title = faker.commerce.productName();
      return this.repository.create({
        title,
        slug: `${faker.helpers.slugify(title).toLowerCase()}-${faker.string.alphanumeric(6).toLowerCase()}`,
        description: faker.company.catchPhrase(),
        deletedAt: null,
      });
    });

    await this.repository.save(items);
  }
}
