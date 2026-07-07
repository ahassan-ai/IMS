import { Repository, DeepPartial, ObjectLiteral } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

const DEFAULT_SKIP_KEYS = new Set(['id', 'createdAt', 'updatedAt', 'deletedAt', 'createdById', 'updatedById']);

export async function duplicateEntity<T extends ObjectLiteral>(
  repository: Repository<T>,
  id: string,
  modifyFn?: (clone: Record<string, unknown>, original: T) => Record<string, unknown> | Promise<Record<string, unknown>>,
  skipKeys?: string[],
): Promise<T> {
  const original = await repository.findOne({
    where: { id } as any,
  });

  if (!original) {
    throw new NotFoundException('Entity not found');
  }

  const clone: Record<string, unknown> = {};
  const originalRecord = original as unknown as Record<string, unknown>;
  const localSkipKeys = new Set([...DEFAULT_SKIP_KEYS, ...(skipKeys || [])]);

  for (const key of Object.keys(originalRecord)) {
    const value = originalRecord[key];
    if (localSkipKeys.has(key)) continue;
    if (key.endsWith('Id') && value === null) continue;
    if (typeof value === 'string' && (key === 'name' || key === 'title' || key === 'code')) {
      clone[key] = `${value} (Copy)`;
    } else if (key.endsWith('Id')) {
      clone[key] = value;
    } else if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      clone[key] = value;
    }
  }

  const finalClone = modifyFn ? await modifyFn(clone, original) : clone;
  const entity = repository.create(finalClone as unknown as DeepPartial<T>);
  return repository.save(entity);
}
