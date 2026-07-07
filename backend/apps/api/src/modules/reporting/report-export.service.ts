import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';
import { ExportQueryDto } from './dto/reporting.dto';
import { ReportGeneratorService } from './report-generator.service';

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
export class ReportExportService {
  private readonly logger = new Logger(ReportExportService.name);
  private readonly exportDir: string;

  constructor(
    @InjectDataSource() private dataSource: DataSource,
    private reportGeneratorService: ReportGeneratorService,
    private configService: ConfigService,
  ) {
    this.exportDir = this.configService.get<string>('REPORT_EXPORT_DIR') || path.join(process.cwd(), 'exports');
    if (!fs.existsSync(this.exportDir)) {
      fs.mkdirSync(this.exportDir, { recursive: true });
    }
  }

  async exportReport(query: ExportQueryDto): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const report = await this.reportGeneratorService.generateExecutiveSummary(query);
    const format = query.format || 'csv';
    const timestamp = Date.now();
    const filename = `executive_summary_${timestamp}.${format}`;

    if (format === 'csv') {
      return this.generateCsvFromData(filename, this.flattenReport(report));
    }
    if (format === 'excel') {
      return this.generateExcelFromData(filename, this.flattenReport(report));
    }
    if (format === 'pdf') {
      return this.generatePdfFromReport(filename, report);
    }
    return this.generateCsvFromData(filename, this.flattenReport(report));
  }

  async getDownloadableFile(id: string, format: string): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const safeFormat = format.replace(/[^a-zA-Z0-9]/g, '');
    const safeId = id.replace(/[^a-zA-Z0-9-]/g, '');
    const filePath = path.join(this.exportDir, `${safeId}.${safeFormat}`);
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException(`Report file not found: ${id}.${format}`);
    }
    const content = fs.readFileSync(filePath);
    const contentType = this.getContentType(safeFormat);
    const filename = `report_${safeId}.${safeFormat}`;
    return { filename, content, contentType };
  }

  async exportEntityData(entityType: string, format: string, filters?: Record<string, unknown>): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const entityConfig = ENTITY_TABLE_MAP[entityType];
    if (!entityConfig) {
      throw new BadRequestException(`Unknown entity type: ${entityType}. Supported types: ${Object.keys(ENTITY_TABLE_MAP).join(', ')}`);
    }

    const dbColumns = await this.dataSource.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = $1`,
      [entityConfig.table],
    );
    const validColumns = new Set(dbColumns.map((r: Record<string, unknown>) => r.column_name as string));

    const params: any[] = [];
    let whereClause = '';
    if (filters) {
      const conditions: string[] = [];
      Object.entries(filters).forEach(([key, value]) => {
        if (value && validColumns.has(key)) {
          params.push(value);
          conditions.push(`"${key}" = $${params.length}`);
        }
      });
      if (conditions.length > 0) {
        whereClause = 'WHERE ' + conditions.join(' AND ');
      }
    }

    const sql = `SELECT * FROM "${entityConfig.table}" ${whereClause} ORDER BY "createdAt" DESC LIMIT 10000`;
    const rows = await this.dataSource.query(sql, params);

    const sensitiveColumns = ['password', 'passwordhash', 'password_hash', 'accesstoken', 'refreshtoken',
      'token', 'secret', 'salt', 'verificationtoken', 'resettoken'];
    rows.forEach((row: Record<string, unknown>) => {
      for (const col of Object.keys(row)) {
        if (sensitiveColumns.includes(col.toLowerCase())) {
          delete row[col];
        }
      }
    });

    if (rows.length === 0) {
      return this.generateCsvFromData(`${entityType}_export.csv`, []);
    }

    const timestamp = Date.now();
    const filename = `${entityType}_export_${timestamp}.${format === 'excel' ? 'xlsx' : format}`;

    if (format === 'csv') {
      return this.generateCsvFromData(filename, rows);
    }
    if (format === 'excel') {
      return this.generateExcelFromData(filename, rows);
    }
    if (format === 'pdf') {
      return this.generatePdfFromData(filename, rows);
    }
    return this.generateCsvFromData(filename, rows);
  }

  async getImportTemplate(entityType: string): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const entityConfig = ENTITY_TABLE_MAP[entityType];
    if (!entityConfig) {
      throw new BadRequestException(`Unknown entity type: ${entityType}`);
    }

    const rows = await this.dataSource.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`,
      [entityConfig.table],
    );
    const columns = rows.map((r: Record<string, unknown>) => r.column_name as string);

    const excludeColumns = ['id', 'createdat', 'updatedat', 'createdby', 'createdbyid',
      'password', 'passwordhash', 'accesstoken', 'refreshtoken',
      'auditcount', 'lastauditdate', 'userid', 'deletedat'];

    const filtered = columns.filter((c: string) => !excludeColumns.includes(c.toLowerCase()));
    const headerRow = filtered.map((c: string) => this.formatHeader(c)).join(',');

    const bom = '\uFEFF';
    const content = Buffer.from(bom + headerRow + '\n', 'utf-8');
    return {
      filename: `${entityType}_import_template.csv`,
      content,
      contentType: 'text/csv; charset=utf-8',
    };
  }

  private flattenReport(report: Record<string, unknown>): Record<string, unknown>[] {
    const rows: Record<string, unknown>[] = [];
    const rpt = report;
    const summary = rpt.summary as Record<string, unknown> | undefined ?? {};

    rows.push({ Metric: 'Total Audits', Value: (summary.totalAudits as number) ?? 0 });
    rows.push({ Metric: 'Total NCRs', Value: (summary.totalNcrs as number) ?? 0 });
    rows.push({ Metric: 'Total CAPAs', Value: (summary.totalCapas as number) ?? 0 });
    rows.push({ Metric: 'Audit Completion Rate (%)', Value: (summary.auditCompletionRate as number) ?? 0 });
    rows.push({ Metric: 'Open NCRs', Value: (summary.openNcrs as number) ?? 0 });
    rows.push({ Metric: 'Open CAPAs', Value: (summary.openCapas as number) ?? 0 });

    const auditReport = rpt.auditReport as Record<string, unknown> | undefined;
    if (auditReport?.audits) {
      (auditReport.audits as Record<string, unknown>[]).forEach((a) => {
        rows.push({
          Type: 'Audit', Reference: a.auditNumber, Title: a.title, Status: a.status,
          Department: a.department_name, 'Lead Auditor': a.lead_auditor,
          'Start Date': a.startDate, 'End Date': a.endDate,
          'Finding Count': a.finding_count, 'NCR Count': a.ncr_count,
        });
      });
    }

    const ncrReport = rpt.ncrReport as Record<string, unknown> | undefined;
    if (ncrReport?.ncrs) {
      (ncrReport.ncrs as Record<string, unknown>[]).forEach((n) => {
        rows.push({
          Type: 'NCR', Reference: n.ncrNumber, Title: n.description, Status: n.status,
          'Risk Level': n.riskLevel, 'Audit Title': n.audit_title,
          'Responsible Owner': n.responsible_owner, Department: n.department_name,
          'Due Date': n.dueDate, 'Opened Date': n.openedDate, 'Closed Date': n.closedDate,
        });
      });
    }

    const capaReport = rpt.capaReport as Record<string, unknown> | undefined;
    if (capaReport?.capas) {
      (capaReport.capas as Record<string, unknown>[]).forEach((c) => {
        rows.push({
          Type: 'CAPA', Reference: c.capaNumber, Title: c.title, Status: c.status,
          'NCR Number': c.ncrNumber, 'Responsible Person': c.responsible_person,
          'Due Date': c.dueDate, 'Effectiveness Rating': c.effectivenessRating,
        });
      });
    }

    return rows;
  }

  private formatHeader(key: string): string {
    return key
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([0-9])([A-Z])/g, '$1 $2')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/^(Is|Has|Can)\s+/, '');
  }

  private getContentType(format: string): string {
    const map: Record<string, string> = {
      pdf: 'application/pdf',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      csv: 'text/csv; charset=utf-8',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    return map[format] || 'application/octet-stream';
  }

  private generateCsvFromData(filename: string, data: Record<string, unknown>[]): { filename: string; content: Buffer; contentType: string } {
    if (data.length === 0) {
      return { filename, content: Buffer.from('No data found\n', 'utf-8'), contentType: 'text/csv; charset=utf-8' };
    }
    const keys = Object.keys(data[0]);
    const headers = keys.map((k) => this.formatHeader(k));
    const escapeCsv = (val: unknown): string => {
      const str = val == null ? '' : String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const lines: string[] = [];
    lines.push(headers.map(escapeCsv).join(','));
    for (const row of data) {
      lines.push(keys.map((k) => escapeCsv(row[k])).join(','));
    }
    const content = Buffer.from('\uFEFF' + lines.join('\n'), 'utf-8');
    return { filename, content, contentType: 'text/csv; charset=utf-8' };
  }

  private async generateExcelFromData(filename: string, data: Record<string, unknown>[]): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const { default: ExcelJS } = await import('exceljs');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Export');
    if (data.length === 0) {
      ws.addRow(['No data found']);
    } else {
      const keys = Object.keys(data[0]);
      const headers = keys.map((k) => this.formatHeader(k));
      ws.columns = keys.map((k, i) => ({ header: headers[i], key: k, width: Math.max(15, headers[i].length + 5) }));
      const headerRow = ws.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
      headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A56DB' } };
      data.forEach((row, i) => {
        const r = ws.addRow(row);
        if (i % 2 === 0) {
          r.eachCell((c: any) => {
            (c as Record<string, unknown>).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } };
          });
        }
      });
      ws.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: data.length + 1, column: ws.columns.length },
      };
    }
    const filePath = path.join(this.exportDir, filename);
    await wb.xlsx.writeFile(filePath);
    const content = fs.readFileSync(filePath);
    return { filename, content, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
  }

  private addPageHeaderFooter(doc: any, title: string, pageNumber: number) {
    const brandColor = '#1A56DB';
    const white = '#FFFFFF';
    doc.rect(0, 0, doc.page.width, 8).fill(brandColor);
    doc.rect(0, doc.page.height - 20, doc.page.width, 20).fill(brandColor);
    doc.fontSize(9).font('Helvetica').fillColor(white)
      .text(title, 50, doc.page.height - 15, { align: 'left' });
    doc.fontSize(9).font('Helvetica').fillColor(white)
      .text(`Page ${pageNumber}`, doc.page.width - 150, doc.page.height - 15, { width: 100, align: 'right' });
  }

  private drawPdfTable(doc: any, title: string, headers: string[], rows: string[][], columnWidths: number[], pageNumber: number, formatted: boolean) {
    if (!rows || rows.length === 0) return pageNumber;
    const brandColor = '#1A56DB';
    const lightGray = '#F3F4F6';
    const white = '#FFFFFF';
    const darkText = '#1F2937';
    const borderColor = '#E5E7EB';
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const margin = doc.page.margins.left;
    const tableHeaderH = 20;
    const rowH = 18;

    const estimatedHeight = 50 + tableHeaderH + rows.length * rowH + 20;
    if (doc.y + estimatedHeight > doc.page.height - 50) {
      doc.addPage();
      pageNumber++;
      this.addPageHeaderFooter(doc, formatted ? 'IMS Platform - Executive Summary Report' : 'IMS Platform - Data Export', pageNumber);
    }

    if (formatted) {
      doc.fontSize(13).font('Helvetica-Bold').fillColor(darkText).text(title, margin, doc.y);
    }
    doc.moveDown(0.5);
    const tableTop = doc.y + 5;

    let x = margin;
    doc.rect(x, tableTop, pageWidth, tableHeaderH).fill(brandColor);
    headers.forEach((h, i) => {
      doc.fontSize(8).font('Helvetica-Bold').fillColor(white)
        .text(h, x + 4, tableTop + 5, { width: columnWidths[i] - 8 });
      x += columnWidths[i];
    });

    let currentY = tableTop + tableHeaderH;
    rows.forEach((row, ri) => {
      const bgColor = ri % 2 === 0 ? lightGray : white;
      doc.rect(margin, currentY, pageWidth, rowH).fill(bgColor);
      x = margin;
      row.forEach((cell, ci) => {
        doc.fontSize(7.5).font('Helvetica').fillColor(darkText)
          .text(String(cell ?? ''), x + 4, currentY + 4, { width: columnWidths[ci] - 8 });
        x += columnWidths[ci];
      });
      doc.rect(margin, currentY, pageWidth, rowH).lineWidth(0.3).stroke(borderColor);
      currentY += rowH;
    });

    doc.rect(margin, tableTop, pageWidth, tableHeaderH + rows.length * rowH).lineWidth(0.5).stroke(borderColor);
    doc.y = currentY + 15;
    return pageNumber;
  }

  private async generatePdfFromReport(filename: string, report: Record<string, unknown>): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const { default: PDFDocument } = await import('pdfkit');
    const doc = new PDFDocument({ margin: 50, size: 'A4', layout: 'landscape', info: { Title: 'Executive Summary Report', Author: 'IMS Platform' } });
    const filePath = path.join(this.exportDir, filename);
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const brandColor = '#1A56DB';
    const lightGray = '#F3F4F6';
    const white = '#FFFFFF';
    const darkText = '#1F2937';
    const mediumGray = '#9CA3AF';
    const borderColor = '#E5E7EB';

    const margin = doc.page.margins.left;
    const pageWidth = doc.page.width - margin - doc.page.margins.right;

    const rpt = report;
    const period = rpt.period as Record<string, unknown> | undefined;

    let pageNumber = 1;
    this.addPageHeaderFooter(doc, 'IMS Platform - Executive Summary Report', pageNumber);

    doc.fontSize(22).font('Helvetica-Bold').fillColor(brandColor)
      .text('Executive Summary Report', margin, 30, { align: 'center' });
    doc.y = doc.y + 10;

    const periodStr = (period?.startDate || period?.endDate)
      ? `Period: ${period.startDate ? new Date(period.startDate as string).toLocaleDateString() : 'N/A'} - ${period.endDate ? new Date(period.endDate as string).toLocaleDateString() : 'N/A'}`
      : '';
    doc.fontSize(9).font('Helvetica').fillColor(mediumGray)
      .text(`Generated: ${new Date().toLocaleString()}${periodStr ? '  |  ' + periodStr : ''}`, margin, doc.y, { align: 'center' });
    doc.y = doc.y + 20;

    doc.rect(margin, doc.y, pageWidth, 1.5).fill(brandColor);
    doc.y = doc.y + 15;

    const cardH = 50;
    const cardGap = 12;
    const colWidth = pageWidth / 3 - 10;

    const summary = rpt.summary as Record<string, unknown> | undefined ?? {};
    const auditRpt = rpt.auditReport as Record<string, unknown> | undefined;
    const ncrRpt = rpt.ncrReport as Record<string, unknown> | undefined;
    const capaRpt = rpt.capaReport as Record<string, unknown> | undefined;
    const deptRpt = rpt.departmentReport as Record<string, unknown> | undefined;
    const metrics = [
      ['Total Audits', String(summary.totalAudits ?? 0), brandColor],
      ['Total NCRs', String(summary.totalNcrs ?? 0), '#DC2626'],
      ['Total CAPAs', String(summary.totalCapas ?? 0), '#D97706'],
    ];
    const metrics2 = [
      ['Completion Rate', `${summary.auditCompletionRate ?? 0}%`, '#059669'],
      ['Open NCRs', String(summary.openNcrs ?? 0), '#DC2626'],
      ['Open CAPAs', String(summary.openCapas ?? 0), '#D97706'],
    ];

    const drawMetricRow = (items: string[][], y: number) => {
      items.forEach(([label, value, color], i) => {
        const cx = margin + i * (colWidth + 10);
        doc.rect(cx, y, colWidth, cardH).fill(lightGray);
        doc.rect(cx, y, colWidth, cardH).lineWidth(0.5).stroke(borderColor);
        doc.fontSize(9).font('Helvetica').fillColor(mediumGray)
          .text(label, cx + 8, y + 8, { width: colWidth - 16, align: 'center' });
        doc.fontSize(18).font('Helvetica-Bold').fillColor(color)
          .text(value, cx + 8, y + 22, { width: colWidth - 16, align: 'center' });
      });
    };

    drawMetricRow(metrics, doc.y);
    doc.y = doc.y + cardH + cardGap;
    drawMetricRow(metrics2, doc.y);
    doc.y = doc.y + cardH + cardGap + 10;

    const auditItems = (auditRpt?.audits as Record<string, unknown>[] | undefined) ?? [];
    pageNumber = this.drawPdfTable(doc,
      `Audit Details (${auditItems.length})`,
      ['Ref #', 'Title', 'Status', 'Department', 'Lead Auditor', 'Start Date', 'Findings', 'NCRs'],
      auditItems.map((a) => [
        String(a.auditNumber || ''), String(a.title || ''), String(a.status || ''), String(a.department_name || ''),
        String(a.lead_auditor || ''), a.startDate ? new Date(String(a.startDate)).toLocaleDateString() : '',
        String(a.finding_count ?? 0), String(a.ncr_count ?? 0),
      ]),
      [60, 140, 55, 80, 80, 65, 45, 45],
      pageNumber, true,
    );

    const ncrItems = (ncrRpt?.ncrs as Record<string, unknown>[] | undefined) ?? [];
    pageNumber = this.drawPdfTable(doc,
      `NCR Details (${ncrItems.length})`,
      ['NCR #', 'Description', 'Status', 'Risk', 'Department', 'Owner', 'Due Date', 'Closed'],
      ncrItems.map((n) => [
        String(n.ncrNumber || ''), String(n.description || '').substring(0, 40), String(n.status || ''),
        String(n.riskLevel || ''), String(n.department_name || ''), String(n.responsible_owner || ''),
        n.dueDate ? new Date(String(n.dueDate)).toLocaleDateString() : '',
        n.closedDate ? new Date(String(n.closedDate)).toLocaleDateString() : 'Open',
      ]),
      [65, 130, 50, 45, 70, 75, 65, 65],
      pageNumber, true,
    );

    const capaItems = (capaRpt?.capas as Record<string, unknown>[] | undefined) ?? [];
    pageNumber = this.drawPdfTable(doc,
      `CAPA Details (${capaItems.length})`,
      ['CAPA #', 'Title', 'Status', 'Type', 'NCR #', 'Responsible', 'Due Date', 'Effectiveness'],
      capaItems.map((c) => [
        String(c.capaNumber || ''), String(c.title || '').substring(0, 40), String(c.status || ''),
        String(c.type || ''), String(c.ncrNumber || ''), String(c.responsible_person || ''),
        c.dueDate ? new Date(String(c.dueDate)).toLocaleDateString() : '',
        String(c.effectivenessRating || 'N/A'),
      ]),
      [65, 130, 50, 50, 65, 75, 65, 65],
      pageNumber, true,
    );

    const deptItems = (deptRpt?.departments as Record<string, unknown>[] | undefined) ?? [];
    pageNumber = this.drawPdfTable(doc,
      `Department Performance (${deptItems.length})`,
      ['Department', 'Code', 'Audits', 'Findings', 'NCRs'],
      deptItems.map((d) => [
        String(d.name || ''), String(d.code || ''),
        String(d.audit_count ?? 0), String(d.finding_count ?? 0), String(d.ncr_count ?? 0),
      ]),
      [220, 80, 80, 80, 80],
      pageNumber, true,
    );

    doc.end();
    return new Promise((resolve, reject) => {
      stream.on('finish', () => {
        const content = fs.readFileSync(filePath);
        resolve({ filename, content, contentType: 'application/pdf' });
      });
      stream.on('error', reject);
    });
  }

  private async generatePdfFromData(filename: string, data: Record<string, unknown>[]): Promise<{ filename: string; content: Buffer; contentType: string }> {
    const { default: PDFDocument } = await import('pdfkit');
    const doc = new PDFDocument({ margin: 50, size: 'A4', layout: 'landscape', info: { Title: 'Data Export', Author: 'IMS Platform' } });
    const filePath = path.join(this.exportDir, filename);
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const brandColor = '#1A56DB';
    const white = '#FFFFFF';
    const darkText = '#1F2937';

    const margin = doc.page.margins.left;
    const pageWidth = doc.page.width - margin - doc.page.margins.right;

    let pageNumber = 1;
    this.addPageHeaderFooter(doc, 'IMS Platform - Data Export', pageNumber);

    doc.fontSize(18).font('Helvetica-Bold').fillColor(brandColor)
      .text('Data Export Report', margin, 30, { align: 'center' });
    doc.y = doc.y + 10;

    doc.fontSize(9).font('Helvetica').fillColor('#9CA3AF')
      .text(`Generated: ${new Date().toLocaleString()}  |  Records: ${data.length}`, margin, doc.y, { align: 'center' });
    doc.y = doc.y + 20;

    if (data.length > 0) {
      const keys = Object.keys(data[0]);
      const headers = keys.map((k) => this.formatHeader(k));
      const colWidth = Math.min(180, Math.max(60, Math.floor(pageWidth / headers.length)));

      const rows = data.slice(0, 200).map((row) =>
        keys.map((k) => String(row[k] ?? ''))
      );

      pageNumber = this.drawPdfTable(doc, '', headers, rows,
        headers.map(() => colWidth), pageNumber, false);

      if (data.length > 200) {
        doc.fontSize(9).font('Helvetica').fillColor('#DC2626')
          .text(`Showing 200 of ${data.length} records. Download CSV for full data.`, margin, doc.y + 10);
      }
    } else {
      doc.fontSize(12).font('Helvetica').fillColor(darkText)
        .text('No data available.', margin, doc.y);
    }

    doc.end();
    return new Promise((resolve, reject) => {
      stream.on('finish', () => {
        const content = fs.readFileSync(filePath);
        resolve({ filename, content, contentType: 'application/pdf' });
      });
      stream.on('error', reject);
    });
  }
}
