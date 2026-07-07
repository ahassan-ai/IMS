import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';
import { ReportDefinition } from './entities/report-definition.entity';
import { ReportExecution } from './entities/report-execution.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const ENTITY_FIELD_MAP: Record<string, { table: string; fields: Record<string, string> }> = {
  audits: {
    table: 'audits',
    fields: {
      auditNumber: 'auditNumber', title: 'title', auditType: 'auditType', status: 'status',
      scope: 'scope', objectives: 'objectives', startDate: 'startDate', endDate: 'endDate',
      riskLevel: 'riskLevel', createdAt: 'createdAt', updatedAt: 'updatedAt',
    },
  },
  findings: {
    table: 'findings',
    fields: {
      findingNumber: 'findingNumber', description: 'description', evidence: 'evidence',
      severity: 'severity', status: 'status', dueDate: 'dueDate', createdAt: 'createdAt',
    },
  },
  ncrs: {
    table: 'ncrs',
    fields: {
      ncrNumber: 'ncrNumber', description: 'description', riskLevel: 'riskLevel',
      status: 'status', rootCause: 'rootCause', dueDate: 'dueDate', openedDate: 'openedDate',
      closedDate: 'closedDate', createdAt: 'createdAt',
    },
  },
  capa_records: {
    table: 'capa_records',
    fields: {
      capaNumber: 'capaNumber', title: 'title', type: 'type', description: 'description',
      rootCauseDescription: 'rootCauseDescription', actionPlan: 'actionPlan',
      status: 'status', dueDate: 'dueDate', effectivenessRating: 'effectivenessRating',
      createdAt: 'createdAt',
    },
  },
  risks: {
    table: 'risks',
    fields: {
      riskNumber: 'riskNumber', title: 'title', description: 'description',
      riskCategory: 'riskCategory', likelihood: 'likelihood', impact: 'impact',
      riskLevel: 'riskLevel', treatmentStrategy: 'treatmentStrategy', status: 'status',
      createdAt: 'createdAt',
    },
  },
  documents: {
    table: 'documents',
    fields: {
      documentNumber: 'documentNumber', code: 'code', title: 'title', type: 'type',
      status: 'status', currentVersion: 'currentVersion', issueDate: 'issueDate',
      format: 'format', language: 'language', createdAt: 'createdAt',
    },
  },
  opportunities: {
    table: 'opportunities',
    fields: {
      opportunityNumber: 'opportunityNumber', title: 'title', description: 'description',
      sourceType: 'sourceType', potentialBenefit: 'potentialBenefit', actionPlan: 'actionPlan',
      status: 'status', createdAt: 'createdAt',
    },
  },
  compliance_obligations: {
    table: 'compliance_obligations',
    fields: {
      obligationNumber: 'obligationNumber', title: 'title', description: 'description',
      regulatoryBody: 'regulatoryBody', complianceStatus: 'complianceStatus',
      status: 'status', dueDate: 'dueDate', createdAt: 'createdAt',
    },
  },
};

@Injectable()
export class ReportGenerationService {
  private readonly logger = new Logger(ReportGenerationService.name);
  private readonly exportDir: string;

  constructor(
    @InjectRepository(ReportDefinition)
    private defRepo: Repository<ReportDefinition>,
    @InjectRepository(ReportExecution)
    private executionRepo: Repository<ReportExecution>,
    private dataSource: DataSource,
    private configService: ConfigService,
    private auditTrailService: AuditTrailService,
  ) {
    this.exportDir = this.configService.get<string>('REPORT_EXPORT_DIR', './exports');
    if (!fs.existsSync(this.exportDir)) {
      fs.mkdirSync(this.exportDir, { recursive: true });
    }
  }

