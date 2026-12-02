// Authentic course catalogue for SkillsHub.ng
// Covers CAC & Regulatory Compliance (SCUML, Tax, Trademark), Paid Ads, AI, Marketing/Sales & Tech

export const mockCourses = [
  {
    id: 1,
    title: "CAC Pre-Incorporation Mastery (Business Name, LLC & NGO)",
    category: "CAC & Regulatory Compliance",
    instructor: "Coach Queen",
    price: 30000,
    duration: "4 Weeks",
    level: "Beginner to Pro",
    thumbnail: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80",
    description:
      "Step-by-step practical guide to name reservation, Business Name, Limited Liability Company (LLC), and Incorporated Trustees registration on the CAC CRP portal.",
    lessons: [
      { id: 101, title: "Navigating the CAC Company Registration Portal (CRP)", duration: "20 mins", isFreePreview: true },
      { id: 102, title: "Name Search, Reservation & Prohibited Words", duration: "25 mins", isFreePreview: false },
      { id: 103, title: "Filing LLC & Incorporated Trustees Applications", duration: "45 mins", isFreePreview: false }
    ]
  },
  {
    id: 2,
    title: "CAC Post-Incorporation & Annual Returns Filing",
    category: "CAC & Regulatory Compliance",
    instructor: "Coach Queen",
    price: 35000,
    duration: "4 Weeks",
    level: "Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80",
    description:
      "Master post-incorporation filings including Annual Returns, Change of Directors/Shareholders, Increase in Share Capital, and Status Reports.",
    lessons: [
      { id: 201, title: "Understanding CAC Compliance & Penalty Avoidance", duration: "18 mins", isFreePreview: true },
      { id: 202, title: "Filing Annual Returns Step-by-Step", duration: "35 mins", isFreePreview: false },
      { id: 203, title: "Share Allotment, Director Changes & Certified True Copies", duration: "40 mins", isFreePreview: false }
    ]
  },
  {
    id: 3,
    title: "How to File Taxes in Nigeria (NRS & REV360)",
    category: "CAC & Regulatory Compliance",
    instructor: "Coach Queen",
    price: 35000,
    duration: "3 Weeks",
    level: "All Levels",
    thumbnail: "https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?auto=format&fit=crop&w=800&q=80",
    description:
      "Practical guide to TIN generation, VAT, Company Income Tax (CIT), PAYE, Withholding Tax, and filing returns smoothly on TaxPro Max.",
    lessons: [
      { id: 301, title: "Understanding Nigerian Tax Types & TIN Verification", duration: "22 mins", isFreePreview: true },
      { id: 302, title: "Filing Monthly VAT & Annual Returns on TaxPro Max", duration: "40 mins", isFreePreview: false }
    ]
  },
  {
    id: 4,
    title: "How to Apply for Trademark Registration in Nigeria",
    category: "CAC & Regulatory Compliance",
    instructor: "Coach Queen",
    price: 30000,
    duration: "2 Weeks",
    level: "Beginner to Pro",
    thumbnail: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80",
    description:
      "Learn intellectual property protection, trademark availability searches, class selection, filing applications, and securing Acceptance & Certificate.",
    lessons: [
      { id: 401, title: "Trademark Classes & Conducting Availability Searches", duration: "20 mins", isFreePreview: true },
      { id: 402, title: "Filing Trademark Applications & Tracking Acceptance", duration: "32 mins", isFreePreview: false }
    ]
  },
  {
    id: 5,
    title: "How to Apply for SCUML Certificate (EFCC Compliance)",
    category: "CAC & Regulatory Compliance",
    instructor: "Coach Queen",
    price: 30000,
    duration: "2 Weeks",
    level: "All Levels",
    thumbnail: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    description:
      "Complete walkthrough for Designated Non-Financial Businesses & Professions (DNFBPs) to prepare documents and obtain SCUML certification for corporate bank accounts.",
    lessons: [
      { id: 501, title: "Who Needs SCUML & Required Document Checklist", duration: "18 mins", isFreePreview: true },
      { id: 502, title: "Submitting Your SCUML Application Online Without Errors", duration: "30 mins", isFreePreview: false }
    ]
  },
  {
    id: 6,
    title: "How to Become a Certified Business Consultant",
    category: "Business Consulting & Career",
    instructor: "Coach Queen",
    price: 40000,
    duration: "5 Weeks",
    level: "All Levels",
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80",
    description:
      "Package your expertise, structure corporate advisory retainers, pitch SMEs and enterprises, and build a profitable consulting firm.",
    lessons: [
      { id: 601, title: "Structuring Your Consulting Offers & Pricing", duration: "25 mins", isFreePreview: true },
      { id: 602, title: "Client Onboarding, Proposals & Corporate Retainers", duration: "38 mins", isFreePreview: false }
    ]
  },
  {
    id: 7,
    title: "Customer Support & Service Representative Mastery",
    category: "Business Consulting & Career",
    instructor: "Coach Queen",
    price: 20000,
    duration: "3 Weeks",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1534536281715-e28d76689b4d?auto=format&fit=crop&w=800&q=80",
    description:
      "Master professional communication, CRM ticketing tools, conflict resolution, and customer retention skills for local and remote roles.",
    lessons: [
      { id: 701, title: "Customer Communication Etiquette & Empathy", duration: "20 mins", isFreePreview: true },
      { id: 702, title: "Handling Difficult Clients & CRM Ticket Workflows", duration: "34 mins", isFreePreview: false }
    ]
  },
  {
    id: 8,
    title: "Full Marketing & Sales Mastery Course",
    category: "Marketing & Sales",
    instructor: "Coach Queen",
    price: 35000,
    duration: "5 Weeks",
    level: "All Levels",
    thumbnail: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80",
    description:
      "Learn end-to-end marketing strategy, lead generation funnels, persuasive copywriting, objection handling, and closing high-ticket sales.",
    lessons: [
      { id: 801, title: "Building a High-Converting Sales Funnel", duration: "26 mins", isFreePreview: true },
      { id: 802, title: "Sales Scripts, Follow-Up Systems & Closing Deals", duration: "40 mins", isFreePreview: false }
    ]
  },
  {
    id: 9,
    title: "Social Media Management & Brand Growth",
    category: "Marketing & Sales",
    instructor: "Coach Queen",
    price: 25000,
    duration: "4 Weeks",
    level: "Beginner to Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80",
    description:
      "Manage business pages across Instagram, Facebook, LinkedIn, TikTok, and X with content calendars, analytics reporting, and community growth.",
    lessons: [
      { id: 901, title: "Content Pillars, Calendars & Page Optimization", duration: "22 mins", isFreePreview: true },
      { id: 902, title: "Analytics Reporting & Managing Multiple Client Accounts", duration: "35 mins", isFreePreview: false }
    ]
  },
  {
    id: 10,
    title: "Content Creation & Monetization Bootcamp",
    category: "AI & Content Creation",
    instructor: "Coach Queen",
    price: 25000,
    duration: "3 Weeks",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&w=800&q=80",
    description:
      "Plan, script, shoot, and edit engaging educational and promotional videos using just your smartphone and modern editing apps.",
    lessons: [
      { id: 1001, title: "Hook Writing, Scripting & Smartphone Lighting Setup", duration: "20 mins", isFreePreview: true },
      { id: 1002, title: "CapCut Editing & Turning Views into Paying Clients", duration: "36 mins", isFreePreview: false }
    ]
  },
  {
    id: 11,
    title: "AI Video Creation & Commercial Storytelling",
    category: "AI & Content Creation",
    instructor: "Coach Queen",
    price: 25000,
    duration: "3 Weeks",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80",
    description:
      "Produce studio-quality promotional videos, AI avatars, voiceovers, and social reels using modern AI video generation tools.",
    lessons: [
      { id: 1101, title: "Scripting & Prompting for AI Video Tools", duration: "19 mins", isFreePreview: true },
      { id: 1102, title: "AI Avatars, Lip-Sync & Commercial Editing", duration: "36 mins", isFreePreview: false }
    ]
  },
  {
    id: 12,
    title: "AI Image Creation & Brand Visual Design",
    category: "AI & Content Creation",
    instructor: "Coach Queen",
    price: 20000,
    duration: "2 Weeks",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80",
    description:
      "Generate photorealistic product mockups, ad creatives, and brand visuals using Midjourney, DALL-E, and advanced prompt engineering.",
    lessons: [
      { id: 1201, title: "Prompt Architecture for Photorealistic Visuals", duration: "16 mins", isFreePreview: true },
      { id: 1202, title: "Creating Consistent Brand Assets & Ad Graphics", duration: "32 mins", isFreePreview: false }
    ]
  },
  {
    id: 13,
    title: "Meta Advertising Mastery (Facebook & Instagram Ads)",
    category: "Paid Advertising",
    instructor: "Coach Queen",
    price: 25000,
    duration: "3 Weeks",
    level: "All Levels",
    thumbnail: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=800&q=80",
    description:
      "Set up Business Manager, install Meta Pixel, target high-converting Nigerian and global audiences, and scale profitable Facebook & Instagram campaigns.",
    lessons: [
      { id: 1301, title: "Meta Business Suite & Ad Account Setup", duration: "22 mins", isFreePreview: true },
      { id: 1302, title: "Audience Targeting, Retargeting & Pixel Tracking", duration: "38 mins", isFreePreview: false }
    ]
  },
  {
    id: 14,
    title: "LinkedIn Advertising for B2B & Corporate Growth",
    category: "Paid Advertising",
    instructor: "Coach Queen",
    price: 30000,
    duration: "3 Weeks",
    level: "Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1616469829581-73993eb86b02?auto=format&fit=crop&w=800&q=80",
    description:
      "Reach decision-makers, founders, and corporate executives using LinkedIn Campaign Manager, Sponsored Content, and Lead Gen Forms.",
    lessons: [
      { id: 1401, title: "LinkedIn Campaign Manager Fundamentals", duration: "20 mins", isFreePreview: true },
      { id: 1402, title: "B2B Lead Generation & Job Title Targeting", duration: "35 mins", isFreePreview: false }
    ]
  },
  {
    id: 15,
    title: "TikTok & X (Twitter) Advertising Bootcamp",
    category: "Paid Advertising",
    instructor: "Coach Queen",
    price: 25000,
    duration: "3 Weeks",
    level: "Beginner to Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1611605698335-8b1569810432?auto=format&fit=crop&w=800&q=80",
    description:
      "Create viral short-form video ads on TikTok Ads Manager and run high-engagement promoted campaigns on X (formerly Twitter).",
    lessons: [
      { id: 1501, title: "TikTok Ads Manager & Spark Ads Setup", duration: "24 mins", isFreePreview: true },
      { id: 1502, title: "Running High-Converting X Ad Campaigns", duration: "30 mins", isFreePreview: false }
    ]
  },
  {
    id: 16,
    title: "YouTube, Google & ChatGPT Search Advertising",
    category: "Paid Advertising",
    instructor: "Coach Queen",
    price: 35000,
    duration: "4 Weeks",
    level: "Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?auto=format&fit=crop&w=800&q=80",
    description:
      "Capture high-intent buyers through Google Search Ads, YouTube Video Ads, and emerging AI/ChatGPT search advertising strategies.",
    lessons: [
      { id: 1601, title: "Google Search Keyword Research & Bidding", duration: "28 mins", isFreePreview: true },
      { id: 1602, title: "YouTube In-Stream Ads & AI Search Positioning", duration: "42 mins", isFreePreview: false }
    ]
  },
  {
    id: 17,
    title: "Full-Stack Web Development Bootcamp",
    category: "Software Development",
    instructor: "Lynda Umeji",
    price: 45000,
    duration: "12 Weeks",
    level: "Beginner to Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
    description:
      "Master HTML5, CSS3, JavaScript, React, Node.js, Express, and MySQL by building real-world web applications from scratch.",
    lessons: [
      { id: 1701, title: "Introduction to Web Architecture", duration: "18 mins", isFreePreview: true },
      { id: 1702, title: "React Components, Props & State", duration: "45 mins", isFreePreview: false }
    ]
  },
  {
    id: 18,
    title: "Data Analytics with Excel, SQL & Power BI",
    category: "Data & Business",
    instructor: "Coach Queen",
    price: 40000,
    duration: "8 Weeks",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    description:
      "Turn raw business data into actionable executive dashboards using Microsoft Excel, MySQL queries, and Power BI.",
    lessons: [
      { id: 1801, title: "Data Cleaning Best Practices", duration: "25 mins", isFreePreview: true },
      { id: 1802, title: "Writing Your First SQL Queries", duration: "38 mins", isFreePreview: false }
    ]
  }
];