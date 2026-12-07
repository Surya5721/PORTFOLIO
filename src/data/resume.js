export const RESUME_DATA = {
  name: 'SURYA S',
  shortName: 'Surya',
  role: 'Software Developer',
  tagline: 'Java & Backend Automation',
  location: 'Chennai, Tamil Nadu, India',
  phone: '+91-7639017007',
  email: 'suryaspr3@gmail.com',
  links: {
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
  },
  summary:
    'Software Developer with over one year of experience in application development, debugging and maintenance. Familiar with Java, Spring Boot, REST APIs and MySQL. Project experience includes automating GPS data collection and supporting fleet applications that track vehicle distance, driver attendance and fuel usage during tyre tests.',
  highlights: [
    { label: 'Experience', value: '1+ Yr', detail: 'Backend & Fleet Ops' },
    { label: 'Per Day Fleet Ops', value: 'Telemetry Testing', detail: 'Daily Tyre & GPS Monitoring' },
    { label: 'Core Stack', value: 'Java / Spring', detail: 'REST APIs, Selenium & MySQL' },
  ],
  techNodes: [
    {
      id: 'java',
      label: 'Java & Spring Boot',
      category: 'Backend Core',
      color: 0xf59e0b,
      summary:
        'Scheduled Spring Boot services collecting vehicle GPS records, handling retry logic, and powering fleet backend distance reports.',
      tags: ['Java', 'Spring Boot', 'Scheduled Jobs'],
    },
    {
      id: 'selenium',
      label: 'Selenium WebDriver',
      category: 'Browser Automation',
      color: 0x22d3ee,
      summary:
        'Headless browser automation signing into the MapMyIndia tracking portal, extracting paginated vehicle listings with smart login retries.',
      tags: ['Selenium WebDriver', 'Headless Browser', 'Pagination'],
    },
    {
      id: 'rest',
      label: 'REST API Integration',
      category: 'Data Transport',
      color: 0x38bdf8,
      summary:
        'Dispatches extracted vehicle movement telemetry via HTTP POST requests to PHP backend endpoints for real-time trip reporting.',
      tags: ['REST APIs', 'HTTP POST', 'PHP Endpoints'],
    },
    {
      id: 'mysql',
      label: 'MySQL Database',
      category: 'Persistence',
      color: 0xfbbf24,
      summary:
        'Stores GPS records, driver attendance, fuel logs, and per-day telemetry testing distance reports.',
      tags: ['MySQL', 'SQL', 'Telemetry Storage'],
    },
    {
      id: 'android',
      label: 'Android (Java)',
      category: 'Mobile Field App',
      color: 0x34d399,
      summary:
        'Mobile application used by drivers to mark trips as started, in progress, or completed, plus shift attendance and fuel entries.',
      tags: ['Android Studio', 'Java', 'Trip Tracking'],
    },
    {
      id: 'php',
      label: 'PHP & Web Dashboard',
      category: 'Fleet Operations UI',
      color: 0xa78bfa,
      summary:
        'Centralized HTML/PHP dashboard unifying vehicle movement, trip status, and driver records into a single daily operational view.',
      tags: ['PHP', 'HTML', 'CSS', 'JavaScript'],
    },
  ],
  skills: [
    {
      group: 'Programming Languages',
      items: ['Java', 'PHP', 'Python', 'JavaScript', 'SQL'],
    },
    {
      group: 'Frameworks & Backend',
      items: ['Spring Boot', 'REST API Integration', 'Scheduled Jobs'],
    },
    {
      group: 'Automation',
      items: [
        'Selenium WebDriver',
        'Browser Automation',
        'Paginated Data Extraction',
        'Login Retries',
      ],
    },
    {
      group: 'Databases',
      items: ['MySQL'],
    },
    {
      group: 'Web & Mobile Development',
      items: ['HTML', 'CSS', 'Android Development with Java'],
    },
    {
      group: 'Tools & Platforms',
      items: ['Git', 'GitHub', 'Maven', 'Android Studio'],
    },
  ],
  experience: [
    {
      company: 'LET US SUPPORT',
      role: 'Software Developer',
      period: 'January 2026 – Present',
      location: 'Chennai, Tamil Nadu',
      bullets: [
        'Review fleet operations requirements with the development team and contribute updates to the tools drivers use to record trips, attendance and fuel entries.',
        'Support the Java and Spring Boot service that collects vehicle GPS records and transfers them to the fleet backend for use in daily distance reports.',
        'Investigate missing vehicle updates by tracing records from the tracking portal through the scheduled collection job to the backend API.',
        'Help maintain trip and driver views in the fleet application so operations staff can review recorded journeys alongside the distance each vehicle covered.',
      ],
    },
  ],
  projects: [
    {
      id: 'gps-automation',
      title: 'Vehicle GPS Data Automation',
      subtitle: 'Automated Telemetry Extraction & Resilient Delivery Pipeline',
      technologies: ['Java', 'Spring Boot', 'Selenium WebDriver', 'REST APIs'],
      bullets: [
        'A scheduled Spring Boot job launches a headless browser, signs in to the MapMyIndia tracking portal and opens the vehicle listing to collect GPS updates.',
        'Selenium WebDriver reads vehicle records across successive pages of the listing. If a login attempt fails, the service waits before retrying and limits the number of attempts.',
        'The service sends the extracted records to a PHP endpoint through HTTP POST requests, supplying the fleet application with vehicle movement data for trip reporting.',
      ],
      pipeline: [
        {
          step: '01',
          name: 'Spring Scheduler',
          desc: 'Triggers periodic GPS collection cycles automatically.',
          color: 0xf59e0b,
        },
        {
          step: '02',
          name: 'Selenium Headless',
          desc: 'Signs into MapMyIndia & handles backoff login retries.',
          color: 0x22d3ee,
        },
        {
          step: '03',
          name: 'Paginated Parser',
          desc: 'Reads vehicle GPS rows across successive listing pages.',
          color: 0x38bdf8,
        },
        {
          step: '04',
          name: 'HTTP POST Relay',
          desc: 'Streams structured movement telemetry to PHP REST API.',
          color: 0x34d399,
        },
      ],
    },
    {
      id: 'tyre-fleet',
      title: 'Tyre Testing & Fleet Management System',
      subtitle: 'End-to-End Driver Telemetry, Fuel & Per-Day Telemetry Testing',
      technologies: ['Java', 'Android', 'PHP', 'MySQL', 'HTML'],
      bullets: [
        'The LUS application uses GPS records stored in MySQL to show the distance each driver covers during tyre tests. Operations staff use this data to review per-day telemetry testing progress and vehicle coverage.',
        'Drivers use the Android app to mark a trip as started, in progress or completed. They also record attendance and fuel entries during their shifts.',
        'A PHP and HTML dashboard brings vehicle movement, trip status and driver records into one view so the fleet team can review the day’s runs for each vehicle.',
      ],
      pipeline: [
        {
          step: '01',
          name: 'Android Driver App',
          desc: 'Logs trip status (started/in-progress/completed), attendance & fuel.',
          color: 0x34d399,
        },
        {
          step: '02',
          name: 'MySQL Telemetry',
          desc: 'Persists vehicle GPS coordinates, shift logs & odometer deltas.',
          color: 0xfbbf24,
        },
        {
          step: '03',
          name: 'Telemetry Testing',
          desc: 'Computes per-day tyre test distance & telemetry metrics per driver.',
          color: 0xf59e0b,
        },
        {
          step: '04',
          name: 'Fleet Ops Dashboard',
          desc: 'Unified PHP & HTML view of vehicle runs, status & driver records.',
          color: 0xa78bfa,
        },
      ],
    },
  ],
  education: {
    institution: 'Mahendra Engineering College',
    degree: 'B.Tech in Information Technology',
    period: '2020 – 2024',
    location: 'Namakkal, Tamil Nadu',
    score: 'Percentage: 78%',
  },
  languages: ['Tamil', 'English'],
};
