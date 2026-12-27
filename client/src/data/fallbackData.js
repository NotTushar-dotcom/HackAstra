/* Built-in frontend fallback matching server/src/seed/seedData.js
   Ensures all sections render cleanly even when the frontend is hosted
   standalone on Vercel before VITE_API_URL is connected to the Express/MongoDB backend. */

export const FALLBACK_CONFIG = {
  event: {
    name: "HackAstra 1.0",
    tagline: "Kurukshetra of Code",
    hindiTagline: "कुरुक्षेत्र ऑफ कोड",
    hindiMotto: "विचार से हकीकत तक",
    domain: "https://hackastra.xyz/",
    startISO: "2027-02-26T10:00:00+05:30",
    endISO: "2027-02-27T10:00:00+05:30",
    displayDate: "26–27 Feb 2027",
    duration: "24 Hours · In-Person",
    venueName: "GL Bajaj Group of Institutions",
    venueFull: "GL Bajaj Group of Institutions, Mathura, Uttar Pradesh, India",
    cityState: "Mathura, Uttar Pradesh, India",
    mapEmbedUrl:
      "https://www.google.com/maps?q=GL+Bajaj+Group+of+Institutions+Mathura+Uttar+Pradesh&output=embed",
    mapDirectionsUrl:
      "https://www.google.com/maps/search/?api=1&query=GL+Bajaj+Group+of+Institutions+Mathura+Uttar+Pradesh",
    organizersShort: "ELLUSION × IEEE SB STB15661",
    organizersFull: "ELLUSION × GL Bajaj Group of Institutions · IEEE Student Branch STB15661",
    email: "ellusion@glbajajgroup.org",
    sponsorEmail: "ellusion@glbajajgroup.org",
    registrationOpen: true,
    registrationUrl: "https://unstop.com/p/hackastra10-ellusion-the-technical-society-1870235",
    /* Two mandatory registration links: Step 01 (Participate / Unstop) & Step 02 (Goodies / Growth Loop) */
    registrationPlatforms: [
      {
        id: "participate",
        step: "01",
        name: "Register to Participate",
        badge: "",
        url: "https://unstop.com/p/hackastra10-ellusion-the-technical-society-1870235",
        variant: "gold",
      },
      {
        id: "goodies",
        step: "02",
        name: "Unlock Your Goodies",
        badge: "Mandatory",
        url: "https://www.growth-loop.in/?page=events&ev=7d47718e-df97-49ad-8047-ccc7aee54cfa&ref=secretory-a70e2b",
        variant: "cream",
      },
    ],
    prospectusUrl: "/assets/prospectus.pdf",
  },
  socials: {
    instagram: "https://www.instagram.com/ellusion_glbgim/",
    linkedin: "",
    x: "",
    youtube: "",
    discord: "",
  },
  marquees: {
    top: ["BEYOND TIME", "BEYOND SPACE", "KURUKSHETRA OF CODE", "विचार से हकीकत तक"],
    bottom: [
      "24 HOURS",
      "BUILD",
      "INNOVATE",
      "SHIP",
      "AI / GENAI",
      "WEB 3.0",
      "HEALTHTECH",
      "EDTECH",
      "FINTECH",
      "SUSTAINABILITY",
      "OPEN INNOVATION",
    ],
  },
  stats: [
    { value: "24", label: "Hours of Hacking", note: "Non-stop offline sprint" },
    { value: "7", label: "Innovation Tracks", note: "Plus sponsor bounties" },
    { value: "TBA", label: "Prize Pool & Swag", note: "Cash, trophies & perks" },
    { value: "National", label: "Builder Community", note: "GL Bajaj, Mathura" },
  ],
  coHosts: [
    { name: "ELLUSION", role: "Lead Organizing Club", subtitle: "GL Bajaj Group of Institutions" },
    { name: "GL Bajaj Group of Institutions", role: "Host Institution", subtitle: "Mathura, Uttar Pradesh" },
    { name: "IEEE Student Branch", role: "Technical Co-Host", subtitle: "Branch Code: STB15661" },
  ],
  prizes: [
    { rank: "2nd", title: "First Runner-Up", amount: "Revealing Soon", note: "Cash prize + Winner Trophy + Sponsor Perks + Certificates", accent: "cream" },
    { rank: "1st", title: "Grand Champion", amount: "Revealing Soon", note: "Top Cash Prize + Championship Trophy + Swag Kit + Fast-Track Perks", accent: "gold" },
    { rank: "3rd", title: "Second Runner-Up", amount: "Revealing Soon", note: "Cash prize + Trophy + Sponsor Perks + Certificates", accent: "cream" },
  ],
  specialAwards: [
    { icon: "🏆", title: "Track Winners", detail: "Dedicated prizes for top team in each of the 7 tracks." },
    { icon: "🚀", title: "Best All-Beginners Team", detail: "Celebrating first-time hackers shipping with grit." },
    { icon: "👩‍💻", title: "Best All-Women Team", detail: "Encouraging diverse builders and fearless engineering." },
    { icon: "🎨", title: "Best UI / Craft Award", detail: "For the sharpest product polish, UX & storytelling." },
  ],
  perks: [
    "Meals, Chai & Midnight Snacks",
    "High-Speed Campus Wi-Fi & Power",
    "Exclusive Swag & Sticker Packs",
    "Official Participation Certificates",
    "1-on-1 Industry Mentor Rounds",
    "Dedicated Rest & Recharge Zones",
  ],
  milestones: [
    { phase: "Phase 01", date: "Opening Soon", title: "Registrations Open", detail: "Form teams of 2–4 members and submit your registration & team profile." },
    { phase: "Phase 02", date: "Jan 2027", title: "Tracks & Rulebook Drop", detail: "Finalized problem statements, sponsor bounties & submission checklist go live." },
    { phase: "Phase 03", date: "Feb 2027", title: "Shortlist & RSVP Window", detail: "Selected teams confirm attendance to lock seats, meals & swag kits." },
    { phase: "Phase 04", date: "26–27 Feb 2027", title: "24-Hour Offline Finale", detail: "Report at GL Bajaj Group of Institutions, Mathura for the Kurukshetra of Code." },
  ],
  sponsorTiers: [
    {
      name: "Title Partner",
      badge: "Exclusive · 1 Slot",
      price: "Custom",
      perks: [
        "Co-branded event name ('Powered by ...')",
        "Keynote slot during Opening & Closing Ceremony",
        "Dedicated branded problem statement & prize track",
        "Premium booth space & full opt-in resume book",
        "Prime logo placement on stage, merch, banners & site",
      ],
    },
    {
      name: "Platinum",
      badge: "2 Slots",
      price: "Prospectus",
      perks: [
        "Workshop / technical talk slot (45 min)",
        "Custom track bounty + judging panel seat",
        "Prominent booth space during the 24-hour expo",
        "Opt-in talent & internship connect access",
        "High-visibility logo across digital & print assets",
      ],
    },
    {
      name: "Gold",
      badge: "4 Slots",
      price: "Prospectus",
      perks: [
        "API / product demo slot + mentor seats",
        "Swag kit distribution to all hackers",
        "Featured sponsor card on website & social shoutouts",
        "Booth space at venue exhibition area",
      ],
    },
    {
      name: "Silver & Community",
      badge: "Open",
      price: "Flexible",
      perks: [
        "In-kind / cloud credits / swag / domain partnerships",
        "Logo placement under Silver or Community Partners",
        "Social media spotlight & certificate recognition",
        "Cross-promotion across student dev communities",
      ],
    },
  ],
  peopleCategories: [
    { id: "all", label: "Everyone" },
    { id: "faculty", label: "Faculty & Patrons" },
    { id: "organizers", label: "Lead Organizers" },
    { id: "ellusion", label: "ELLUSION" },
    { id: "ieee", label: "IEEE SB STB15661" },
    { id: "tech", label: "Tech & Web" },
    { id: "design", label: "Design & Media" },
    { id: "outreach", label: "Outreach & Sponsors" },
    { id: "logistics", label: "Logistics & Ops" },
    { id: "volunteers", label: "Volunteers" },
    { id: "mentors", label: "Mentors & Judges" },
  ],
  rubric: [
    { title: "Innovation & Impact", points: 25, badgeClass: "badge-gold", detail: "Originality of the solution and real-world problem urgency." },
    { title: "Technical Execution", points: 25, badgeClass: "badge-blue", detail: "Architecture, engineering depth, working demo & clean code." },
    { title: "UI / UX & Polish", points: 20, badgeClass: "badge-gold", detail: "Clarity, accessibility, design craft & smooth live user flow." },
    { title: "Feasibility & Scale", points: 15, badgeClass: "badge-wine", detail: "Can this actually deploy and survive beyond the hackathon weekend?" },
    { title: "Pitch, Storytelling & Live Q&A", points: 15, badgeClass: "badge-obsidian", detail: "Clear problem framing, crisp demo delivery, and honest trade-offs." },
  ],
};

