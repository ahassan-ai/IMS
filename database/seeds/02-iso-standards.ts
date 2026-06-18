import { DataSource } from 'typeorm';
import { IsoStandard } from '../../backend/apps/api/src/modules/iso-standards/entities/iso-standard.entity';
import { IsoClause } from '../../backend/apps/api/src/modules/iso-standards/entities/iso-clause.entity';

export async function seedIsoStandards(dataSource: DataSource) {
  const stdRepo = dataSource.getRepository(IsoStandard);
  const clauseRepo = dataSource.getRepository(IsoClause);

  const standards = [
    {
      name: 'ISO 9001:2015 - Quality Management',
      code: 'ISO9001',
      version: '2015',
      clauses: [
        '4 Context of the organization', '5 Leadership', '6 Planning',
        '7 Support', '8 Operation', '9 Performance evaluation', '10 Improvement',
      ],
    },
    {
      name: 'ISO 14001:2015 - Environmental Management',
      code: 'ISO14001',
      version: '2015',
      clauses: [
        '4 Context of the organization', '5 Leadership', '6 Planning',
        '7 Support', '8 Operation', '9 Performance evaluation', '10 Improvement',
      ],
    },
    {
      name: 'ISO 45001:2018 - Occupational Health & Safety',
      code: 'ISO45001',
      version: '2018',
      clauses: [
        '4 Context of the organization', '5 Leadership', '6 Planning',
        '7 Support', '8 Operation', '9 Performance evaluation', '10 Improvement',
      ],
    },
  ];

  for (const stdData of standards) {
    let standard = await stdRepo.findOne({ where: { code: stdData.code } });
    if (!standard) {
      standard = stdRepo.create({
        name: stdData.name,
        code: stdData.code,
        version: stdData.version,
      });
      standard = await stdRepo.save(standard);
    }

    for (let i = 0; i < stdData.clauses.length; i++) {
      const clauseNum = i + 4;
      const existing = await clauseRepo.findOne({
        where: { standardId: standard.id, clauseNumber: String(clauseNum) },
      });
      if (!existing) {
        const clause = clauseRepo.create({
          standardId: standard.id,
          clauseNumber: String(clauseNum),
          title: stdData.clauses[i],
        });
        await clauseRepo.save(clause);
      }
    }
  }

  console.log('Seeded: ISO standards and clauses');
}
