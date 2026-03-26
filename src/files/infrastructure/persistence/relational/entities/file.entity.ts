import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';
import { FileStatus } from '../../../../file.enum';

@Entity({ name: 'file' })
export class FileEntity extends EntityRelationalHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  path: string;

  @Column({ type: 'enum', enum: FileStatus, default: FileStatus.TEMPORARY })
  status: FileStatus;

  // Non-persisted field for response only
  type?: string;

  url?: string;

  size?: string;

  name?: string;

  createdAt?: string;
}
