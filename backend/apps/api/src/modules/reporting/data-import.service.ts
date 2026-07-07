import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as path from 'path';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const ENTITY_TABLE_MAP: Record<string, { table: string; label: string }> = {
  audits: { table: 'audits', label: 'Audits' },
  findings: { table: 'findings', label: 'Findings' },
  ncrs: { table: 'ncrs', label: 'NCRs' },
  capa_records: { table: 'capa_records', label: 'CAPA Records' },
  capa_actions: { table: 'capa_actions', label: 'CAPA Actions' },
  risks: { table: 'risks', label: 'Risks' },
  opportunities: { table: 'opportunities', label: 'Opportunities' },
  compliance_obligations: { table: 'compliance_obligations', label: 'Compliance Obligations' },
  documents: { table: 'documents', label: 'Documents' },
  departments: { table: 'departments', label: 'Departments' },
  users: { table: 'users', label: 'Users' },
  roles: { table: 'roles', label: 'Roles' },
  projects: { table: 'projects', label: 'Projects' },
  checklists: { table: 'checklist_templates', label: 'Checklist Templates' },
  auditors: { table: 'auditors', label: 'Auditors' },
  audit_programs: { table: 'audit_programs', label: 'Audit Programs' },
  iso_standards: { table: 'iso_standards', label: 'ISO Standards' },
  iso_clauses: { table: 'iso_clauses', label: 'ISO Clauses' },
  knowledge_articles: { table: 'knowledge_articles', label: 'Knowledge Articles' },
  organization_certificates: { table: 'organization_certificates', label: 'Organization Certificates' },
  organizations: { table: 'organizations', label: 'Organizations' },
  sites: { table: 'sites', label: 'Sites' },
};

@Injectable()
export class DataImportService {
  private readonly logger = new Logger(DataImportService.name);

  constructor(
    @InjectDataSource() private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {}

  async importEntityData(entityType: string, file: Express.Multer.File, userId?: string): Promise<{ success: boolean; message: string; count?: number }> {
    const entityConfig = ENTITY_TABLE_MAP[entityType];
    if (!entityConfig) {
      throw new BadRequestException(`Unknown entity type: ${entityType}. Supported types: ${Object.keys(ENTITY_TABLE_MAP).join(', ')}`);
    }

    const content = file.buffer.toString('utf-8');
    const lines = content.split('\n').filter(line => line.trim().length > 0);

    if (lines.length < 2) {
      throw new BadRequestException('File must contain a header row and at least one data row');
    }

    const headerLine = lines[0].replace(/^\uFEFF/, '').trim();
    let headers: string[] = [];
    const rows: string[][] = [];
    const ext = path.extname(file.originalname).toLowerCase();

    if (ext === '.csv') {
      headers = this.parseCsvLine(headerLine);
      for (let i = 1; i < lines.length; i++) {
        rows.push(this.parseCsvLine(lines[i]));
      }
    } else if (ext === '.xlsx' || ext === '.xls') {
      try {
        const { default: ExcelJS } = await import('exceljs');
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.load(file.buffer as any);
        const ws = wb.worksheets[0];
        if (!ws) throw new BadRequestException('Excel file has no worksheets');

        const rowValues: string[][] = [];
        ws.eachRow((row: any, _rowNumber: number) => {
          const vals = (row.values || []).slice(1).map((v: unknown) => String(v ?? ''));
          rowValues.push(vals);
        });

        if (rowValues.length < 2) {
          throw new BadRequestException('Excel file must contain a header row and at least one data row');
        }

        headers = rowValues[0];
        for (let i = 1; i < rowValues.length; i++) {
          rows.push(rowValues[i]);
        }
      } catch (err: unknown) {
        if (err instanceof BadRequestException) throw err;
        throw new BadRequestException(`Failed to parse Excel file: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      throw new BadRequestException('Unsupported file format. Please upload CSV or Excel (.xlsx) files');
    }

    if (rows.length === 0) {
      return { success: true, message: 'No data rows found in file', count: 0 };
    }

    const tableName = entityConfig.table;

    const dbColumns = await this.dataSource.query(
      `SELECT column_name, udt_name FROM information_schema.columns WHERE table_name = $1`,
      [tableName],
    );
    const columnMeta = new Map<string, string>(
      dbColumns.map((r: Record<string, unknown>) => [r.column_name as string, r.udt_name as string]),
    );
    const normalize = (s: string) => s.replace(/\s+/g, '').toLowerCase();
    const normColumnMeta = new Map<string, string>(
      dbColumns.map((r: Record<string, unknown>) => [normalize(r.column_name as string), r.column_name as string]),
    );

    const badHeaders = headers.filter(h => !normColumnMeta.has(normalize(h.trim())));
    if (badHeaders.length > 0) {
      return {
        success: false,
        message: `Unknown column(s): ${badHeaders.join(', ')}. Valid columns: ${Array.from(columnMeta.keys()).join(', ')}`,
        count: 0,
      };
    }

    const actualColumns = headers.map(h => normColumnMeta.get(normalize(h.trim()))!);
    const columnNames = actualColumns.map(c => `"${c}"`).join(', ');
    const placeholders = headers.map((_, i) => `$${i + 1}`).join(', ');
    const insertSql = `INSERT INTO "${tableName}" (${columnNames}) VALUES (${placeholders})`;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    let inserted = 0;
    let errors = 0;
    let firstError: string | null = null;

    for (const row of rows) {
      try {
        const params = headers.map((_, i) => {
          const val = row[i];
          if (val === '' || val == null) return null;
          const colType = columnMeta.get(actualColumns[i]);
          if (colType === 'uuid' && !uuidRegex.test(val)) return null;
          return val;
        });
        await this.dataSource.query(insertSql, params);
        inserted++;
      } catch (err) {
        const msg = (err as Error).message;
        this.logger.warn(`Import row ${inserted + errors + 1} failed: ${msg}`);
        if (firstError === null) firstError = msg;
        errors++;
      }
    }

    this.auditTrailService.log({
      action: 'data.imported',
      entityType: 'data_import',
      entityId: entityType,
      metadata: { entityType, rowCount: inserted },
      userId,
    }).catch(err => this.logger.warn(`Audit log failed: ${err.message}`));

    if (inserted === 0) {
      return {
        success: false,
        message: `Failed to import any rows. ${errors} rows had errors. ${firstError ? `First error: ${firstError}` : 'Check column names match the template.'}`,
        count: 0,
      };
    }

    return {
      success: true,
      message: `Imported ${inserted} row${inserted > 1 ? 's' : ''}${errors > 0 ? `. ${errors} row${errors > 1 ? 's' : ''} failed.` : ''}`,
      count: inserted,
    };
  }

  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }
}
