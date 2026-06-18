import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';
import { ReportDefinition } from './entities/report-definition.entity';
import { ReportSchedule } from './entities/report-schedule.entity';
import { ReportExecution } from './entities/report-execution.entity';
import { MailService } from '../mail/mail.service';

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

const ENTITY_TYPES = Object.keys(ENTITY_FIELD_MAP);

@Injectable()
export class AdvancedReportingService {
  private readonly logger = new Logger(AdvancedReportingService.name);
  private readonly exportDir: string;

  constructor(
    @InjectRepository(ReportDefinition)
    private defRepo: Repository<ReportDefinition>,
    @InjectRepository(ReportSchedule)
    private scheduleRepo: Repository<ReportSchedule>,
    @InjectRepository(ReportExecution)
    private executionRepo: Repository<ReportExecution>,
    private dataSource: DataSource,
    private mailService: MailService,
    private configService: ConfigService,
  ) {
    this.exportDir = this.configService.get<string>('REPORT_EXPORT_DIR', './exports');
    if (!fs.existsSync(this.exportDir)) {
      fs.mkdirSync(this.exportDir, { recursive: true });
    }
  }

  getEntityTypes() {
    return ENTITY_TYPES;
  }

  getEntityFields(entityType: string) {
    const config = ENTITY_FIELD_MAP[entityType];
    if (!config) throw new NotFoundException(`Unknown entity type: ${entityType}`);
    return Object.entries(config.fields).map(([key, label]) => ({ key, label }));
  }

  async createDefinition(dto: any, userId: string): Promise<ReportDefinition> {
    const def = this.defRepo.create({ ...dto, createdById: userId });
    return this.defRepo.save(def) as unknown as Promise<ReportDefinition>;
  }

  async updateDefinition(id: string, dto: any): Promise<ReportDefinition> {
    const def = await this.defRepo.findOne({ where: { id } });
    if (!def) throw new NotFoundException(`Report definition ${id} not found`);
    Object.assign(def, dto);
    return this.defRepo.save(def);
  }

  async deleteDefinition(id: string): Promise<void> {
    const result = await this.defRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException(`Report definition ${id} not found`);
  }

  async getDefinitions(): Promise<ReportDefinition[]> {
    return this.defRepo.find({ order: { updatedAt: 'DESC' }, relations: ['createdBy'] });
  }

  async getDefinition(id: string): Promise<ReportDefinition> {
    const def = await this.defRepo.findOne({ where: { id }, relations: ['createdBy'] });
    if (!def) throw new NotFoundException(`Report definition ${id} not found`);
    return def;
  }

  async createSchedule(dto: any, userId: string): Promise<ReportSchedule> {
    const def = await this.defRepo.findOne({ where: { id: dto.reportDefId } });
    if (!def) throw new NotFoundException(`Report definition ${dto.reportDefId} not found`);
    const schedule = this.scheduleRepo.create({ ...dto, createdById: userId });
    return this.scheduleRepo.save(schedule) as unknown as Promise<ReportSchedule>;
  }

  async updateSchedule(id: string, dto: any): Promise<ReportSchedule> {
    const schedule = await this.scheduleRepo.findOne({ where: { id }, relations: ['reportDef'] });
    if (!schedule) throw new NotFoundException(`Schedule ${id} not found`);
    Object.assign(schedule, dto);
    return this.scheduleRepo.save(schedule);
  }

  async deleteSchedule(id: string): Promise<void> {
    const result = await this.scheduleRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException(`Schedule ${id} not found`);
  }

  async getSchedules(): Promise<ReportSchedule[]> {
    return this.scheduleRepo.find({ order: { createdAt: 'DESC' }, relations: ['reportDef', 'createdBy'] });
  }

  async getExecutions(reportDefId?: string, limit = 50): Promise<ReportExecution[]> {
    const where: any = {};
    if (reportDefId) where.reportDefId = reportDefId;
    return this.executionRepo.find({ where, order: { createdAt: 'DESC' }, take: limit, relations: ['reportDef'] });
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
    } catch (err) {
      saved.status = 'failed';
      saved.error = err.message;
      saved.completedAt = new Date();
      this.logger.error(`Report generation failed: ${err.message}`);
    }

