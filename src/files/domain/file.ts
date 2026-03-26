import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import { Allow } from 'class-validator';
import { AppConfig } from '../../config/app-config.type';
import appConfig from '../../config/app.config';
import { FileConfig, FileDriver } from '../config/file-config.type';
import fileConfig from '../config/file.config';
import { FileStatus } from '../file.enum';

export class FileType {
  @ApiProperty({
    type: String,
    example: 'cbcfa8b8-3a25-4adb-a9c6-e325f0d0f3ae',
  })
  @Allow()
  id: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/path/to/file.jpg',
  })
  @Transform(
    ({ value }) => {
      if ((fileConfig() as FileConfig).driver === FileDriver.LOCAL) {
        return (appConfig() as AppConfig).backendDomain + value;
      } else if (
        [FileDriver.S3_PRESIGNED, FileDriver.S3].includes(
          (fileConfig() as FileConfig).driver,
        )
      ) {
        const s3 = new S3Client({
          region: (fileConfig() as FileConfig).awsS3Region ?? '',
          credentials: {
            accessKeyId: (fileConfig() as FileConfig).accessKeyId ?? '',
            secretAccessKey: (fileConfig() as FileConfig).secretAccessKey ?? '',
          },
        });

        const command = new GetObjectCommand({
          Bucket: (fileConfig() as FileConfig).awsDefaultS3Bucket ?? '',
          Key: value,
        });

        return getSignedUrl(s3, command, { expiresIn: 3600 });
      }

      return value;
    },
    {
      toPlainOnly: true,
    },
  )
  path: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/path/to/file.jpg',
    description: 'Accessible URL for the file',
  })
  @Expose({ toPlainOnly: true })
  url?: string;

  @ApiProperty({
    type: String,
    example: 'image/jpeg',
    description: 'MIME type of the file',
  })
  @Expose({ toPlainOnly: true })
  type?: string;

  @ApiProperty({
    type: String,
    example: '1.2 MB',
    description: 'Human readable file size',
  })
  @Expose({ toPlainOnly: true })
  size?: string;

  @ApiProperty({
    type: String,
    example: 'drawing-01.jpg',
    description: 'Original file name',
  })
  @Expose({ toPlainOnly: true })
  name?: string;

  @ApiProperty({
    type: String,
    example: '2024-01-27T10:30:00Z',
    description: 'File creation timestamp',
  })
  @Expose({ toPlainOnly: true })
  createdAt?: string;

  @Exclude()
  status: FileStatus;
}
