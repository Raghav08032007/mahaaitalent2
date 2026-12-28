// All repeated copy lives here. Edit this file to change services, sectors, terms and articles.
window.MAHA = {
  email: 'mahaaitalent@global.com',
  phone: '+65 8010 1122',
  // Set this to your own API address (for example a Flask route) to receive enquiries as JSON.
  // While it is empty, the form prepares an email for the visitor to send.
  leadEndpoint: '',
  // On your own computer the site uses this address by itself:
  localEndpoint: 'http://localhost:5001/api/leads',

  services: [
    { name: 'Candidate sourcing and shortlisting', short: 'Sourcing',
      line: 'Targeted sourcing, role alignment and a qualified shortlist.',
      inc: 'Role briefing, search plan, candidate outreach, screening and short notes on each person.',
      send: 'The role, location and must-have skills.', get: 'A shortlist of qualified candidates, matched to the role.' },
    { name: 'Executive search support', short: 'Executive search',
      line: 'Research-led identification and engagement of senior, leadership and specialist talent.',
      inc: 'Target company lists, leadership research, discreet first contact and background notes.',
      send: 'The mandate and the kind of leader your client wants.', get: 'Identified and engaged leaders to support your search.' },
    { name: 'Talent mapping', short: 'Talent mapping',
      line: 'Market and competitor mapping, talent pools and skills availability.',
      inc: 'Employers, team structures, likely levels, locations and the size of each talent pool.',
      send: 'The skill, the market and the competitors that matter.', get: 'A picture of who has the skill, and where they work.' },
    { name: 'Recruitment market research', short: 'Market research',
      line: 'Salary benchmarks, talent availability, skills trends and market insight.',
      inc: 'Salary ranges, availability by location, skills trends and points for your client pitch.',
      send: 'The question your client keeps asking.', get: 'Hiring intelligence you can take into the client meeting.' },
    { name: 'AI-enabled recruitment intelligence', short: 'AI intelligence',
      line: 'Practical use of AI and modern sourcing tools, with a focus on quality and compliance.',
      inc: 'Smarter search strings, faster profile reading and outreach drafts, with a person checking each result.',
      send: 'Where your search or research is slow.', get: 'Faster talent discovery and better recruitment productivity.' },
    { name: 'Recruitment delivery support', short: 'Delivery support',
      line: 'Several assignments managed for you, from submission to feedback.',
      inc: 'Submission tracking, interview coordination, turnaround checks and duplicate prevention.',
      send: 'Your open assignments and the way your team works.', get: 'Steady delivery without extra headcount.' }
  ],

  sectors: [
    { id: 'technology', name: 'Technology, SaaS and digital', short: 'Technology', roles: 'Software engineers, product managers, solutions architects, account executives, customer success managers' },
    { id: 'engineering', name: 'Engineering and industrial', short: 'Engineering', roles: 'Engineering managers, project managers, process engineers, plant managers, maintenance and operations leaders' },
    { id: 'logistics', name: 'Logistics, shipping and supply chain', short: 'Logistics', roles: 'Supply chain, logistics, operations and transport managers, procurement and planning specialists' },
    { id: 'sales', name: 'Sales, commercial and business development', short: 'Sales', roles: 'Account executives, business development and sales managers, commercial leaders, partnerships and alliances managers' },
    { id: 'retail', name: 'Retail, FMCG and e-commerce', short: 'Retail', roles: 'Category, brand, e-commerce and marketing managers, merchandising and store operations leaders' },
    { id: 'professional', name: 'Professional and corporate services', short: 'Professional', roles: 'HR, finance, operations and project managers, legal and compliance specialists, shared services leaders' }
  ],

  terms: [
    ['Non-exclusive', 'Work with us on a flexible, non-exclusive basis.'],
    ['Assignment-based', 'Targeted sourcing, screening and qualified shortlists for the assignments you choose.'],
    ['Confidential', 'Candidate information is handled confidentially and professionally.'],
    ['Agreed candidate ownership', 'Clear, transparent terms on ownership and submission, settled before work starts.'],
    ['Direct founder involvement', 'Every engagement is led and delivered by an experienced recruitment professional.'],
    ['Flexible delivery', 'Project-based or ongoing support, scaled to what you need to deliver.']
  ],

  articles: [
    { film: 'singapore', topic: 'Talent markets', title: 'What the 2026 hiring numbers mean for your agency',
      sum: 'Employers still cannot find skilled people, and agencies say sourcing is what holds them back.',
      body: ['Three sets of figures from 2026 point the same way.',
        'First, demand. Singapore had 68,000 open jobs in September 2026, slightly fewer than in June. Openings for professionals and managers fell further, to 37,100. Clients are choosier, so a vague shortlist is easier to reject.',
        'Second, scarcity. In ManpowerGroup’s survey, 71% of employers in Singapore and 82% in India reported difficulty hiring skilled people. In Singapore, AI development and AI literacy are now the hardest skills to find, with engineering close behind.',
        'Third, capacity. In a survey by Atlas, 37% of agency recruiters named candidate sourcing as the main thing slowing placements, just ahead of slow client feedback.',
        'Put together, the agencies that win are likely to be those that can reach further into a small pool, and show the client how small it is. That is what talent mapping and extra sourcing capacity are for.'],
      sources: [['Ministry of Manpower, labour market report, third quarter 2026', 'https://www.mom.gov.sg/newsroom/press-releases/2026/1221-labour-market-report-3q-2026'], ['ManpowerGroup, 2026 talent shortage survey, Singapore', 'https://www.manpower.com.sg/en/insights/blogs/2026/02/ai-skills-become-singapores-hardest-to-fill-capability-even-as-talent-scarcity-eases'], ['ManpowerGroup, 2026 talent shortage survey, Asia Pacific', 'https://en.prnasia.com/releases/apac/ai-skills-emerge-as-apme-s-hardest-to-find-competencies-manpowergroup-s-2026-global-talent-shortage-survey-523179.shtml'], ['Atlas, agency recruitment report 2026', 'https://recruitwithatlas.com/resources/agency-recruitment-report-2026/']] },
    { film: 'mapping', topic: 'Talent intelligence', title: 'Why talent mapping should precede recruitment',
      sum: 'A map gives your agency market visibility, stronger pipelines and a better conversation at the pitch.',
      body: ['Most searches start with a job description and a deadline. The first week then goes on learning what a map would have shown on day one: which companies employ these people, what the job is called there, and how many of them exist.',
        'A talent map answers those questions before the clock starts. It lists the employers that matter, the teams inside them, the likely levels, and the places where the skill is thin.',
        'It also changes the client meeting. When a brief asks for a rare mix of skills at a modest salary, you can show the size of that pool and discuss which requirement could move.',
        'Start small. Pick the one role you are asked for most often, map ten employers, and use it in your next pitch.'] },
    { film: 'ai', topic: 'AI and automation', title: 'How AI is changing recruitment sourcing',
      sum: 'Where it saves time, and where a recruiter still has to decide.',
      body: ['AI is good at breadth. It can suggest alternative job titles, turn a brief into search strings, and summarise long profiles so a recruiter reads the right ones first.',
        'It is weaker at judgement. It cannot tell whether a candidate would really move, whether a career gap matters, or whether a client will warm to someone.',
        'It can also repeat the bias in past hiring. If it ranks people by likeness to earlier hires, the shortlist narrows without anyone choosing that.',
        'A sensible split is to let AI widen the search and prepare the reading, and have a person review each profile before it reaches a client.'] },
    { film: 'compass', topic: 'Recruitment strategy', title: 'Moving beyond vacancy filling',
      sum: 'Why agencies win more by advising earlier.',
      body: ['An agency that only receives vacancies competes on speed and fee. An agency that helps shape the vacancy competes on knowledge.',
        'The shift can be modest. Bring one useful observation to each client call: a skill that is getting harder to find, a competitor that is hiring, a location with a deeper pool.',
        'Over time the client starts calling before the role is written. That is when requirements, salary and timeline can still change.',
        'Extra sourcing capacity helps here, because consultants who search all day have little time left to advise.'] },
    { film: 'desk', topic: 'Talent markets', title: 'Understanding skills supply and demand',
      sum: 'How to read market signals and plan where to source.',
      body: ['Supply is not the number of people with a skill. It is the number who have it, at the right level, in reach of the job, and open to a move.',
        'Demand leaves traces: the same role advertised by several rivals, adverts that reappear, job titles that drift upwards, or salaries that suddenly show in the text.',
        'Compare the two by location. A role that is crowded in one city may be easier in another, or with remote work.',
        'Write down what you see each month for one role. Three months of simple notes beat a single large report.'] },
    { film: 'boardroom', topic: 'Executive search', title: 'Building effective leadership talent pipelines',
      sum: 'Identify, engage and stay in touch before the role opens.',
      body: ['Senior people rarely apply. Most are reached through a conversation that began well before the vacancy did.',
        'Begin with a short list of roles your clients will need again. For each, identify leaders one level below and at the same level elsewhere.',
        'Make first contact useful and without pressure. Ask about their market, share something relevant, and record what would make them consider a move.',
        'Then keep in touch at a steady, respectful pace. When the mandate arrives, you are calling someone who already knows you.'] }
  ]
};