export const FALLBACK_TRACKS = [
  {
    id: "ai", icon: "🧠", name: "AI / GenAI", tagline: "Intelligent agents, copilots, vision & multimodal tools",
    description: "Build practical AI systems — from local-first study and healthcare assistants to autonomous developer tools, Indic-language models, and computer vision solutions.",
    difficulty: "All Levels", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-AI-01", title: "Vernacular Copilot for Everyday India", difficulty: "Intermediate", brief: "Design a voice-first or chat-first assistant supporting Hindi/regional languages to help users navigate forms, government schemes, or technical documentation." },
      { code: "HA-AI-02", title: "Hallucination-Aware Academic Research Helper", difficulty: "Advanced", brief: "Build a RAG pipeline that cites exact PDF pages, flags unsupported claims, and converts research papers into concise interactive study guides." },
    ],
  },
  {
    id: "web3", icon: "⛓️", name: "Web 3.0", tagline: "Trustless apps, digital identity & verifiable credentials",
    description: "Explore decentralized systems focused on real-world transparency — tamper-proof academic credentials, community governance, supply-chain proofs, and creator ownership.",
    difficulty: "Intermediate", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-W3-01", title: "On-Chain Event & Certificate Verifier", difficulty: "Beginner", brief: "Create a lightweight portal that issues verifiable digital certificates with instant QR validation and zero gas friction for students." },
      { code: "HA-W3-02", title: "Transparent Campus Grant & Club Ledger", difficulty: "Intermediate", brief: "Build a multi-sig approval workflow where student clubs record budgets, expenses, and receipts transparently for audit." },
    ],
  },
  {
    id: "healthtech", icon: "🩺", name: "HealthTech", tagline: "Accessible care, triage, mental wellness & diagnostics",
    description: "Reimagine preventive health and clinical efficiency using mobile sensors, telemedicine workflows, patient-friendly reports, and assistive tech.",
    difficulty: "All Levels", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-HT-01", title: "Plain-Language Lab Report Interpreter", difficulty: "Intermediate", brief: "Turn complex diagnostic PDFs into simple, color-coded summaries with questions patients can ask their doctor (informational only)." },
      { code: "HA-HT-02", title: "Campus Mental Wellness & Burnout Check-In", difficulty: "Beginner", brief: "Design a privacy-preserving wellness companion with smart break nudges, peer support routing, and campus counselor scheduling." },
    ],
  },
  {
    id: "edtech", icon: "🎓", name: "EdTech", tagline: "Adaptive learning, labs, peer mentorship & career readiness",
    description: "Transform how students learn, collaborate, and build portfolios — from interactive concept visualizers to hands-on coding sandboxes and exam prep engines.",
    difficulty: "All Levels", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-ED-01", title: "Adaptive Weak-Spot Study Planner", difficulty: "Beginner", brief: "Build a tool that ingests a syllabus and quiz history to generate realistic sprint schedules and targeted micro-practice sets." },
      { code: "HA-ED-02", title: "Collaborative Live Project Review Room", difficulty: "Intermediate", brief: "Create a mentor-student workspace with timestamped code feedback, architecture notes, and milestone readiness checks." },
    ],
  },
  {
    id: "fintech", icon: "💳", name: "FinTech", tagline: "Financial literacy, smart budgeting, fraud defense & payments",
    description: "Solve money challenges for students, freelancers, and small businesses — transparent splitting, scam detection, micro-savings, and cash-flow clarity.",
    difficulty: "Intermediate", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-FT-01", title: "UPI & Phishing Scam Shield", difficulty: "Advanced", brief: "Detect suspicious payment requests, cloned URLs, and social-engineering SMS patterns in real time before a user approves a transaction." },
      { code: "HA-FT-02", title: "Hostel & Team Expense Optimizer", difficulty: "Beginner", brief: "Minimize settlement transfers across messy shared group bills using receipt OCR and smart debt-simplification graphs." },
    ],
  },
  {
    id: "sustainability", icon: "🌱", name: "Sustainability", tagline: "Clean energy, waste reduction, smart water & climate action",
    description: "Build technology that measures, optimizes, or protects our environment — campus energy dashboards, circular recycling marketplaces, and civic issue routing.",
    difficulty: "All Levels", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-SU-01", title: "Smart Campus Waste & E-Waste Loop", difficulty: "Beginner", brief: "Enable image-based waste segregation guidance, pickup scheduling, and peer exchange of reusable electronics and books." },
      { code: "HA-SU-02", title: "Water & Energy Anomaly Monitor", difficulty: "Intermediate", brief: "Visualize utility telemetry (or simulated sensor streams) to spot leaks, peak-hour waste, and actionable savings." },
    ],
  },
  {
    id: "open", icon: "✨", name: "Open Innovation", tagline: "Wildcards, developer tools, gaming, heritage & moonshots",
    description: "Have an unforgettable idea that crosses boundaries? Bring your boldest hardware prototype, devtool, accessibility app, or Indian heritage tech project here.",
    difficulty: "All Levels", bounty: "Track Winner Prize + Swag",
    problemStatements: [
      { code: "HA-OI-01", title: "Build Your Boldest Idea", difficulty: "All Levels", brief: "Define your own real-world problem statement, justify why it matters, and ship a working interactive prototype during the 24-hour sprint." },
    ],
  },
];

