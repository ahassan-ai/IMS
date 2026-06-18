import { Module, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

export interface StorageFile {
  originalname: string;
  buffer: Buffer;
  mimetype: string;
  size: number;
}

export interface StoredFile {
  filename: string;
  path: string;
  url: string;
  size: number;
  mimetype: string;
}

export interface StorageStrategy {
  save(file: StorageFile): Promise<StoredFile>;
  delete(filePath: string): Promise<void>;
  getUrl(filePath: string): string;
}

@Injectable()
export class LocalStorageStrategy implements StorageStrategy {
  private readonly basePath: string;
  private readonly baseUrl: string;

  constructor(configService: ConfigService) {
    this.basePath = configService.get<string>('STORAGE_PATH', './uploads');
    this.baseUrl = configService.get<string>('STORAGE_URL', '/uploads');
    if (!fs.existsSync(this.basePath)) {
      fs.mkdirSync(this.basePath, { recursive: true });
    }
  }

  async save(file: StorageFile): Promise<StoredFile> {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filename = `${timestamp}_${safeName}`;
    const filePath = path.join(this.basePath, filename);

    await fs.promises.writeFile(filePath, file.buffer);

    return {
      filename,
      path: filePath,
      url: `${this.baseUrl}/${filename}`,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  async delete(filePath: string): Promise<void> {
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  }

  getUrl(filePath: string): string {
    const relative = path.relative(this.basePath, filePath);
    return `${this.baseUrl}/${relative.replace(/\\/g, '/')}`;
  }
}

@Injectable()
export class StorageService {
  constructor(public readonly strategy: StorageStrategy) {}

  save(file: StorageFile): Promise<StoredFile> {
    return this.strategy.save(file);
  }

  delete(filePath: string): Promise<void> {
    return this.strategy.delete(filePath);
  }

  getUrl(filePath: string): string {
    return this.strategy.getUrl(filePath);
  }
}

@Module({
  providers: [
    LocalStorageStrategy,
    {
      provide: StorageService,
      useFactory: (strategy: LocalStorageStrategy) => new StorageService(strategy),
      inject: [LocalStorageStrategy],
    },
  ],
  exports: [StorageService, LocalStorageStrategy],
})
export class StorageModule {}