    return this.executionRepo.save(saved);
  }

  private async fetchReportData(def: ReportDefinition): Promise<any[]> {
    const entityConfig = ENTITY_FIELD_MAP[def.entityType];
    if (!entityConfig) throw new BadRequestException(`Unknown entity type: ${def.entityType}`);

    const selectedFields = def.fields.length > 0
      ? def.fields.map(f => `"${entityConfig.fields[f.key] || f.key}" as "${f.key}"`)
      : ['*'];

    const whereClauses: string[] = [];
    const params: any[] = [];
    if (def.filters) {
      for (const filter of def.filters) {
        const col = entityConfig.fields[filter.field] || filter.field;
        if (filter.operator === 'eq') { params.push(filter.value); whereClauses.push(`"${col}" = $${params.length}`); }
        if (filter.operator === 'neq') { params.push(filter.value); whereClauses.push(`"${col}" != $${params.length}`); }
        if (filter.operator === 'contains') { params.push(`%${filter.value}%`); whereClauses.push(`"${col}"::text ILIKE $${params.length}`); }
        if (filter.operator === 'gte') { params.push(filter.value); whereClauses.push(`"${col}" >= $${params.length}`); }
        if (filter.operator === 'lte') { params.push(filter.value); whereClauses.push(`"${col}" <= $${params.length}`); }
      }
    }

    const orderBy = def.sortBy ? `"${entityConfig.fields[def.sortBy] || def.sortBy}" ${def.sortOrder}` : '"createdAt" DESC';
    const where = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';
    const groupBy = def.groupBy ? `GROUP BY "${entityConfig.fields[def.groupBy] || def.groupBy}"` : '';

    const sql = `SELECT ${selectedFields.join(', ')} FROM "${entityConfig.table}" ${where} ${groupBy} ORDER BY ${orderBy} LIMIT 5000`;
    return this.dataSource.query(sql, params);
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
    const PDFDocument = require('pdfkit');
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

    const fields = def.fields.length > 0 ? def.fields : (data.length > 0 ? Object.keys(data[0]).map(k => ({ key: k, label: k })) : []);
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
    const ExcelJS = require('exceljs');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(def.name.substring(0, 31));

    ws.columns = (def.fields.length > 0 ? def.fields : (data.length > 0 ? Object.keys(data[0]).map(k => ({ key: k, label: k })) : []))
      .map(f => ({ header: f.label, key: f.key, width: Math.max(15, f.label.length + 5) }));

    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A56DB' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    data.forEach((row, i) => {
      const r = ws.addRow(row);
      if (i % 2 === 0) r.eachCell(c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } }; });
    });

    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: data.length + 1, column: ws.columns.length } };
    await wb.xlsx.writeFile(filePath);
  }

  async emailReport(executionId: string, recipients: string[]): Promise<void> {
    const execution = await this.executionRepo.findOne({ where: { id: executionId }, relations: ['reportDef'] });
    if (!execution) throw new NotFoundException(`Execution ${executionId} not found`);
    if (!execution.filePath || !fs.existsSync(execution.filePath)) {
      throw new BadRequestException('Report file not found');
    }

    const def = execution.reportDef;
    const fileName = path.basename(execution.filePath);
    const fileBuffer = fs.readFileSync(execution.filePath);

    for (const email of recipients) {
      try {
        const html = `
          <h2>${def.name}</h2>
          <p>Please find the report attached.</p>
          <p><strong>Generated:</strong> ${execution.completedAt?.toLocaleString() || ''}</p>
          <p><strong>Format:</strong> ${execution.format.toUpperCase()}</p>
          <hr/>
          <p style="color:#999;font-size:12px">IMS Platform — Automated Report</p>`;
        await this.mailService.sendMail(email, `Report: ${def.name}`, html);
        this.logger.log(`Report ${executionId} emailed to ${email}`);
      } catch (err) {
        this.logger.error(`Failed to email report to ${email}: ${err.message}`);
      }
    }
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async processSchedules(): Promise<void> {
    const schedules = await this.scheduleRepo.find({ where: { enabled: true }, relations: ['reportDef'] });
    const now = new Date();

    for (const schedule of schedules) {
      if (!this.shouldRun(schedule, now)) continue;

      this.logger.log(`Executing scheduled report: ${schedule.reportDef?.name || schedule.id}`);
      try {
        const execution = await this.generateReport(schedule.reportDefId, schedule.format);
        schedule.lastRunAt = new Date();
        await this.scheduleRepo.save(schedule);

        if (schedule.recipients?.length > 0 && execution.status === 'completed') {
          await this.emailReport(execution.id, schedule.recipients);
        }
      } catch (err) {
        this.logger.error(`Scheduled report failed: ${err.message}`);
      }
    }
  }

  private shouldRun(schedule: ReportSchedule, now: Date): boolean {
    if (!schedule.cron) return false;
    const parts = schedule.cron.split(' ');
    if (parts.length !== 5) return false;

    const lastRun = schedule.lastRunAt ? new Date(schedule.lastRunAt).getTime() : 0;
    const minutes = parseInt(parts[0], 10);
    const hours = parseInt(parts[1], 10);

    if (now.getMinutes() === minutes && now.getHours() === hours && (now.getTime() - lastRun) > 60000) {
      return true;
    }
    return false;
  }
}