export const FALLBACK_SCHEDULE = [
  { day: "day1", time: "08:30 AM", title: "Check-In, Badge Pickup & Welcome Breakfast", hall: "Main Auditorium Foyer", type: "Logistics" },
  { day: "day1", time: "09:30 AM", title: "Opening Ceremony & Track Briefing", hall: "Main Auditorium", type: "Ceremony" },
  { day: "day1", time: "10:00 AM", title: "Hacking Begins — Clock Starts!", hall: "All Hacking Arenas", type: "Hacking" },
  { day: "day1", time: "01:00 PM", title: "Lunch Break & Networking", hall: "Campus Dining Hall", type: "Food" },
  { day: "day1", time: "03:00 PM", title: "Tech Workshop / Fireside Chat", hall: "Seminar Hall A", type: "Workshop" },
  { day: "day1", time: "05:30 PM", title: "Evening Chai & Mentor Round 1", hall: "All Hacking Arenas", type: "Mentoring" },
  { day: "day1", time: "08:30 PM", title: "Dinner Break", hall: "Campus Dining Hall", type: "Food" },
  { day: "day1", time: "11:00 PM", title: "Midnight Fun Activity & Mini-Games", hall: "Central Courtyard", type: "Fun" },
  { day: "day2", time: "01:00 AM", title: "Midnight Snacks & Energy Refill", hall: "Refreshment Zone", type: "Food" },
  { day: "day2", time: "03:00 AM", title: "Late-Night Mentor Debugging Clinic", hall: "Helpdesk Bay", type: "Mentoring" },
  { day: "day2", time: "07:30 AM", title: "Breakfast & Final Pitch Prep", hall: "Campus Dining Hall", type: "Food" },
  { day: "day2", time: "09:30 AM", title: "Mentor Check & Demo Readiness", hall: "All Hacking Arenas", type: "Mentoring" },
  { day: "day2", time: "10:00 AM", title: "Code Freeze & Final Submissions", hall: "Submission Portal", type: "Hacking" },
  { day: "day2", time: "10:30 AM", title: "Judging Expo & Live Demos", hall: "Exhibition Hall", type: "Judging" },
  { day: "day2", time: "01:30 PM", title: "Top Finalist Stage Pitches", hall: "Main Auditorium", type: "Judging" },
  { day: "day2", time: "03:00 PM", title: "Closing Ceremony & Prize Distribution", hall: "Main Auditorium", type: "Ceremony" },
];