  private formatHeader(key: string): string {
    return key
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([0-9])([A-Z])/g, '$1 $2')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/^(Is|Has|Can)\s+/, '');
  }

  async generateReport(reportDefId: string, format = 'pdf', requestedById?: string): Promise<ReportExecution> {
    const def = await this.defRepo.findOne({ where: { id: reportDefId } });
    if (!def) throw new NotFoundException(`Report definition ${reportDefId} not found`);

    const execution = this.executionRepo.create({
      reportDefId, format, status: 'running', startedAt: new Date(), requestedById,
    });
    const saved = await this.executionRepo.save(execution);

    try {
      const data = await this.fetchReportData(def);
      const filePath = await this.writeFile(def, data, format);
      const stats = fs.statSync(filePath);
      saved.status = 'completed';
      saved.filePath = filePath;
      saved.fileSize = stats.size;
      saved.completedAt = new Date();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      saved.status = 'failed';
      saved.error = errorMessage;
      saved.completedAt = new Date();
      this.logger.error(`Report generation failed: ${errorMessage}`);
    }

    const result = await this.executionRepo.save(saved);
    await this.auditTrailService.log({
      entityType: 'report_execution',
      entityId: result.id,
      action: 'report.generated',
      userId: requestedById,
      metadata: { definitionId: reportDefId, format },
    });
    return result;
  }

  private sanitizeColumn(col: string, entityConfig: typeof ENTITY_FIELD_MAP[string]): string {
    const allowed = entityConfig.fields[col];
    if (!allowed) {
      throw new BadRequestException(`Invalid column: ${col}`);
    }
    return allowed;
  }

  private async fetchReportData(def: ReportDefinition): Promise<Record<string, unknown>[]> {
    const entityConfig = ENTITY_FIELD_MAP[def.entityType];
    if (!entityConfig) throw new BadRequestException(`Unknown entity type: ${def.entityType}`);

    const allowedFields = new Set(Object.values(entityConfig.fields));
    const selectedFields = def.fields.length > 0
      ? def.fields.map(f => {
          const col = this.sanitizeColumn(f.key, entityConfig);
          return `"${col}" as "${f.key.replace(/[^a-zA-Z0-9_]/g, '')}"`;
        })
      : ['*'];

    const whereClauses: string[] = [];
    const params: unknown[] = [];
    if (def.filters) {
      for (const filter of def.filters) {
        const col = this.sanitizeColumn(filter.field, entityConfig);
        if (filter.operator === 'eq') { params.push(filter.value); whereClauses.push(`"${col}" = $${params.length}`); }
        else if (filter.operator === 'neq') { params.push(filter.value); whereClauses.push(`"${col}" != $${params.length}`); }
        else if (filter.operator === 'contains') { params.push(`%${filter.value}%`); whereClauses.push(`"${col}"::text ILIKE $${params.length}`); }
        else if (filter.operator === 'gte') { params.push(filter.value); whereClauses.push(`"${col}" >= $${params.length}`); }
        else if (filter.operator === 'lte') { params.push(filter.value); whereClauses.push(`"${col}" <= $${params.length}`); }
      }
    }

    const sortCol = def.sortBy ? this.sanitizeColumn(def.sortBy, entityConfig) : null;
    const sortOrder = def.sortOrder === 'ASC' ? 'ASC' : 'DESC';
    const orderBy = sortCol ? `"${sortCol}" ${sortOrder}` : '"createdAt" DESC';
    const where = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';
    const groupByCol = def.groupBy ? this.sanitizeColumn(def.groupBy, entityConfig) : null;
    const groupBy = groupByCol ? `GROUP BY "${groupByCol}"` : '';

    const sql = `SELECT ${selectedFields.join(', ')} FROM "${entityConfig.table}" ${where} ${groupBy} ORDER BY ${orderBy} LIMIT 5000`;
    const rows = await this.dataSource.query(sql, params);
    if (def.fields.length === 0) {
      rows.forEach((row: Record<string, unknown>) => { delete row.id; delete row.Id; });
    }
    return rows;
  }

  private async writeFile(def: ReportDefinition, data: any[], format: string): Promise<string> {
    const timestamp = Date.now();
    const safeName = def.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    const ext = format === 'excel' ? 'xlsx' : 'pdf';
    const filePath = path.join(this.exportDir, `${safeName}_${timestamp}.${ext}`);

    if (format === 'pdf') {
      await this.generatePdf(filePath, def, data);
    } else if (format === 'excel') {
      await this.generateExcel(filePath, def, data);
    } else {
      throw new BadRequestException(`Unsupported format: ${format}`);
    }

    return filePath;
  }

  private async generatePdf(filePath: string, def: ReportDefinition, data: any[]): Promise<void> {
    const { default: PDFDocument } = await import('pdfkit');
    const doc = new PDFDocument({ margin: 40, size: 'A4', layout: data.length > 10 ? 'landscape' : 'portrait' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(18).font('Helvetica-Bold').text(def.name, { align: 'center' });
    doc.moveDown(0.5);
    if (def.description) doc.fontSize(10).font('Helvetica').fillColor('#666').text(def.description, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(8).fillColor('#999').text(`Generated: ${new Date().toLocaleString()} | Entity: ${def.entityType}`, { align: 'center' });
    doc.moveDown(1);

    if (def.chartConfig?.type && def.chartConfig?.title) {
      doc.fontSize(12).font('Helvetica-Bold').fillColor('#333').text(def.chartConfig.title, { align: 'center' });
      doc.moveDown(0.5);
    }

    const fields = def.fields.length > 0 ? def.fields : (data.length > 0 ? Object.keys(data[0]).map(k => ({ key: k, label: this.formatHeader(k) })) : []);
    const headers = fields.map(f => f.label);
    const rows = data.map(row => fields.map(f => String(row[f.key] ?? '')));

    const colWidth = Math.min(120, Math.floor((doc.page.width - 80) / headers.length));
    const fontSize = Math.min(8, Math.max(6, Math.floor(160 / headers.length)));

    const drawTable = (startY: number) => {
      let y = startY;
      doc.fontSize(fontSize).font('Helvetica-Bold');
      headers.forEach((h, i) => doc.text(h, 40 + i * colWidth, y, { width: colWidth, align: 'left' }));
      y += 16;
      doc.moveTo(40, y - 4).lineTo(doc.page.width - 40, y - 4).stroke('#ccc');
      doc.font('Helvetica').fontSize(fontSize);
      for (const row of rows) {
        if (y > doc.page.height - 40) {
          doc.addPage();
          y = 40;
          doc.font('Helvetica-Bold');
          headers.forEach((h, i) => doc.text(h, 40 + i * colWidth, y, { width: colWidth, align: 'left' }));
          y += 16;
          doc.font('Helvetica');
        }
        let maxH = 0;
        const cells = row.map((cell, i) => {
          const h = doc.heightOfString(cell, { width: colWidth });
          maxH = Math.max(maxH, h);
          return cell;
        });
        cells.forEach((cell, i) => doc.text(cell, 40 + i * colWidth, y, { width: colWidth, align: 'left' }));
        y += Math.max(14, maxH + 2);
      }
      return y;
    };

    drawTable(doc.y);
    doc.end();
    return new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });
  }

  private async generateExcel(filePath: string, def: ReportDefinition, data: any[]): Promise<void> {
    const { default: ExcelJS } = await import('exceljs');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(def.name.substring(0, 31));

    ws.columns = (def.fields.length > 0 ? def.fields : (data.length > 0 ? Object.keys(data[0]).map(k => ({ key: k, label: this.formatHeader(k) })) : []))
      .map(f => ({ header: f.label, key: f.key, width: Math.max(15, f.label.length + 5) }));

    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A56DB' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    data.forEach((row, i) => {
      const r = ws.addRow(row);
      if (i % 2 === 0) r.eachCell((c: any) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } }; });
    });

    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: data.length + 1, column: ws.columns.length } };
    await wb.xlsx.writeFile(filePath);
  }
}
