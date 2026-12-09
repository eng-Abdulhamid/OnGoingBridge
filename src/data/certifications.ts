import engineeringDegree from '../assets/images/certifications/engineering-degree.avif';
import degreeConfirmation from '../assets/images/certifications/degree-confirmation.avif';
import surveying from '../assets/images/certifications/surveying.avif';
import constructionEngineer from '../assets/images/certifications/construction-engineer.avif';
import contractingAccounts from '../assets/images/certifications/contracting-accounts.avif';
import proposalWriting from '../assets/images/certifications/proposal-writing.avif';
import streetDevelopment from '../assets/images/certifications/street-development.avif';
import alRimal from '../assets/images/certifications/al-rimal.avif';
import jabaliaInfrastructure from '../assets/images/certifications/jabalia-infrastructure.avif';
import supervisoryLeadership from '../assets/images/certifications/supervisory-leadership.avif';
import municipalSupervision from '../assets/images/certifications/municipal-supervision.avif';
import unrwaCivilEngineer from '../assets/images/certifications/unrwa-civil-engineer.avif';
import municipalWorks from '../assets/images/certifications/municipal-works.avif';

export const certificationGroups = [
  {
    id: 'academic-qualifications',
    title: 'Academic Qualifications',
    certificates: [
      {
        id: 'engineering-degree',
        image: engineeringDegree,
        title: 'Bachelor’s Degree in Construction and Building Engineering',
        date: '19 April 2004',
        description:
          'Awarded to Hani A. Y. Abu Saada by the Arab Academy for Science and Technology and Maritime Transport in February 2004. The certificate confirms a Bachelor Degree in Construction and Building Engineering and is dated 19 April 2004 in Alexandria.',
      },
      {
        id: 'degree-confirmation',
        image: degreeConfirmation,
        title: 'Official Bachelor of Engineering Degree Confirmation',
        date: '19 April 2004',
        description:
          'Issued by the Arab Academy for Science and Technology and Maritime Transport in Alexandria on 19 April 2004. This official letter confirms that Hani A. Y. Abu Saada obtained a Bachelor of Engineering degree in Construction and Building Engineering from the College of Engineering and Technology in February 2004, with a GPA of 2.40 and a recorded grade of Good.',
      },
    ],
  },
  {
    id: 'professional-training',
    title: 'Specialist Training',
    certificates: [
      {
        id: 'proposal-writing',
        image: proposalWriting,
        title: 'Proposal Writing',
        date: '8 March – 26 April 2005',
        description:
          'Awarded to Eng. Hani A. Abu Sada by the Training Centre of the Association of Engineers in Gaza, in cooperation with the Islamic University of Gaza, for completing an 18 hour English language training course in Proposal Writing. The course was held from 8 March to 26 April 2005 at the Association of Engineers in Gaza.',
      },
      {
        id: 'supervisory-leadership',
        image: supervisoryLeadership,
        title: 'Supervisory and Leadership Skills',
        date: '11–17 February 2007',
        description:
          'Awarded to Eng. Hany Abu Saada by the Training Centre of the Association of Engineers, Gaza Governorates, for completing a 15-hour training course in Supervisory and Leadership Skills, held from 11 to 17 February 2007.',
      },
      {
        id: 'contracting-accounts',
        image: contractingAccounts,
        title: 'Accounting Fundamentals in Contracting',
        date: '19 March – 2 April 2005',
        description:
          'Awarded to Eng. Hany Abu Saada by the Training Centre of the Association of Engineers, Gaza Governorates, for completing a 15 hour training course in Accounting Fundamentals in Contracting. The course ran from 19 March to 2 April 2005.',
      },
    ],
  },
  {
    id: 'professional-experience',
    title: 'Engineering Experience',
    certificates: [
      {
        id: 'construction-engineer',
        image: constructionEngineer,
        title: 'Construction Engineering at UNRWA',
        date: '4 March 2004 – 30 April 2005',
        description:
          'Issued by the United Nations Relief and Works Agency for Palestine Refugees in the Near East (UNRWA), Gaza Field Office, confirming that Hani A/Hamid Abu Sida worked as a Construction Engineer in the Technical Department in Jabalia under a Special Service Agreement from 4 March 2004 to 30 April 2005. The certificate bears the stamp of the UNRWA Gaza Job Creation Programme Management Team and references agreement number 44451.',
      },
      {
        id: 'surveying',
        image: surveying,
        title: 'Civil Engineering and Surveying Works',
        date: '4 February – 3 March 2004',
        description:
          'Issued by Arabs Surveyors Office, confirming that Eng. Hani Abu Sada worked as a civil engineer on surveying execution work from 4 February to 3 March 2004. The letter is signed by Mohamed Abu Ghaben, Managing Director.',
      },
      {
        id: 'street-development',
        image: streetDevelopment,
        title: 'Road Development in Northern Gaza',
        date: '1 May 2005 – 23 March 2006',
        description:
          'Issued by Technical Engineering Consulting Co., confirming that Eng. Hani A. Hamid Abu Sada worked as a civil engineer from 1 May 2005 to 23 March 2006 on the development of industrial area streets and Khalil Al Wazeer Street in the northern Gaza Strip. The letter is signed by Samir Manneh, Managing Director.',
      },
      {
        id: 'al-rimal',
        image: alRimal,
        title: 'Building Construction in Al Rimal',
        date: '1 April – 1 August 2006',
        description:
          'Issued by Technical Engineering Consulting Co., confirming that Eng. Hani A. Hamid Abu Sada worked as a civil engineer on the construction of the Said Samir Al Sheikh Ahmad Building in Al Rimal, Gaza, from 1 April to 1 August 2006. The employment confirmation is signed by Samir Manneh, Managing Director.',
      },
      {
        id: 'jabalia-infrastructure',
        image: jabaliaInfrastructure,
        title: 'Jabalia Infrastructure Development',
        date: '13 August 2006',
        description:
          'Issued by Khozendar Sons Company for Trading, Industry and Contracting, confirming that Eng. Hani A. Hamid Abu Sada was working as a civil engineer on Phase I of the infrastructure development project at Jabalia Camp and the surrounding areas from 2 August 2006. The letter was signed by Bahaa El Khozendar on 13 August 2006.',
      },
      {
        id: 'municipal-supervision',
        image: municipalSupervision,
        title: 'Municipal Field Research and Infrastructure Supervision',
        date: '20 February – 19 August 2007',
        description:
          'Issued by Beit Lahia Municipality under the Palestinian National Authority Ministry of Local Government, confirming that Eng. Hani Abd El Hamid Abu Sada worked under a special service agreement in cooperation with the UNRWA Job Creation Programme. He supervised field research to develop a municipal information database from 20 February to 1 April 2007. He subsequently supervised construction works on Aslan Street, including sewerage network installation, water works and paving, from 1 April to 19 August 2007. The certificate bears the signature of the Mayor of Beit Lahia Municipality, Mr Iz Al Deen Al Dahnoun.',
      },
      {
        id: 'unrwa-civil-engineer',
        image: unrwaCivilEngineer,
        title: 'Civil Engineering under the UNRWA Job Creation Programme',
        date: '24 February 2008',
        description:
          'Issued by the United Nations Relief and Works Agency for Palestine Refugees in the Near East (UNRWA), Gaza Field Office, on 24 February 2008. The certificate confirms that Hani A Hamid Yusef Abu Sada worked as a Civil Engineer in the Job Creation Programme (JCP) in Jabalia under a Special Service Agreement from 20 February to 19 August 2007. The document bears the UNRWA Gaza Job Creation Programme Management Team stamp and is referenced as SSA No. 114639.',
      },
      {
        id: 'municipal-works',
        image: municipalWorks,
        title: 'Municipal Works Supervision',
        date: '1 December 2007 – 1 April 2008',
        description:
          'Issued by Beit Lahia Municipality under the Palestinian National Authority Ministry of Local Government, confirming that Eng. Hani Abd El Hamid Abu Sada worked as a supervisor of municipal works under a special service agreement supported by COOPI. His responsibilities included oversight of labour and materials associated with the municipal works from 1 December 2007 to 1 April 2008. The certificate is signed by the Mayor of Beit Lahia, Mr Iz Al-Deen Al-Dahnoun.',
      },
    ],
  },
];

export const certifications = certificationGroups.flatMap(({ certificates }) => certificates);