export const FALLBACK_SPONSORS = [];

export const FALLBACK_PEOPLE = [
  { name: "Faculty Patron Name", role: "Chief Patron / Director", org: "GL Bajaj Group of Institutions", category: "faculty", initials: "FP", photo: "", tags: ["faculty"], links: { linkedin: "" } },
  { name: "Faculty Advisor Name", role: "IEEE Branch Counselor & Advisor", org: "IEEE SB STB15661", category: "faculty", initials: "FA", photo: "", tags: ["faculty", "ieee"], links: { linkedin: "" } },
  { name: "Club Faculty Coordinator", role: "Faculty Coordinator", org: "ELLUSION · GL Bajaj", category: "faculty", initials: "FC", photo: "", tags: ["faculty", "ellusion"], links: { linkedin: "" } },
  { name: "Lead Organizer 01", role: "Lead Organizer & Convener", org: "ELLUSION", category: "organizers", initials: "LO", photo: "", tags: ["organizers", "ellusion"], links: { linkedin: "", github: "", instagram: "" } },
  { name: "Lead Organizer 02", role: "Co-Organizer & Operations Head", org: "ELLUSION × IEEE SB", category: "organizers", initials: "CO", photo: "", tags: ["organizers", "ellusion", "ieee"], links: { linkedin: "", github: "" } },
  { name: "IEEE SB Chair", role: "Chairperson", org: "IEEE SB STB15661", category: "ieee", initials: "IC", photo: "", tags: ["ieee", "organizers"], links: { linkedin: "" } },
  { name: "IEEE SB Vice-Chair / Secretary", role: "Secretary & Technical Liaison", org: "IEEE SB STB15661", category: "ieee", initials: "IS", photo: "", tags: ["ieee"], links: { linkedin: "" } },
  { name: "Tech Lead", role: "Web & Platform Lead", org: "Tech & Web Team", category: "tech", initials: "TL", photo: "", tags: ["tech", "ellusion"], links: { github: "", linkedin: "" } },
  { name: "Design & Brand Lead", role: "Creative Director & Visual Identity", org: "Design & Media Team", category: "design", initials: "DL", photo: "", tags: ["design", "ellusion"], links: { instagram: "", linkedin: "" } },
  { name: "PR & Media Lead", role: "Content, Reels & Social Media", org: "Design & Media Team", category: "design", initials: "PR", photo: "", tags: ["design"], links: { instagram: "" } },
  { name: "Sponsorship Lead", role: "Partnerships & Corporate Outreach", org: "Outreach & Sponsors Team", category: "outreach", initials: "SL", photo: "", tags: ["outreach", "ellusion"], links: { linkedin: "" } },
  { name: "Community Outreach Lead", role: "Campus Ambassadors & Colleges", org: "Outreach & Sponsors Team", category: "outreach", initials: "CR", photo: "", tags: ["outreach"], links: { linkedin: "" } },
  { name: "Logistics Lead", role: "Venue, Hospitality & Stage Ops", org: "Logistics & Ops Team", category: "logistics", initials: "LL", photo: "", tags: ["logistics"], links: { linkedin: "" } },
  { name: "Volunteer Name 01", role: "Registration Desk Volunteer", org: "HackAstra Crew", category: "volunteers", initials: "V1", photo: "", tags: ["volunteers"], links: {} },
  { name: "Volunteer Name 02", role: "Arena Support Volunteer", org: "HackAstra Crew", category: "volunteers", initials: "V2", photo: "", tags: ["volunteers"], links: {} },
  { name: "Volunteer Name 03", role: "Hospitality & Food Volunteer", org: "HackAstra Crew", category: "volunteers", initials: "V3", photo: "", tags: ["volunteers"], links: {} },
  { name: "Volunteer Name 04", role: "Media & Photography Volunteer", org: "HackAstra Crew", category: "volunteers", initials: "V4", photo: "", tags: ["volunteers"], links: {} },
  { name: "Volunteer Name 05", role: "Technical Helpdesk Volunteer", org: "HackAstra Crew", category: "volunteers", initials: "V5", photo: "", tags: ["volunteers"], links: {} },
  { name: "Volunteer Name 06", role: "Stage & AV Volunteer", org: "HackAstra Crew", category: "volunteers", initials: "V6", photo: "", tags: ["volunteers"], links: {} },
  { name: "Mentor / Judge Slot 01", role: "Announcing Soon — Industry Expert", org: "Partner / Tech Industry", category: "mentors", initials: "MJ", photo: "", tags: ["mentors"], links: { linkedin: "" } },
  { name: "Mentor / Judge Slot 02", role: "Announcing Soon — Founder / Engineer", org: "Partner / Startup Ecosystem", category: "mentors", initials: "MJ", photo: "", tags: ["mentors"], links: { linkedin: "" } },
];

