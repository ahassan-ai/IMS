import { LocalStorageStrategy, StorageService } from './index';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('StorageService', () => {
  let service: StorageService;
  let tempDir: string;

  beforeEach(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ims-storage-test-'));
    const configService = {
      get: (key: string, defaultValue: string) => {
        if (key === 'STORAGE_PATH') return tempDir;
        if (key === 'STORAGE_URL') return '/uploads';
        return defaultValue;
      },
    } as unknown as ConfigService;

    const strategy = new LocalStorageStrategy(configService);
    service = new StorageService(strategy);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('should save a file and return metadata', async () => {
    const file = {
      originalname: 'test-file.pdf',
      buffer: Buffer.from('test content'),
      mimetype: 'application/pdf',
      size: 12,
    };

    const result = await service.save(file);

    expect(result.filename).toContain('test-file.pdf');
    expect(result.url).toContain('test-file.pdf');
    expect(result.size).toBe(12);
    expect(result.mimetype).toBe('application/pdf');
    expect(fs.existsSync(result.path)).toBe(true);
  });

  it('should delete a file', async () => {
    const file = {
      originalname: 'delete-me.txt',
      buffer: Buffer.from('content'),
      mimetype: 'text/plain',
      size: 7,
    };

    const saved = await service.save(file);
    expect(fs.existsSync(saved.path)).toBe(true);

    await service.delete(saved.path);
    expect(fs.existsSync(saved.path)).toBe(false);
  });

  it('should generate URL from file path', async () => {
    const filePath = path.join(tempDir, 'sample.txt');
    fs.writeFileSync(filePath, 'hello');

    const url = service.getUrl(filePath);

    expect(url).toBe('/uploads/sample.txt');
  });
});
