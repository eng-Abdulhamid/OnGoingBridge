import type { ImageMetadata } from 'astro';
import adoNet from '../assets/images/certifications/certificate-course-18.webp';
import databaseProjects from '../assets/images/certifications/certificate-course-17.webp';
import cSharpObjectOrientedProgramming from '../assets/images/certifications/certificate-course-16.webp';
import databaseConcepts from '../assets/images/certifications/certificate-course-15.webp';
import cSharpProgramming from '../assets/images/certifications/certificate-course-14.webp';
import algorithmsFive from '../assets/images/certifications/certificate-course-13.webp';
import dataStructures from '../assets/images/certifications/certificate-course-12.webp';
import cppObjectOrientedApplications from '../assets/images/certifications/certificate-course-11.webp';
import cppObjectOrientedConcepts from '../assets/images/certifications/certificate-course-10.webp';
import foundationsTwo from '../assets/images/certifications/certificate-course-09.webp';
import algorithmsFour from '../assets/images/certifications/certificate-course-08.webp';
import algorithmsThree from '../assets/images/certifications/certificate-course-07.webp';
import cppTwo from '../assets/images/certifications/certificate-course-06.webp';
import algorithmsTwo from '../assets/images/certifications/certificate-course-05.webp';
import cleanCode from '../assets/images/certifications/certificate-course-04.webp';
import cppOne from '../assets/images/certifications/certificate-course-03.webp';
import algorithmsOne from '../assets/images/certifications/certificate-course-02.webp';
import foundationsOne from '../assets/images/certifications/certificate-course-01.webp';
import tawjihi from '../assets/images/certifications/certificate-tawjihi.webp';

interface ProjectLink {
  title: string;
  href: string;
}

export interface Certification {
  id: string;
  title: string;
  image: ImageMetadata;
  description: readonly (string | ProjectLink)[];
}

