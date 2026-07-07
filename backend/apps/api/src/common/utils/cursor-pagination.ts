import { SelectQueryBuilder, ObjectLiteral } from 'typeorm';

export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
  order?: 'ASC' | 'DESC';
  sortField?: string;
}

export interface CursorPaginatedResult<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function cursorPaginate<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  params: CursorPaginationParams,
): Promise<CursorPaginatedResult<T>> {
  const limit = Math.max(1, Math.min(params.limit, 100));
  const sortField = params.sortField || 'createdAt';
  const order = params.order || 'DESC';

  if (params.cursor) {
    const decoded = Buffer.from(params.cursor, 'base64url').toString('utf-8');
    let cursorDate: string, cursorId: string;
    try {
      const parsed = JSON.parse(decoded);
      cursorDate = parsed.timestamp;
      cursorId = parsed.id;
    } catch {
      throw new Error('Invalid cursor format');
    }

    const op = order === 'ASC' ? '>' : '<';
    qb.andWhere(
      `(entity.${sortField}, entity.id) ${op} (:cursorDate, :cursorId)`,
      { cursorDate, cursorId },
    );
  }

  qb.orderBy(`entity.${sortField}`, order)
    .addOrderBy('entity.id', order)
    .take(limit + 1);

  const data = await qb.getMany();
  const hasMore = data.length > limit;
  if (hasMore) data.pop();

  let nextCursor: string | null = null;
  if (hasMore && data.length > 0) {
    const last = data[data.length - 1] as Record<string, unknown>;
    nextCursor = Buffer.from(JSON.stringify({
      timestamp: (last[sortField] instanceof Date ? (last[sortField] as Date).toISOString() : String(last[sortField] ?? '')),
      id: last.id,
    })).toString('base64url');
  }

  return { data, nextCursor, hasMore };
}
