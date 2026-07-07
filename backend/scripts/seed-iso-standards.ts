import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

interface ClauseData {
  clauseNumber: string;
  title: string;
  description: string;
  children?: ClauseData[];
}

interface StandardData {
  name: string;
  code: string;
  version: string;
  clauses: ClauseData[];
}

const STANDARDS: StandardData[] = [
  {
    name: 'ISO 9001',
    code: 'ISO 9001',
    version: '2015',
    clauses: [
      {
        clauseNumber: '4', title: 'Context of the organization',
        description: 'The organization shall determine external and internal issues that are relevant to its purpose and its strategic direction and that affect its ability to achieve the intended result(s) of its quality management system.',
        children: [
          { clauseNumber: '4.1', title: 'Understanding the organization and its context', description: 'The organization shall determine external and internal issues that are relevant to its purpose and its strategic direction and that affect its ability to achieve the intended result(s) of its quality management system. The organization shall monitor and review information about these external and internal issues.' },
          { clauseNumber: '4.2', title: 'Understanding the needs and expectations of interested parties', description: 'Due to their effect or potential effect on the organization\'s ability to consistently provide products and services that meet customer and applicable statutory and regulatory requirements, the organization shall determine the interested parties that are relevant to the quality management system and the requirements of these interested parties that are relevant to the quality management system. The organization shall monitor and review information about these interested parties and their relevant requirements.' },
          { clauseNumber: '4.3', title: 'Determining the scope of the quality management system', description: 'The organization shall determine the boundaries and applicability of the quality management system to establish its scope. When determining this scope, the organization shall consider the external and internal issues referred to in 4.1, the requirements of relevant interested parties referred to in 4.2, and the products and services of the organization. The organization shall apply all the requirements of this International Standard if they are applicable within the determined scope of its quality management system.' },
          { clauseNumber: '4.4', title: 'Quality management system and its processes', description: 'The organization shall establish, implement, maintain and continually improve a quality management system, including the processes needed and their interactions, in accordance with the requirements of this International Standard. The organization shall determine the processes needed for the quality management system and their application throughout the organization, and shall determine the inputs required and the outputs expected from these processes, the sequence and interaction of these processes, and the criteria and methods needed to ensure that both the operation and control of these processes are effective.' },
        ],
      },
      {
        clauseNumber: '5', title: 'Leadership',
        description: 'Top management shall demonstrate leadership and commitment with respect to the quality management system.',
        children: [
          { clauseNumber: '5.1', title: 'Leadership and commitment', description: 'Top management shall demonstrate leadership and commitment with respect to the quality management system by taking accountability for the effectiveness of the quality management system, ensuring that the quality policy and quality objectives are established for the quality management system and are compatible with the context and strategic direction of the organization, ensuring the integration of the quality management system requirements into the organization\'s business processes, promoting the use of the process approach and risk-based thinking, ensuring that the resources needed for the quality management system are available, communicating the importance of effective quality management and of conforming to the quality management system requirements, ensuring that the quality management system achieves its intended results, engaging, directing and supporting persons to contribute to the effectiveness of the quality management system, and promoting improvement.' },
          { clauseNumber: '5.2', title: 'Policy', description: 'Top management shall establish, implement and maintain a quality policy that is appropriate to the purpose and context of the organization and supports its strategic direction, provides a framework for setting quality objectives, includes a commitment to satisfy applicable requirements, and includes a commitment to continual improvement of the quality management system. The quality policy shall be available and be maintained as documented information, be communicated, understood and applied within the organization, and be available to relevant interested parties, as appropriate.' },
          { clauseNumber: '5.3', title: 'Organizational roles, responsibilities and authorities', description: 'Top management shall ensure that the responsibilities and authorities for relevant roles are assigned and communicated within the organization. Top management shall assign the responsibility and authority for ensuring that the quality management system conforms to the requirements of this International Standard, and ensuring that the processes are delivering their intended outputs, reporting on the performance of the quality management system and on opportunities for improvement, in particular to top management, ensuring the promotion of customer focus throughout the organization, and ensuring that the integrity of the quality management system is maintained when changes to the quality management system are planned and implemented.' },
        ],
      },
      {
        clauseNumber: '6', title: 'Planning',
        description: 'The organization shall establish quality objectives at relevant functions, levels and processes needed for the quality management system.',
        children: [
          { clauseNumber: '6.1', title: 'Actions to address risks and opportunities', description: 'When planning for the quality management system, the organization shall consider the issues referred to in 4.1 and the requirements referred to in 4.2 and determine the risks and opportunities that need to be addressed to assure that the quality management system can achieve its intended result(s), enhance desirable effects, prevent or reduce undesired effects, and achieve improvement. The organization shall plan actions to address these risks and opportunities, and integrate and implement the actions into its quality management system processes and evaluate the effectiveness of these actions.' },
          { clauseNumber: '6.2', title: 'Quality objectives and planning to achieve them', description: 'The organization shall establish quality objectives at relevant functions, levels and processes needed for the quality management system. The quality objectives shall be consistent with the quality policy, be measurable, take into account applicable requirements, be relevant to conformity of products and services and to enhancement of customer satisfaction, be monitored, be communicated, and be updated as appropriate. The organization shall retain documented information on the quality objectives.' },
          { clauseNumber: '6.3', title: 'Planning of changes', description: 'When the organization determines the need for changes to the quality management system, the changes shall be carried out in a planned manner. The organization shall consider the purpose of the changes and their potential consequences, the integrity of the quality management system, the availability of resources, and the allocation or reallocation of responsibilities and authorities.' },
        ],
      },
      {
        clauseNumber: '7', title: 'Support',
        description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the quality management system.',
        children: [
          { clauseNumber: '7.1', title: 'Resources', description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the quality management system. The organization shall consider the capabilities of and constraints on existing internal resources, and what needs to be obtained from external providers. This includes people, infrastructure, environment for the operation of processes, monitoring and measuring resources, and organizational knowledge.' },
          { clauseNumber: '7.2', title: 'Competence', description: 'The organization shall determine the necessary competence of person(s) doing work under its control that affects the performance and effectiveness of the quality management system, ensure that these persons are competent on the basis of appropriate education, training, or experience, take actions to acquire the necessary competence, and retain documented information as evidence of competence.' },
          { clauseNumber: '7.3', title: 'Awareness', description: 'The organization shall ensure that persons doing work under the organization\'s control are aware of the quality policy, relevant quality objectives, their contribution to the effectiveness of the quality management system, including the benefits of improved performance, and the implications of not conforming with the quality management system requirements.' },
          { clauseNumber: '7.4', title: 'Communication', description: 'The organization shall determine the internal and external communications relevant to the quality management system, including on what to communicate, when to communicate, with whom to communicate, how to communicate, and who communicates.' },
          { clauseNumber: '7.5', title: 'Documented information', description: 'The organization\'s quality management system shall include documented information required by this International Standard and documented information determined by the organization as being necessary for the effectiveness of the quality management system. Documented information shall be controlled to ensure it is available and suitable for use, where and when it is needed, and adequately protected from loss of confidentiality, improper use, or loss of integrity.' },
        ],
      },
      {
        clauseNumber: '8', title: 'Operation',
        description: 'The organization shall plan, implement and control the processes needed to meet the requirements for the provision of products and services.',
        children: [
          { clauseNumber: '8.1', title: 'Operational planning and control', description: 'The organization shall plan, implement and control the processes needed to meet the requirements for the provision of products and services, and to implement the actions determined in Clause 6, by determining the requirements for the products and services, establishing criteria for the processes and for the acceptance of products and services, determining the resources needed to achieve conformity to the product and service requirements, implementing control of the processes in accordance with the criteria, and determining, maintaining and retaining documented information to the extent necessary to have confidence that the processes have been carried out as planned and to demonstrate the conformity of products and services to their requirements.' },
          { clauseNumber: '8.2', title: 'Requirements for products and services', description: 'The organization shall communicate with customers to obtain information related to products and services, handle enquiries, contracts or orders, obtain customer feedback relating to products and services, handle or control customer property, and establish specific requirements for contingency actions, when relevant.' },
          { clauseNumber: '8.3', title: 'Design and development of products and services', description: 'The organization shall establish, implement and maintain a design and development process that is appropriate to ensure the subsequent provision of products and services. The organization shall determine the stages and controls for design and development, including review, verification, and validation activities.' },
          { clauseNumber: '8.4', title: 'Control of externally provided processes, products and services', description: 'The organization shall ensure that externally provided processes, products and services conform to requirements. The organization shall determine the controls to be applied to externally provided processes, products and services when products and services are intended for incorporation into the organization\'s own products and services, when products and services are provided directly to the customer by external providers on behalf of the organization, or when a process or part of a process is provided by an external provider as a result of a decision by the organization.' },
          { clauseNumber: '8.5', title: 'Production and service provision', description: 'The organization shall implement production and service provision under controlled conditions. Controlled conditions shall include, as applicable, the availability of documented information defining the characteristics of the products and services and the results to be achieved, the availability and use of suitable monitoring and measuring resources, the implementation of monitoring and measurement activities at appropriate stages to verify that criteria for control of processes and outputs are met, and the appointment of competent persons.' },
          { clauseNumber: '8.6', title: 'Release of products and services', description: 'The organization shall implement planned arrangements, at appropriate stages, to verify that the product and service requirements have been met. The release of products and services to the customer shall not proceed until the planned arrangements have been satisfactorily completed, unless otherwise approved by a relevant authority and, as applicable, by the customer.' },
          { clauseNumber: '8.7', title: 'Control of nonconforming outputs', description: 'The organization shall ensure that outputs that do not conform to their requirements are identified and controlled to prevent their unintended use or delivery. The organization shall take appropriate action based on the nature of the nonconformity and its effect on the conformity of products and services. This shall also apply to nonconforming products and services detected after delivery.' },
        ],
      },
      {
        clauseNumber: '9', title: 'Performance evaluation',
        description: 'The organization shall determine what needs to be monitored and measured, the methods for monitoring, measurement, analysis and evaluation needed to ensure valid results.',
        children: [
          { clauseNumber: '9.1', title: 'Monitoring, measurement, analysis and evaluation', description: 'The organization shall determine what needs to be monitored and measured, the methods for monitoring, measurement, analysis and evaluation needed to ensure valid results, when the monitoring and measuring shall be performed, and when the results from monitoring and measurement shall be analyzed and evaluated. The organization shall evaluate the performance and effectiveness of the quality management system and retain appropriate documented information as evidence of the results.' },
          { clauseNumber: '9.2', title: 'Internal audit', description: 'The organization shall conduct internal audits at planned intervals to provide information on whether the quality management system conforms to the organization\'s own requirements for its quality management system and to the requirements of this International Standard, and is effectively implemented and maintained. The organization shall plan, establish, implement and maintain an audit programme(s) including the frequency, methods, responsibilities, planning requirements and reporting.' },
          { clauseNumber: '9.3', title: 'Management review', description: 'Top management shall review the organization\'s quality management system at planned intervals to ensure its continuing suitability, adequacy, effectiveness and alignment with the strategic direction of the organization. The management review shall include consideration of the status of actions from previous management reviews, changes in external and internal issues, information on the performance of the quality management system, and the adequacy of resources.' },
        ],
      },
      {
        clauseNumber: '10', title: 'Improvement',
        description: 'The organization shall determine and select opportunities for improvement and implement any necessary actions to meet customer requirements and enhance customer satisfaction.',
        children: [
          { clauseNumber: '10.1', title: 'General', description: 'The organization shall determine and select opportunities for improvement and implement any necessary actions to meet customer requirements and enhance customer satisfaction. These shall include improving products and services to meet requirements as well as to address future needs and expectations, correcting, preventing or reducing undesired effects, and improving the performance and effectiveness of the quality management system.' },
          { clauseNumber: '10.2', title: 'Nonconformity and corrective action', description: 'When a nonconformity occurs, including any arising from complaints, the organization shall react to the nonconformity and, as applicable, take action to control and correct it, deal with the consequences, evaluate the need for action to eliminate the cause(s) of the nonconformity, in order that it does not recur or occur elsewhere, implement any action needed, review the effectiveness of any corrective action taken, update risks and opportunities determined during planning, if necessary, and make changes to the quality management system, if necessary.' },
          { clauseNumber: '10.3', title: 'Continual improvement', description: 'The organization shall continually improve the suitability, adequacy and effectiveness of the quality management system. The organization shall consider the results of analysis and evaluation, and the outputs from management review, to determine if there are needs or opportunities that shall be addressed as part of continual improvement.' },
        ],
      },
    ],
  },
  {
    name: 'ISO 14001',
    code: 'ISO 14001',
    version: '2015',
    clauses: [
      {
        clauseNumber: '4', title: 'Context of the organization',
        description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its environmental management system.',
        children: [
          { clauseNumber: '4.1', title: 'Understanding the organization and its context', description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its environmental management system. These issues include environmental conditions capable of affecting or being affected by the organization.' },
          { clauseNumber: '4.2', title: 'Understanding the needs and expectations of interested parties', description: 'The organization shall determine the interested parties that are relevant to the environmental management system and the relevant needs and expectations of these interested parties. The organization shall determine which of these needs and expectations become its compliance obligations.' },
          { clauseNumber: '4.3', title: 'Determining the scope of the environmental management system', description: 'The organization shall determine the boundaries and applicability of the environmental management system to establish its scope. When determining this scope, the organization shall consider the external and internal issues referred to in 4.1, the compliance obligations referred to in 4.2, its organizational unit(s), function(s) and physical boundaries, its activities, products and services, and its authority and ability to exercise control and influence.' },
          { clauseNumber: '4.4', title: 'Environmental management system', description: 'The organization shall establish, implement, maintain and continually improve an environmental management system, including the processes needed and their interactions, in accordance with the requirements of this International Standard.' },
        ],
      },
      {
        clauseNumber: '5', title: 'Leadership',
        description: 'Top management shall demonstrate leadership and commitment with respect to the environmental management system.',
        children: [
          { clauseNumber: '5.1', title: 'Leadership and commitment', description: 'Top management shall demonstrate leadership and commitment with respect to the environmental management system by taking accountability for the effectiveness of the environmental management system, ensuring that the environmental policy and environmental objectives are established and are compatible with the context and strategic direction of the organization, ensuring the integration of the environmental management system requirements into the organization\'s business processes, ensuring that the resources needed for the environmental management system are available, communicating the importance of effective environmental management, ensuring that the environmental management system achieves its intended outcome(s), and directing and supporting persons to contribute to the effectiveness of the environmental management system.' },
          { clauseNumber: '5.2', title: 'Environmental policy', description: 'Top management shall establish, implement and maintain an environmental policy that is appropriate to the purpose and context of the organization, including the nature, scale and environmental impacts of its activities, products and services, provides a framework for setting environmental objectives, includes a commitment to the protection of the environment, including prevention of pollution and other specific commitments relevant to the context of the organization, includes a commitment to fulfil its compliance obligations, and includes a commitment to continual improvement of the environmental management system to enhance environmental performance.' },
          { clauseNumber: '5.3', title: 'Organizational roles, responsibilities and authorities', description: 'Top management shall ensure that the responsibilities and authorities for relevant roles are assigned and communicated within the organization. Top management shall assign the responsibility and authority for ensuring that the environmental management system conforms to the requirements of this International Standard and reporting on the performance of the environmental management system, including environmental performance, to top management.' },
        ],
      },
      {
        clauseNumber: '6', title: 'Planning',
        description: 'The organization shall establish environmental objectives at relevant functions and levels, taking into account the organization\'s significant environmental aspects and associated compliance obligations.',
        children: [
          { clauseNumber: '6.1', title: 'Actions to address risks and opportunities', description: 'The organization shall establish, implement and maintain a process(es) needed to meet the requirements related to environmental aspects, compliance obligations, and risks and opportunities. The organization shall determine the environmental aspects of its activities, products and services that it can control and those that it can influence, and their associated environmental impacts, considering a life cycle perspective, and determine those aspects that have or can have a significant environmental impact.' },
          { clauseNumber: '6.1.2', title: 'Environmental aspects', description: 'Within the defined scope of the environmental management system, the organization shall determine the environmental aspects of its activities, products and services that it can control and those that it can influence, and their associated environmental impacts, considering a life cycle perspective. When determining environmental aspects, the organization shall take into account changes, including planned or new developments, and new or modified activities, products and services.' },
          { clauseNumber: '6.1.3', title: 'Compliance obligations', description: 'The organization shall determine and have access to the compliance obligations related to its environmental aspects. The organization shall then determine how these compliance obligations apply to the organization, and take them into account when establishing, implementing, maintaining and continually improving its environmental management system.' },
          { clauseNumber: '6.1.4', title: 'Planning action', description: 'The organization shall plan to take actions to address its significant environmental aspects, compliance obligations, and the risks and opportunities identified, and to integrate and implement these actions into its environmental management system processes, or other business processes, and evaluate the effectiveness of these actions.' },
          { clauseNumber: '6.2', title: 'Environmental objectives and planning to achieve them', description: 'The organization shall establish environmental objectives at relevant functions and levels, taking into account the organization\'s significant environmental aspects and associated compliance obligations, and considering its risks and opportunities. The environmental objectives shall be consistent with the environmental policy, be measurable (if practicable), be monitored, be communicated, and be updated as appropriate.' },
        ],
      },
      {
        clauseNumber: '7', title: 'Support',
        description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the environmental management system.',
        children: [
          { clauseNumber: '7.1', title: 'Resources', description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the environmental management system.' },
          { clauseNumber: '7.2', title: 'Competence', description: 'The organization shall determine the necessary competence of person(s) doing work under its control that affects its environmental performance and its ability to fulfil its compliance obligations, ensure that these persons are competent on the basis of appropriate education, training or experience, determine training needs associated with its environmental aspects and its environmental management system, and retain documented information as evidence of competence.' },
          { clauseNumber: '7.3', title: 'Awareness', description: 'The organization shall ensure that persons doing work under the organization\'s control are aware of the environmental policy, the significant environmental aspects and related actual or potential environmental impacts associated with their work, their contribution to the effectiveness of the environmental management system, and the implications of not conforming with the environmental management system requirements.' },
          { clauseNumber: '7.4', title: 'Communication', description: 'The organization shall establish, implement and maintain the process(es) needed for internal and external communications relevant to the environmental management system, including determining on what it will communicate, when to communicate, with whom to communicate, and how to communicate.' },
          { clauseNumber: '7.5', title: 'Documented information', description: 'The organization\'s environmental management system shall include documented information required by this International Standard and documented information determined by the organization as being necessary for the effectiveness of the environmental management system. Documented information shall be controlled to ensure it is available and suitable for use, where and when it is needed, and adequately protected.' },
        ],
      },
      {
        clauseNumber: '8', title: 'Operation',
        description: 'The organization shall plan, implement and control the processes needed to meet the environmental management system requirements.',
        children: [
          { clauseNumber: '8.1', title: 'Operational planning and control', description: 'The organization shall establish, implement, control and maintain the processes needed to meet the environmental management system requirements, and to implement the actions determined in Clause 6, by establishing operating criteria for the processes, implementing control of the processes in accordance with the operating criteria, and determining, maintaining and retaining documented information to the extent necessary to have confidence that the processes have been carried out as planned.' },
          { clauseNumber: '8.2', title: 'Emergency preparedness and response', description: 'The organization shall establish, implement and maintain a process(es) needed to prepare for and respond to potential emergency situations identified in 6.1.1. The organization shall prepare to respond by planning actions to prevent or mitigate adverse environmental impacts from emergency situations, respond to actual emergency situations, take action to prevent or mitigate the consequences of emergency situations, periodically test the planned response actions, and periodically review and revise the process(es) and planned response actions, in particular after the occurrence of emergency situations or tests.' },
        ],
      },
      {
        clauseNumber: '9', title: 'Performance evaluation',
        description: 'The organization shall monitor, measure, analyse and evaluate its environmental performance.',
        children: [
          { clauseNumber: '9.1', title: 'Monitoring, measurement, analysis and evaluation', description: 'The organization shall monitor, measure, analyse and evaluate its environmental performance. The organization shall determine what needs to be monitored and measured, the methods for monitoring, measurement, analysis and evaluation, the criteria against which the organization will evaluate its environmental performance and the applicable performance indicators, and when the monitoring and measuring shall be performed and when the results shall be analysed and evaluated.' },
          { clauseNumber: '9.1.2', title: 'Evaluation of compliance', description: 'The organization shall establish, implement and maintain a process(es) for evaluating fulfilment of its compliance obligations. The organization shall determine the frequency that compliance will be evaluated, evaluate compliance and take action if needed, maintain knowledge and understanding of its compliance status, and retain documented information as evidence of the compliance evaluation result(s).' },
          { clauseNumber: '9.2', title: 'Internal audit', description: 'The organization shall conduct internal audits at planned intervals to provide information on whether the environmental management system conforms to the organization\'s own requirements for its environmental management system and the requirements of this International Standard, and is effectively implemented and maintained.' },
          { clauseNumber: '9.3', title: 'Management review', description: 'Top management shall review the organization\'s environmental management system at planned intervals to ensure its continuing suitability, adequacy and effectiveness. The management review shall include consideration of the status of actions from previous management reviews, changes in external and internal issues, information on the environmental performance of the organization, and the adequacy of resources needed for the environmental management system.' },
        ],
      },
      {
        clauseNumber: '10', title: 'Improvement',
        description: 'The organization shall determine opportunities for improvement and implement necessary actions to achieve the intended outcomes of its environmental management system.',
        children: [
          { clauseNumber: '10.1', title: 'General', description: 'The organization shall determine opportunities for improvement and implement necessary actions to achieve the intended outcomes of its environmental management system.' },
          { clauseNumber: '10.2', title: 'Nonconformity and corrective action', description: 'When a nonconformity occurs, the organization shall react to the nonconformity and, as applicable, take action to control and correct it and deal with the consequences, evaluate the need for action to eliminate the cause(s) of the nonconformity, in order that it does not recur or occur elsewhere, implement any action needed, review the effectiveness of any corrective action taken, and make changes to the environmental management system, if necessary.' },
          { clauseNumber: '10.3', title: 'Continual improvement', description: 'The organization shall continually improve the suitability, adequacy and effectiveness of the environmental management system to enhance environmental performance.' },
        ],
      },
    ],
  },
  {
    name: 'ISO 45001',
    code: 'ISO 45001',
    version: '2018',
    clauses: [
      {
        clauseNumber: '4', title: 'Context of the organization',
        description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its OH&S management system.',
        children: [
          { clauseNumber: '4.1', title: 'Understanding the organization and its context', description: 'The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its OH&S management system.' },
          { clauseNumber: '4.2', title: 'Understanding the needs and expectations of workers and other interested parties', description: 'The organization shall determine the interested parties that are relevant to the OH&S management system, and the relevant needs and expectations of workers and other interested parties. The organization shall determine which of these needs and expectations become its legal requirements and other requirements.' },
          { clauseNumber: '4.3', title: 'Determining the scope of the OH&S management system', description: 'The organization shall determine the boundaries and applicability of the OH&S management system to establish its scope. When determining this scope, the organization shall consider the external and internal issues referred to in 4.1, the requirements referred to in 4.2, and the planned or carried out work-related activities.' },
          { clauseNumber: '4.4', title: 'OH&S management system', description: 'The organization shall establish, implement, maintain and continually improve an OH&S management system, including the processes needed and their interactions, in accordance with the requirements of this document.' },
        ],
      },
      {
        clauseNumber: '5', title: 'Leadership and worker participation',
        description: 'Top management shall demonstrate leadership and commitment with respect to the OH&S management system.',
        children: [
          { clauseNumber: '5.1', title: 'Leadership and commitment', description: 'Top management shall demonstrate leadership and commitment with respect to the OH&S management system by taking overall responsibility and accountability for the prevention of work-related injury and ill health, as well as the provision of safe and healthy workplaces and activities, ensuring that the OH&S policy and OH&S objectives are established and are compatible with the strategic direction of the organization, ensuring the integration of the OH&S management system requirements into the organization\'s business processes, and ensuring that the resources needed to establish, implement, maintain and improve the OH&S management system are available.' },
          { clauseNumber: '5.2', title: 'OH&S policy', description: 'Top management shall establish, implement and maintain an OH&S policy that is appropriate to the purpose and size of the organization and to the nature of its OH&S risks and OH&S opportunities, provides a framework for setting OH&S objectives, includes a commitment to the prevention of work-related injury and ill health, includes a commitment to fulfil legal requirements and other requirements, includes a commitment to eliminate hazards and reduce OH&S risks, includes a commitment to continual improvement of the OH&S management system, and includes a commitment to the consultation and participation of workers.' },
          { clauseNumber: '5.3', title: 'Organizational roles, responsibilities and authorities', description: 'Top management shall ensure that the responsibilities and authorities for relevant roles are assigned and communicated at all levels within the organization and maintained as documented information. Workers shall be required to report incidents, hazards, risks and opportunities, and to participate in consultation and participation activities.' },
          { clauseNumber: '5.4', title: 'Consultation and participation of workers', description: 'The organization shall establish, implement and maintain a process(es) for consultation and participation of workers at all applicable levels in the development, planning, implementation, performance evaluation and actions for improvement of the OH&S management system.' },
        ],
      },
      {
        clauseNumber: '6', title: 'Planning',
        description: 'The organization shall plan actions to address risks and opportunities, and plan for changes.',
        children: [
          { clauseNumber: '6.1', title: 'Actions to address risks and opportunities', description: 'When planning for the OH&S management system, the organization shall determine the risks and opportunities that need to be addressed to assure that the OH&S management system can achieve its intended outcome(s), prevent or reduce undesired effects, and achieve continual improvement.' },
          { clauseNumber: '6.1.2', title: 'Hazard identification and assessment of risks and opportunities', description: 'The organization shall establish, implement and maintain a process(es) for hazard identification that is ongoing and proactive. The organization shall take into account the design of work areas, processes, installations, machinery, equipment, operating procedures and work organization, and their suitability to the capabilities of workers.' },
          { clauseNumber: '6.1.3', title: 'Determination of legal requirements and other requirements', description: 'The organization shall establish, implement and maintain a process(es) to determine and have access to up-to-date legal requirements and other requirements that are applicable to its hazards, OH&S risks and OH&S management system.' },
          { clauseNumber: '6.1.4', title: 'Planning action', description: 'The organization shall plan actions to address the hazards, OH&S risks and OH&S opportunities, and legal requirements and other requirements, and to prepare for and respond to emergency situations. The organization shall integrate and implement the actions into its OH&S management system processes.' },
          { clauseNumber: '6.2', title: 'OH&S objectives and planning to achieve them', description: 'The organization shall establish OH&S objectives at relevant functions and levels, taking into account the organization\'s hazards, OH&S risks and OH&S opportunities, and legal requirements and other requirements. The OH&S objectives shall be consistent with the OH&S policy, be measurable or capable of evaluating performance, take into account applicable requirements, be monitored, be communicated, and be updated as appropriate.' },
        ],
      },
      {
        clauseNumber: '7', title: 'Support',
        description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the OH&S management system.',
        children: [
          { clauseNumber: '7.1', title: 'Resources', description: 'The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the OH&S management system.' },
          { clauseNumber: '7.2', title: 'Competence', description: 'The organization shall determine the necessary competence of workers that affects or can affect its OH&S performance, ensure that workers are competent on the basis of appropriate education, training or experience, take actions to acquire and maintain the necessary competence, and retain documented information as evidence of competence.' },
          { clauseNumber: '7.3', title: 'Awareness', description: 'The organization shall ensure that workers are aware of the OH&S policy and OH&S objectives, their contribution to the effectiveness of the OH&S management system, the implications of not conforming with OH&S management system requirements, incidents and the outcomes of investigations, and the hazards, OH&S risks and actions determined relevant to their work.' },
          { clauseNumber: '7.4', title: 'Communication', description: 'The organization shall establish, implement and maintain the process(es) needed for internal and external communications relevant to the OH&S management system, including determining on what it will communicate, when to communicate, with whom to communicate, and how to communicate. It shall take into account diversity aspects when considering communication needs.' },
          { clauseNumber: '7.5', title: 'Documented information', description: 'The organization\'s OH&S management system shall include documented information required by this document and documented information determined by the organization as being necessary for the effectiveness of the OH&S management system.' },
        ],
      },
      {
        clauseNumber: '8', title: 'Operation',
        description: 'The organization shall plan, implement and control the processes needed to meet the OH&S management system requirements.',
        children: [
          { clauseNumber: '8.1', title: 'Operational planning and control', description: 'The organization shall plan, implement, control and maintain the processes needed to meet the OH&S management system requirements and to implement the actions determined in Clause 6 by establishing criteria for the processes, implementing control of the processes in accordance with the criteria, maintaining and retaining documented information to the extent necessary to have confidence that the processes have been carried out as planned, and adapting work to workers.' },
          { clauseNumber: '8.1.2', title: 'Eliminating hazards and reducing OH&S risks', description: 'The organization shall establish, implement and maintain a process(es) for the elimination of hazards and reduction of OH&S risks using the following hierarchy of controls: eliminate the hazard, substitute with less hazardous processes, operations, materials or equipment, use engineering controls and reorganization of work, use administrative controls, and provide adequate personal protective equipment.' },
          { clauseNumber: '8.1.3', title: 'Management of change', description: 'The organization shall establish a process(es) for the implementation and control of planned temporary and permanent changes that impact OH&S performance. The organization shall review the consequences of changes and take action to mitigate any adverse effects.' },
          { clauseNumber: '8.1.4', title: 'Procurement', description: 'The organization shall establish, implement and maintain a process(es) to control the procurement of products and services to ensure conformity to its OH&S management system requirements. The organization shall coordinate its procurement processes with its contractors.' },
          { clauseNumber: '8.2', title: 'Emergency preparedness and response', description: 'The organization shall establish, implement and maintain a process(es) needed to prepare for and respond to potential emergency situations. The organization shall prepare to respond by planning actions to prevent or mitigate the consequences of emergency situations, respond to actual emergency situations, take action to prevent or mitigate the consequences of emergency situations, periodically test the planned response actions, and periodically review and revise the process(es).' },
        ],
      },
      {
        clauseNumber: '9', title: 'Performance evaluation',
        description: 'The organization shall monitor, measure, analyse and evaluate its OH&S performance.',
        children: [
          { clauseNumber: '9.1', title: 'Monitoring, measurement, analysis and performance evaluation', description: 'The organization shall establish, implement and maintain a process(es) for monitoring, measurement, analysis and performance evaluation. The organization shall determine what needs to be monitored and measured, the methods for monitoring, measurement, analysis and performance evaluation, the criteria against which the organization will evaluate its OH&S performance, and when the monitoring and measuring shall be performed.' },
          { clauseNumber: '9.1.2', title: 'Evaluation of compliance', description: 'The organization shall establish, implement and maintain a process(es) for evaluating fulfilment of its legal requirements and other requirements. The organization shall determine the frequency that compliance will be evaluated, evaluate compliance and take action if needed, maintain knowledge and understanding of its compliance status, and retain documented information as evidence of the compliance evaluation result(s).' },
          { clauseNumber: '9.2', title: 'Internal audit', description: 'The organization shall conduct internal audits at planned intervals to provide information on whether the OH&S management system conforms to the organization\'s own requirements for its OH&S management system and the requirements of this document, and is effectively implemented and maintained.' },
          { clauseNumber: '9.3', title: 'Management review', description: 'Top management shall review the organization\'s OH&S management system at planned intervals to ensure its continuing suitability, adequacy and effectiveness. The management review shall include consideration of the status of actions from previous management reviews, changes in external and internal issues that are relevant to the OH&S management system, information on the OH&S performance of the organization, and the adequacy of resources.' },
        ],
      },
      {
        clauseNumber: '10', title: 'Improvement',
        description: 'The organization shall determine opportunities for improvement and implement necessary actions.',
        children: [
          { clauseNumber: '10.1', title: 'Incident, nonconformity and corrective action', description: 'When an incident or nonconformity occurs, the organization shall react in a timely manner by taking action to control and correct it, dealing with the consequences, and by evaluating the need for corrective action to eliminate the root cause(s) of the incident or nonconformity. The organization shall review the effectiveness of any corrective action taken.' },
          { clauseNumber: '10.2', title: 'Continual improvement', description: 'The organization shall continually improve the suitability, adequacy and effectiveness of the OH&S management system to enhance OH&S performance and to promote a positive OH&S culture. The organization shall promote the use of the hierarchy of controls and shall communicate relevant results to workers.' },
        ],
      },
    ],
  },
];

async function seedIsoStandards() {
  const ds = new DataSource({ ...dataSourceOptions, synchronize: false });
  await ds.initialize();
  console.log('Connected to database');

  for (const std of STANDARDS) {
    const existing = await ds.query(`SELECT id FROM iso_standards WHERE code = $1`, [std.code]);
    let standardId: string;

    if (existing.length > 0) {
      standardId = existing[0].id;
      console.log(`Standard ${std.code} exists (${standardId}), updating...`);
      await ds.query(`UPDATE iso_standards SET name = $1, version = $2 WHERE id = $3`, [std.name, std.version, standardId]);
      await ds.query(`DELETE FROM iso_clauses WHERE "standardId" = $1`, [standardId]);
    } else {
      const r = await ds.query(
        `INSERT INTO iso_standards (id, name, code, version) VALUES (gen_random_uuid(), $1, $2, $3) RETURNING id`,
        [std.name, std.code, std.version]
      );
      standardId = r[0].id;
      console.log(`Created standard ${std.code} (${standardId})`);
    }

    for (const clause of std.clauses) {
      const clauseId = await insertClause(ds, standardId, null, clause);
      if (clause.children) {
        for (const child of clause.children) {
          await insertClause(ds, standardId, clauseId, child);
        }
      }
    }

    console.log(`  → ${std.clauses.flatMap(c => [c, ...(c.children || [])]).length} clauses inserted for ${std.code}`);
  }

  await ds.destroy();
  console.log('Done');
}

async function insertClause(ds: DataSource, standardId: string, parentId: string | null, clause: ClauseData): Promise<string> {
  const r = await ds.query(
    `INSERT INTO iso_clauses (id, "standardId", "clauseNumber", title, description, "parentId")
     VALUES (gen_random_uuid(), $1, $2, $3, $4, $5) RETURNING id`,
    [standardId, clause.clauseNumber, clause.title, clause.description, parentId]
  );
  return r[0].id;
}

seedIsoStandards().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