export const certifications: readonly Certification[] = [
  {
    id: 'c-sharp-database-connectivity',
    title: 'C# & Database Connectivity (ADO.NET)',
    image: adoNet,
    description: [
      'Connecting C# applications to SQL Server was the next step in my development. Using ADO.NET, I implemented CRUD operations and parameterised queries to prevent SQL injection. I worked with DataReader, DataTable, DataView, DataSet and DataAdapter, and built a Contacts Management System using three-tier architecture, separating presentation, business logic and data access into distinct layers.',
    ],
  },
  {
    id: 'database-design-projects-and-practice',
    title: 'Database Design & SQL (Projects and Practice)',
    image: databaseProjects,
    description: [
      'Five database design projects gave me the opportunity to work with different business requirements, including clinics, libraries, sports clubs, car hire services and online shops. I then tackled 54 SQL problems involving complex joins, subqueries, aggregations, calculated columns and conditional logic. The practical work also covered GUIDs, importing datasets, restructuring data and querying hierarchical relationships.',
    ],
  },
  {
    id: 'object-oriented-programming-with-c-sharp',
    title: 'Object Oriented Programming with C#',
    image: cSharpObjectOrientedProgramming,
    description: [
      'Having previously studied OOP in C++, this course allowed me to explore how the same principles are implemented in C#. Particular attention went to properties, access modifiers, static constructors and the difference between method overriding and hiding. I also worked with composition, multiple interfaces, sealed and partial classes, and creating reusable .NET class libraries.',
    ],
  },
  {
    id: 'database-design-sql-level-one',
    title: 'Database Design & SQL (Level 1, Concepts and Practice)',
    image: databaseConcepts,
    description: [
      'Getting database design right was a key part of this course. I learnt to turn business requirements into entity-relationship diagrams and relational schemas, enforce data integrity through constraints and reduce redundancy through normalisation. Using SQL Server, I practised writing queries, joining tables, creating views and indexes, manipulating records and performing database backups and restores.',
    ],
  },
  {
    id: 'c-sharp-programming-level-one',
    title: 'C# Programming (Level 1)',
    image: cSharpProgramming,
    description: [
      'After working extensively with C++, the transition to C# felt quite natural. I explored the .NET ecosystem, including the CLR, garbage collection, JIT compilation and managed code. The practical side introduced me to desktop development with Windows Forms, where I worked with graphical interfaces, event handling, input validation, dialogue boxes and interactive controls.',
    ],
  },
  {
    id: 'algorithms-problem-solving-level-five',
    title: 'Algorithms & Problem Solving (Level 5)',
    image: algorithmsFive,
    description: [
      'Across eight C++ projects and their subsequent extensions, I put my knowledge of data structures, algorithms and OOP to practical use. The emphasis was on dealing with changing requirements, adding functionality without disrupting existing code and considering the performance implications of different solutions using Big O notation.',
    ],
  },
  {
    id: 'data-structures-level-one',
    title: 'Data Structures (Level 1)',
    image: dataStructures,
    description: [
      'Choosing the right data structure became a more deliberate part of my programming. Through Big O notation, I learnt to assess time and space complexity rather than judge performance by execution speed alone. Alongside working with arrays, vectors, stacks, queues and maps, I implemented singly and doubly linked lists from scratch in C++, including insertion, deletion and search operations.',
    ],
  },
  {
    id: 'object-oriented-programming-with-cpp-applications',
    title: 'Object Oriented Programming with C++ (Applications)',
    image: cppObjectOrientedApplications,
    description: [
      'Building a complete banking application in C++ was the core of this course. I applied OOP to separate responsibilities across classes, develop reusable utility and validation libraries, and organise the codebase. The implementation included client management, user authentication, access permissions, transaction logging, account transfers and currency exchange. I also covered template functions, template classes and practical use of interfaces.',
    ],
  },
  {
    id: 'object-oriented-programming-with-cpp-concepts',
    title: 'Object Oriented Programming with C++ (Concepts)',
    image: cppObjectOrientedConcepts,
    description: [
      'Moving from procedural programming to OOP changed the way I approached software design. I learnt how to model data and behaviour through classes, applying encapsulation, abstraction, inheritance and polymorphism in C++. I also worked with constructors, destructors, virtual functions, abstract classes and dynamic binding, putting these concepts into practice through calculator, string and date library projects.',
    ],
  },
  {
    id: 'programming-foundations-level-two',
    title: 'Programming Foundations (Level 2)',
    image: foundationsTwo,
    description: [
      'Understanding how software communicates over networks was the main reason for taking this course. I got to grips with TCP, IP addressing, DNS, routing, ports, sockets and HTTP protocols. Beyond networking, I explored how applications exchange data through APIs using JSON and XML, alongside software security, three-tier architecture and business intelligence.',
    ],
  },
  {
    id: 'algorithms-problem-solving-level-four',
    title: 'Algorithms & Problem Solving (Level 4)',
    image: algorithmsFour,
    description: [
      'The main focus of this course was tackling more demanding programming problems and expanding existing applications. Across 65 exercises, I worked on handling more complicated logic and improving the way I structured my solutions. I also extended the Bank Management System from the previous course and worked on an ATM System in C++.',
    ],
  },
  {
    id: 'algorithms-problem-solving-level-three',
    title: 'Algorithms & Problem Solving (Level 3)',
    image: algorithmsThree,
    description: [
      'At this stage, the focus was on putting my C++ knowledge into practice through 51 increasingly challenging programming problems. I worked on improving my approach to complex logic, refining solutions and applying more advanced programming techniques. The practical work involved developing and extending a ',
      {
        title: 'Bank Management System',
        href: 'https://github.com/eng-Abdulhamid/CPP-Bank-Management-System?utm_source=chatgpt.com',
      },
      ', covering client records, banking transactions, input validation and persistent file storage.',
    ],
  },
  {
    id: 'introduction-to-programming-with-cpp-level-two',
    title: 'Introduction to Programming with C++ (Level 2)',
    image: cppTwo,
    description: [
      'I wanted to get a better understanding of what happens when a C++ program runs. Using breakpoints, watches and the call stack, I learnt to trace execution and track down bugs. I also explored pointers, references, dynamic memory allocation and the differences between stack and heap memory, alongside working with vectors, recursion, exception handling and file operations.',
    ],
  },
  {
    id: 'algorithms-problem-solving-level-two',
    title: 'Algorithms & Problem Solving (Level 2)',
    image: algorithmsTwo,
    description: [
      'With another 50 more challenging programming problems, I began spotting common patterns and finding better ways to approach unfamiliar tasks. Comparing different solutions helped me recognise where my code could be improved. The course finished with two C++ projects, ',
      {
        title: 'Rock Paper Scissors',
        href: 'https://github.com/eng-Abdulhamid/rock-paper-scissors-cpp',
      },
      ' and a maths quiz game, bringing together the programming techniques I had practised so far.',
    ],
  },
  {
    id: 'algorithms-problem-solving-clean-code-solutions',
    title: 'Algorithms & Problem Solving (Level 1, Clean Code Solutions)',
    image: cleanCode,
    description: [
      'Rather than simply getting the right output, I focused on how well my code was structured. I revisited the previous 50 problems in C++, applying clean code principles and the Divide and Conquer approach. I learnt to give each function a clear responsibility, cut out unnecessary repetition and make my solutions easier to maintain, debug and extend.',
    ],
  },
  {
    id: 'introduction-to-programming-with-cpp-level-one',
    title: 'Introduction to Programming with C++ (Level 1)',
    image: cppOne,
    description: [
      'C++ was my first step into writing actual programs. I got familiar with data types, operators, conditions and loops, alongside using functions to keep my code organised and reusable. Working with arrays, structures and enums also helped me understand how to handle data properly and turn the logic behind a problem into working code.',
    ],
  },
  {
    id: 'algorithms-problem-solving-level-one',
    title: 'Algorithms & Problem Solving (Level 1)',
    image: algorithmsOne,
    description: [
      'I learnt how to break down problems, work through them logically and map out solutions using flowcharts. Working through 50 problems without writing any code helped me focus on the logic itself rather than programming syntax. I became more comfortable identifying inputs, outputs and decision points before turning a solution into code.',
    ],
  },
  {
    id: 'programming-foundations-level-one',
    title: 'Programming Foundations (Level 1)',
    image: foundationsOne,
    description: [
      'Before getting into coding, I wanted to understand what actually goes on inside a computer. I got to grips with binary, hexadecimal and octal, how computers store and process data, and how programming languages work behind the scenes. I also picked up the basics of networking, variables and computational operations before moving on to C++.',
    ],
  },
  {
    id: 'tawjihi-scientific-stream',
    title: 'General Secondary Education Certificate (Tawjihi, Scientific Stream)',
    image: tawjihi,
    description: [
      'Throughout my secondary education in Gaza, I worked hard to achieve an overall grade of 93.4% in the Scientific Stream, completing my Palestinian General Secondary Education (Tawjihi) with excellent results. Mathematics was one of my strongest subjects, scoring 189 out of 200, alongside 95% in Information Technology, 91% in Chemistry and 90% in Physics.',
    ],
  },
];
