import { DataSource } from 'typeorm';
import { IsoStandard } from '../../backend/apps/api/src/modules/iso-standards/entities/iso-standard.entity';
import { IsoClause } from '../../backend/apps/api/src/modules/iso-standards/entities/iso-clause.entity';

interface ClauseData {
  clauseNumber: string;
  title: string;
  description: string;
  children?: { clauseNumber: string; title: string; description: string }[];
}

interface StandardData {
  name: string;
  code: string;
  version: string;
  clauses: ClauseData[];
}

const STANDARDS: StandardData[] = [
  {
    name: 'ISO 9001:2015 - Quality Management',
    code: 'ISO9001',
    version: '2015',
    clauses: [
      {
        clauseNumber: '4', title: 'Context of the organization',
        description: 'The organization shall determine external and internal issues that are relevant to its purpose and its strategic direction and that affect its ability to achieve the intended result(s) of its quality management system.',
        children: [
          { clauseNumber: '4.1', title: 'Understanding the organization and its context', description: 'The organization shall determine external and internal issues that are relevant to its purpose and its strategic direction and that affect its ability to achieve the intended result(s) of its quality management system. The organization shall monitor and review information about these external and internal issues.' },
          { clauseNumber: '4.2', title: 'Understanding the needs and expectations of interested parties', description: 'Due to their effect or potential effect on the organization\'s ability to consistently provide products and services that meet customer and applicable statutory and regulatory requirements, the organization shall determine the interested parties that are relevant to the quality management system and the requirements of these interested parties.' },
          { clauseNumber: '4.3', title: 'Determining the scope of the quality management system', description: 'The organization shall determine the boundaries and applicability of the quality management system to establish its scope. When determining this scope, the organization shall consider the external and internal issues referred to in 4.1, the requirements of relevant interested parties referred to in 4.2, and the products and services of the organization.' },
          { clauseNumber: '4.4', title: 'Quality management system and its processes', description: 'The organization shall establish, implement, maintain and continually improve a quality management system, including the processes needed and their interactions, in accordance with the requirements of this International Standard.' },
        ],
      },
      {
        clauseNumber: '5', title: 'Leadership',
        description: 'Top management shall demonstrate leadership and commitment with respect to the quality management system.',
        children: [
          { clauseNumber: '5.1', title: 'Leadership and commitment', description: 'Top management shall demonstrate leadership and commitment with respect to the quality management system by taking accountability for the effectiveness of the quality management system, ensuring that the quality policy and quality objectives are established, and promoting the use of the process approach and risk-based thinking.' },
          { clauseNumber: '5.2', title: 'Policy', description: 'Top management shall establish, implement and maintain a quality policy that is appropriate to the purpose and context of the organization and supports its strategic direction, provides a framework for setting quality objectives, includes a commitment to satisfy applicable requirements, and includes a commitment to continual improvement of the quality management system.' },
          { clauseNumber: '5.3', title: 'Organizational roles, responsibilities and authorities', description: 'Top management shall ensure that the responsibilities and authorities for relevant roles are assigned and communicated within the organization. Top management shall assign the responsibility and authority for ensuring that the quality management system conforms to the requirements of this International Standard.' },
        ],
      },
      {
        clauseNumber: '6', title: 'Planning',
        description: 'The organization shall establish quality objectives at relevant functions, levels and processes needed for the quality management system.',
        children: [
          { clauseNumber: '6.1', title: 'Actions to address risks and opportunities', description: 'When planning for the quality management system, the organization shall consider the issues referred to in 4.1 and the requirements referred to in 4.2 and determine the risks and opportunities that need to be addressed to assure that the quality management system can achieve its intended result(s).' },
          { clauseNumber: '6.2', title: 'Quality objectives and planning to achieve them', description: 'The organization shall establish quality objectives at relevant functions, levels and processes needed for the quality management system. The quality objectives shall be consistent with the quality policy, be measurable, take into account applicable requirements, be relevant to conformity of products and services and to enhancement of customer satisfaction.' },
          { clauseNumber: '6.3', title: 'Planning of changes', description: 'When the organization determines the need for changes to the quality management system, the changes shall be carried out in a planned manner. The organization shall consider the purpose of the changes and their potential consequences, the integrity of the quality management system, and the availability of resources.' },
        ],
      },
      {
        clauseNumber: '7', title: 'Support',
        description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the quality management system.',
        children: [
          { clauseNumber: '7.1', title: 'Resources', description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the quality management system. This includes people, infrastructure, environment for the operation of processes, monitoring and measuring resources, and organizational knowledge.' },
          { clauseNumber: '7.2', title: 'Competence', description: 'The organization shall determine the necessary competence of person(s) doing work under its control that affects the performance and effectiveness of the quality management system, ensure that these persons are competent on the basis of appropriate education, training, or experience, and retain documented information as evidence of competence.' },
          { clauseNumber: '7.3', title: 'Awareness', description: 'The organization shall ensure that persons doing work under the organization\'s control are aware of the quality policy, relevant quality objectives, their contribution to the effectiveness of the quality management system, and the implications of not conforming with the quality management system requirements.' },
          { clauseNumber: '7.4', title: 'Communication', description: 'The organization shall determine the internal and external communications relevant to the quality management system, including on what to communicate, when to communicate, with whom to communicate, how to communicate, and who communicates.' },
          { clauseNumber: '7.5', title: 'Documented information', description: 'The organization\'s quality management system shall include documented information required by this International Standard and documented information determined by the organization as being necessary for the effectiveness of the quality management system.' },
        ],
      },
      {
        clauseNumber: '8', title: 'Operation',
        description: 'The organization shall plan, implement and control the processes needed to meet the requirements for the provision of products and services.',
        children: [
          { clauseNumber: '8.1', title: 'Operational planning and control', description: 'The organization shall plan, implement and control the processes needed to meet the requirements for the provision of products and services, and to implement the actions determined in Clause 6.' },
          { clauseNumber: '8.2', title: 'Requirements for products and services', description: 'The organization shall communicate with customers to obtain information related to products and services, handle enquiries, contracts or orders, obtain customer feedback, and establish specific requirements for contingency actions, when relevant.' },
          { clauseNumber: '8.3', title: 'Design and development of products and services', description: 'The organization shall establish, implement and maintain a design and development process that is appropriate to ensure the subsequent provision of products and services.' },
          { clauseNumber: '8.4', title: 'Control of externally provided processes, products and services', description: 'The organization shall ensure that externally provided processes, products and services conform to requirements and determine the controls to be applied.' },
          { clauseNumber: '8.5', title: 'Production and service provision', description: 'The organization shall implement production and service provision under controlled conditions, including the availability of documented information, monitoring and measuring resources, and competent persons.' },
          { clauseNumber: '8.6', title: 'Release of products and services', description: 'The organization shall implement planned arrangements to verify that the product and service requirements have been met. Release shall not proceed until the planned arrangements have been satisfactorily completed.' },
          { clauseNumber: '8.7', title: 'Control of nonconforming outputs', description: 'The organization shall ensure that outputs that do not conform to their requirements are identified and controlled to prevent their unintended use or delivery.' },
        ],
      },
      {
        clauseNumber: '9', title: 'Performance evaluation',
        description: 'The organization shall determine what needs to be monitored and measured, the methods for monitoring, measurement, analysis and evaluation needed to ensure valid results.',
        children: [
          { clauseNumber: '9.1', title: 'Monitoring, measurement, analysis and evaluation', description: 'The organization shall determine what needs to be monitored and measured, the methods for monitoring, measurement, analysis and evaluation needed to ensure valid results, and when the results shall be analyzed and evaluated.' },
          { clauseNumber: '9.2', title: 'Internal audit', description: 'The organization shall conduct internal audits at planned intervals to provide information on whether the quality management system conforms to the organization\'s own requirements and to the requirements of this International Standard.' },
          { clauseNumber: '9.3', title: 'Management review', description: 'Top management shall review the organization\'s quality management system at planned intervals to ensure its continuing suitability, adequacy, effectiveness and alignment with the strategic direction of the organization.' },
        ],
      },
      {
        clauseNumber: '10', title: 'Improvement',
        description: 'The organization shall determine and select opportunities for improvement and implement any necessary actions to meet customer requirements and enhance customer satisfaction.',
        children: [
          { clauseNumber: '10.1', title: 'General', description: 'The organization shall determine and select opportunities for improvement and implement any necessary actions to meet customer requirements and enhance customer satisfaction.' },
          { clauseNumber: '10.2', title: 'Nonconformity and corrective action', description: 'When a nonconformity occurs, the organization shall react to the nonconformity, take action to control and correct it, evaluate the need for action to eliminate the cause(s), and review the effectiveness of any corrective action taken.' },
          { clauseNumber: '10.3', title: 'Continual improvement', description: 'The organization shall continually improve the suitability, adequacy and effectiveness of the quality management system.' },
        ],
      },
    ],
  },
  {
    name: 'ISO 14001:2015 - Environmental Management',
    code: 'ISO14001',
    version: '2015',
    clauses: [
      {
        clauseNumber: '4', title: 'Context of the organization',
        description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its environmental management system.',
        children: [
          { clauseNumber: '4.1', title: 'Understanding the organization and its context', description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its environmental management system, including environmental conditions capable of affecting or being affected by the organization.' },
          { clauseNumber: '4.2', title: 'Understanding the needs and expectations of interested parties', description: 'The organization shall determine the interested parties that are relevant to the environmental management system and the relevant needs and expectations of these interested parties. The organization shall determine which of these needs and expectations become its compliance obligations.' },
          { clauseNumber: '4.3', title: 'Determining the scope of the environmental management system', description: 'The organization shall determine the boundaries and applicability of the environmental management system to establish its scope, considering the external and internal issues, compliance obligations, and its organizational unit(s), function(s) and physical boundaries.' },
          { clauseNumber: '4.4', title: 'Environmental management system', description: 'The organization shall establish, implement, maintain and continually improve an environmental management system, including the processes needed and their interactions, in accordance with the requirements of this International Standard.' },
        ],
      },
      {
        clauseNumber: '5', title: 'Leadership',
        description: 'Top management shall demonstrate leadership and commitment with respect to the environmental management system.',
        children: [
          { clauseNumber: '5.1', title: 'Leadership and commitment', description: 'Top management shall demonstrate leadership and commitment with respect to the environmental management system by taking accountability for its effectiveness, ensuring the environmental policy and objectives are established, and ensuring the integration of EMS requirements into the organization\'s business processes.' },
          { clauseNumber: '5.2', title: 'Environmental policy', description: 'Top management shall establish, implement and maintain an environmental policy that is appropriate to the purpose and context of the organization, includes a commitment to the protection of the environment and prevention of pollution, and includes a commitment to fulfil its compliance obligations.' },
          { clauseNumber: '5.3', title: 'Organizational roles, responsibilities and authorities', description: 'Top management shall ensure that the responsibilities and authorities for relevant roles are assigned and communicated within the organization, including for reporting on the performance of the environmental management system.' },
        ],
      },
      {
        clauseNumber: '6', title: 'Planning',
        description: 'The organization shall establish environmental objectives at relevant functions and levels, taking into account the organization\'s significant environmental aspects and associated compliance obligations.',
        children: [
          { clauseNumber: '6.1', title: 'Actions to address risks and opportunities', description: 'The organization shall establish, implement and maintain a process(es) needed to meet the requirements related to environmental aspects, compliance obligations, and risks and opportunities.' },
          { clauseNumber: '6.1.2', title: 'Environmental aspects', description: 'Within the defined scope of the EMS, the organization shall determine the environmental aspects of its activities, products and services that it can control and those that it can influence, and their associated environmental impacts, considering a life cycle perspective.' },
          { clauseNumber: '6.1.3', title: 'Compliance obligations', description: 'The organization shall determine and have access to the compliance obligations related to its environmental aspects, and determine how these compliance obligations apply to the organization.' },
          { clauseNumber: '6.1.4', title: 'Planning action', description: 'The organization shall plan to take actions to address its significant environmental aspects, compliance obligations, and the risks and opportunities identified.' },
          { clauseNumber: '6.2', title: 'Environmental objectives and planning to achieve them', description: 'The organization shall establish environmental objectives at relevant functions and levels, taking into account the organization\'s significant environmental aspects and associated compliance obligations.' },
        ],
      },
      {
        clauseNumber: '7', title: 'Support',
        description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the environmental management system.',
        children: [
          { clauseNumber: '7.1', title: 'Resources', description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the environmental management system.' },
          { clauseNumber: '7.2', title: 'Competence', description: 'The organization shall determine the necessary competence of person(s) doing work under its control that affects its environmental performance and its ability to fulfil its compliance obligations.' },
          { clauseNumber: '7.3', title: 'Awareness', description: 'The organization shall ensure that persons doing work under the organization\'s control are aware of the environmental policy, significant environmental aspects, their contribution to EMS effectiveness, and implications of nonconformity.' },
          { clauseNumber: '7.4', title: 'Communication', description: 'The organization shall establish, implement and maintain the process(es) needed for internal and external communications relevant to the environmental management system.' },
          { clauseNumber: '7.5', title: 'Documented information', description: 'The organization\'s EMS shall include documented information required by this International Standard and documented information determined as necessary for the effectiveness of the EMS.' },
        ],
      },
      {
        clauseNumber: '8', title: 'Operation',
        description: 'The organization shall plan, implement and control the processes needed to meet the environmental management system requirements.',
        children: [
          { clauseNumber: '8.1', title: 'Operational planning and control', description: 'The organization shall establish, implement, control and maintain the processes needed to meet EMS requirements and to implement the actions determined in Clause 6.' },
          { clauseNumber: '8.2', title: 'Emergency preparedness and response', description: 'The organization shall establish, implement and maintain a process(es) needed to prepare for and respond to potential emergency situations identified in 6.1.1.' },
        ],
      },
      {
        clauseNumber: '9', title: 'Performance evaluation',
        description: 'The organization shall monitor, measure, analyse and evaluate its environmental performance.',
        children: [
          { clauseNumber: '9.1', title: 'Monitoring, measurement, analysis and evaluation', description: 'The organization shall monitor, measure, analyse and evaluate its environmental performance. The organization shall determine what needs to be monitored and measured and the methods for monitoring, measurement, analysis and evaluation.' },
          { clauseNumber: '9.1.2', title: 'Evaluation of compliance', description: 'The organization shall establish, implement and maintain a process(es) for evaluating fulfilment of its compliance obligations.' },
          { clauseNumber: '9.2', title: 'Internal audit', description: 'The organization shall conduct internal audits at planned intervals to provide information on whether the EMS conforms to requirements and is effectively implemented and maintained.' },
          { clauseNumber: '9.3', title: 'Management review', description: 'Top management shall review the organization\'s EMS at planned intervals to ensure its continuing suitability, adequacy and effectiveness.' },
        ],
      },
      {
        clauseNumber: '10', title: 'Improvement',
        description: 'The organization shall determine opportunities for improvement and implement necessary actions to achieve the intended outcomes of its environmental management system.',
        children: [
          { clauseNumber: '10.1', title: 'General', description: 'The organization shall determine opportunities for improvement and implement necessary actions to achieve the intended outcomes of its environmental management system.' },
          { clauseNumber: '10.2', title: 'Nonconformity and corrective action', description: 'When a nonconformity occurs, the organization shall react, evaluate the need for action to eliminate causes, implement any action needed, and review the effectiveness of corrective action.' },
          { clauseNumber: '10.3', title: 'Continual improvement', description: 'The organization shall continually improve the suitability, adequacy and effectiveness of the environmental management system to enhance environmental performance.' },
        ],
      },
    ],
  },
  {
    name: 'ISO 45001:2018 - Occupational Health & Safety',
    code: 'ISO45001',
    version: '2018',
    clauses: [
      {
        clauseNumber: '4', title: 'Context of the organization',
        description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its OH&S management system.',
        children: [
          { clauseNumber: '4.1', title: 'Understanding the organization and its context', description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its OH&S management system.' },
          { clauseNumber: '4.2', title: 'Understanding the needs and expectations of workers and other interested parties', description: 'The organization shall determine the interested parties that are relevant to the OH&S management system, and the relevant needs and expectations of workers and other interested parties.' },
          { clauseNumber: '4.3', title: 'Determining the scope of the OH&S management system', description: 'The organization shall determine the boundaries and applicability of the OH&S management system to establish its scope.' },
          { clauseNumber: '4.4', title: 'OH&S management system', description: 'The organization shall establish, implement, maintain and continually improve an OH&S management system, including the processes needed and their interactions.' },
        ],
      },
      {
        clauseNumber: '5', title: 'Leadership and worker participation',
        description: 'Top management shall demonstrate leadership and commitment with respect to the OH&S management system.',
        children: [
          { clauseNumber: '5.1', title: 'Leadership and commitment', description: 'Top management shall demonstrate leadership and commitment by taking overall responsibility for the prevention of work-related injury and ill health, ensuring the OH&S policy and objectives are established, and integrating OH&S requirements into business processes.' },
          { clauseNumber: '5.2', title: 'OH&S policy', description: 'Top management shall establish, implement and maintain an OH&S policy that includes a commitment to the prevention of work-related injury and ill health, to fulfil legal requirements, and to the consultation and participation of workers.' },
          { clauseNumber: '5.3', title: 'Organizational roles, responsibilities and authorities', description: 'Top management shall ensure that responsibilities and authorities for relevant roles are assigned and communicated at all levels within the organization.' },
          { clauseNumber: '5.4', title: 'Consultation and participation of workers', description: 'The organization shall establish, implement and maintain a process(es) for consultation and participation of workers at all applicable levels in the development, planning, implementation and improvement of the OH&S management system.' },
        ],
      },
      {
        clauseNumber: '6', title: 'Planning',
        description: 'The organization shall plan actions to address risks and opportunities, and plan for changes.',
        children: [
          { clauseNumber: '6.1', title: 'Actions to address risks and opportunities', description: 'When planning for the OH&S management system, the organization shall determine the risks and opportunities that need to be addressed to assure the OH&S management system can achieve its intended outcome(s).' },
          { clauseNumber: '6.1.2', title: 'Hazard identification and assessment of risks and opportunities', description: 'The organization shall establish, implement and maintain a process(es) for hazard identification that is ongoing and proactive, taking into account the design of work areas, processes, and work organization.' },
          { clauseNumber: '6.1.3', title: 'Determination of legal requirements and other requirements', description: 'The organization shall establish, implement and maintain a process(es) to determine and have access to up-to-date legal requirements and other requirements applicable to its hazards and OH&S risks.' },
          { clauseNumber: '6.1.4', title: 'Planning action', description: 'The organization shall plan actions to address hazards, OH&S risks and opportunities, and legal requirements, and to prepare for and respond to emergency situations.' },
          { clauseNumber: '6.2', title: 'OH&S objectives and planning to achieve them', description: 'The organization shall establish OH&S objectives at relevant functions and levels, taking into account hazards, OH&S risks and opportunities, and legal requirements.' },
        ],
      },
      {
        clauseNumber: '7', title: 'Support',
        description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the OH&S management system.',
        children: [
          { clauseNumber: '7.1', title: 'Resources', description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the OH&S management system.' },
          { clauseNumber: '7.2', title: 'Competence', description: 'The organization shall determine the necessary competence of workers that affects or can affect its OH&S performance, ensure workers are competent, and retain documented information as evidence.' },
          { clauseNumber: '7.3', title: 'Awareness', description: 'The organization shall ensure that workers are aware of the OH&S policy and objectives, their contribution to OH&S effectiveness, and the hazards and OH&S risks relevant to their work.' },
          { clauseNumber: '7.4', title: 'Communication', description: 'The organization shall establish, implement and maintain the process(es) needed for internal and external communications relevant to the OH&S management system.' },
          { clauseNumber: '7.5', title: 'Documented information', description: 'The organization\'s OH&S management system shall include documented information required by this document and documented information determined as necessary for the effectiveness of the OH&S management system.' },
        ],
      },
      {
        clauseNumber: '8', title: 'Operation',
        description: 'The organization shall plan, implement and control the processes needed to meet the OH&S management system requirements.',
        children: [
          { clauseNumber: '8.1', title: 'Operational planning and control', description: 'The organization shall plan, implement, control and maintain the processes needed to meet OH&S requirements and to implement actions determined in Clause 6.' },
          { clauseNumber: '8.1.2', title: 'Eliminating hazards and reducing OH&S risks', description: 'The organization shall establish, implement and maintain a process(es) for the elimination of hazards and reduction of OH&S risks using the hierarchy of controls.' },
          { clauseNumber: '8.1.3', title: 'Management of change', description: 'The organization shall establish a process(es) for the implementation and control of planned temporary and permanent changes that impact OH&S performance.' },
          { clauseNumber: '8.1.4', title: 'Procurement', description: 'The organization shall establish, implement and maintain a process(es) to control the procurement of products and services to ensure conformity to its OH&S management system requirements.' },
          { clauseNumber: '8.2', title: 'Emergency preparedness and response', description: 'The organization shall establish, implement and maintain a process(es) needed to prepare for and respond to potential emergency situations.' },
        ],
      },
      {
        clauseNumber: '9', title: 'Performance evaluation',
        description: 'The organization shall monitor, measure, analyse and evaluate its OH&S performance.',
        children: [
          { clauseNumber: '9.1', title: 'Monitoring, measurement, analysis and performance evaluation', description: 'The organization shall establish, implement and maintain a process(es) for monitoring, measurement, analysis and performance evaluation of OH&S performance.' },
          { clauseNumber: '9.1.2', title: 'Evaluation of compliance', description: 'The organization shall establish, implement and maintain a process(es) for evaluating fulfilment of its legal requirements and other requirements.' },
          { clauseNumber: '9.2', title: 'Internal audit', description: 'The organization shall conduct internal audits at planned intervals to provide information on whether the OH&S management system conforms to requirements.' },
          { clauseNumber: '9.3', title: 'Management review', description: 'Top management shall review the organization\'s OH&S management system at planned intervals to ensure its continuing suitability, adequacy and effectiveness.' },
        ],
      },
      {
        clauseNumber: '10', title: 'Improvement',
        description: 'The organization shall determine opportunities for improvement and implement necessary actions.',
        children: [
          { clauseNumber: '10.1', title: 'Incident, nonconformity and corrective action', description: 'When an incident or nonconformity occurs, the organization shall react, take action to control and correct it, evaluate the need for corrective action, and review effectiveness.' },
          { clauseNumber: '10.2', title: 'Continual improvement', description: 'The organization shall continually improve the suitability, adequacy and effectiveness of the OH&S management system to enhance OH&S performance.' },
        ],
      },
    ],
  },
];

export async function seedIsoStandards(dataSource: DataSource) {
  const stdRepo = dataSource.getRepository(IsoStandard);
  const clauseRepo = dataSource.getRepository(IsoClause);

  for (const stdData of STANDARDS) {
    let standard = await stdRepo.findOne({ where: { code: stdData.code } });
    if (!standard) {
      standard = stdRepo.create({
        name: stdData.name,
        code: stdData.code,
        version: stdData.version,
      });
      standard = await stdRepo.save(standard);
    } else {
      standard.name = stdData.name;
      standard.version = stdData.version;
      standard = await stdRepo.save(standard);
    }

    const existingClauses = await clauseRepo.find({ where: { standardId: standard.id } });
    if (existingClauses.length > 0) {
      await clauseRepo.remove(existingClauses);
    }

    for (const clause of stdData.clauses) {
      const parent = clauseRepo.create({
        standardId: standard.id,
        clauseNumber: clause.clauseNumber,
        title: clause.title,
        description: clause.description,
      });
      const savedParent = await clauseRepo.save(parent);

      if (clause.children) {
        const children = clause.children.map((child) =>
          clauseRepo.create({
            standardId: standard.id,
            clauseNumber: child.clauseNumber,
            title: child.title,
            description: child.description,
            parentId: savedParent.id,
          }),
        );
        await clauseRepo.save(children);
      }
    }
  }

  console.log('Seeded: ISO standards and comprehensive clauses');
}