export const FALLBACK_FAQS = [
  { cat: "General", q: "What is HackAstra 1.0?", a: "HackAstra 1.0 ('Kurukshetra of Code') is an independent 24-hour national-level offline hackathon organized by ELLUSION × GL Bajaj Group of Institutions in collaboration with IEEE Student Branch (STB15661), held in Mathura, Uttar Pradesh." },
  { cat: "General", q: "When and where is it happening?", a: "The 24-hour offline finale begins on Friday, 26 Feb 2027 at 10:00 AM IST at GL Bajaj Group of Institutions, Mathura, Uttar Pradesh, India." },
  { cat: "Registration", q: "Who can participate?", a: "Undergraduate and postgraduate students from any recognized college or university across India are welcome — beginners and experienced builders alike. Inter-college teams are allowed." },
  { cat: "Registration", q: "What is the allowed team size?", a: "Teams can have 2 to 4 members. Don't have a team yet? Register solo or join our community channel once announced to match with teammates before the event." },
  { cat: "Registration", q: "Is there any registration fee?", a: "Final fee details (free vs. nominal refundable confirmation) will be published when registrations open. Join the 'Notify Me' list to get the announcement first." },
  { cat: "Logistics", q: "What should I bring to the venue?", a: "Bring your valid college ID card, laptop, phone & chargers, power extension strip (recommended), water bottle, and a hoodie/blanket for the overnight sprint." },
  { cat: "Logistics", q: "Will food, Wi-Fi, and overnight stay be provided?", a: "Yes — meals, evening chai, midnight snacks, high-speed Wi-Fi, charging bays, and dedicated rest/recharge zones will be arranged for all confirmed hackers on campus." },
  { cat: "Logistics", q: "Are travel reimbursements provided?", a: "Any travel support or partner-sponsored reimbursement rules will be shared in the RSVP confirmation email for shortlisted outstation teams." },
  { cat: "Rules", q: "Can we build our project before the hackathon starts?", a: "No. All project code must be written during the 24-hour hacking window. Planning, wireframes, open-source libraries, and public APIs are allowed — just disclose any pre-existing boilerplate." },
  { cat: "Rules", q: "Who owns the intellectual property (IP) of our project?", a: "You and your team retain 100% ownership of everything you build. Judges and organizers only request permission to showcase demos/photos for event highlights." },
];
