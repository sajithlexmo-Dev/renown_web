export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category:
    | 'Architecture & Planning'
    | 'Interior Solutions'
    | 'Documentation & Approvals'
    | 'Project Management'
    | 'Renovations & Extensions'
    | 'Visualisation & Layouts';
  overview: string;
  summaryPoints: string[];
  whatWeDesignOrOfferTitle: string;
  whatWeOffer: string[];
  projectsSupportedTitle: string;
  projectsSupported: string[];
  elementsTitle: string;
  elements: string[];
  whyChoose: string[];
  faqs: { question: string; answer: string }[];
  ctaText: string;
  badgeCode: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category:
    | 'Residential'
    | 'Renovations & Extensions'
    | 'Commercial'
    | 'Interiors'
    | 'Landscape'
    | 'Single Home'
    | 'Developments';
  location: string;
  year: string;
  description: string;
  scope: string[];
  highlights: string[];
  architecturalStyle: string;
  squareMeters?: string;
  tagline: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  readTime: string;
  content: string[];
  commentsCount: number;
}

export const COMPANY_INFO = {
  name: 'Renown Building Designs',
  tagline: 'Thoughtful Design, Built Around Your Life',
  subheading: 'Exceptional Homes, Shaped by People Who Listen',
  experience: '50+ Years Combined Experience',
  address: '7 Tait St, Renown Park SA 5008',
  phone: '(08) 8340 3217',
  mobile: '0403 050 685',
  email: 'info@renownbuildingdesigns.com.au',
  secondaryEmail: 'gkrenown@optusnet.com.au',
  serviceRegion: 'South Australia (Greater Adelaide, Adelaide Hills, Fleurieu Peninsula & Regional SA)',
  openingHours: 'Mon - Fri: 8:30 AM - 5:30 PM (Consultations by Appointment)',
  license: 'Building Design Practice SA | Member of BDAA & Master Builders SA',
};

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'building-design-architecture',
    slug: 'building-design-architecture',
    title: 'Building Design & Architecture',
    subtitle: 'Designs That Begin With You',
    category: 'Architecture & Planning',
    badgeCode: '01',
    overview:
      'At Renown, we shape innovative and practical building designs tailored to your lifestyle, site conditions, and budget. Every concept is developed with careful attention to space planning, natural light, structural efficiency, sustainability, and modern architectural character. From the first concept to construction-ready documentation, we work closely with you to create designs that are functional, visually appealing, and fully compliant with Australian building standards.',
    summaryPoints: [
      'Residential homes & custom house designs',
      'Commercial & retail buildings',
      'Multi-residential developments',
      'Extensions & alterations',
      'Concept design & schematic planning',
    ],
    whatWeDesignOrOfferTitle: 'What We Design',
    whatWeOffer: [
      'Residential homes and custom house designs',
      'Commercial and retail buildings',
      'Multi-residential developments',
      'Extensions and alterations',
      'Concept design and schematic planning',
    ],
    projectsSupportedTitle: 'Projects We Take On',
    projectsSupported: [
      'Custom luxury and family homes',
      'Retail storefronts, boutique commercial & offices',
      'Multi-unit townhouses and small subdivisions',
      'Character home additions and contemporary pavilions',
      'Site master planning & feasibility studies',
    ],
    elementsTitle: 'The Elements of Great Design',
    elements: [
      'Intelligent space planning',
      'Site-responsive architectural design',
      'Natural light and passive ventilation',
      'Sustainable, energy-efficient principles (NatHERS & NCC compliant)',
      'Council and planning code compliance',
      'Thorough construction documentation',
      'Coordination with engineers and specialist consultants',
    ],
    whyChoose: [
      'Tailored design solutions for every unique site and client',
      'Innovative yet buildable, practical architectural concepts',
      'Full compliance with Australian building codes and South Australian Planning Code',
      'Seamless coordination from initial concept to turnkey construction',
      'Detailed documentation that prevents on-site builder variations',
      'Experienced professionals committed to uncompromised build quality',
    ],
    faqs: [
      {
        question: 'What building design services do you provide?',
        answer:
          'We provide complete design services including concept design, architectural drawings, planning approvals, construction documentation, and project coordination for both residential and commercial developments.',
      },
      {
        question: 'Can you assist with planning and council approvals?',
        answer:
          'Yes. We prepare and coordinate all required documentation, submit via the SA Planning Portal, and liaise with councils, town planners, and private certifiers throughout the approval process.',
      },
      {
        question: 'Do you design both residential and commercial buildings?',
        answer:
          'Yes. Our portfolio covers custom homes, townhouses, multi-residential developments, retail spaces, professional offices, renovations, and extensions.',
      },
      {
        question: 'Why engage a building designer early?',
        answer:
          'Early involvement maximises your site’s potential, sets a realistic budget early on, streamlines approvals, and avoids expensive design compromises later.',
      },
    ],
    ctaText: 'Start Your Design Journey',
  },
  {
    id: 'interior-design-solutions',
    slug: 'interior-design-solutions',
    title: 'Interior Design Solutions',
    subtitle: 'Interiors That Reflect You',
    category: 'Interior Solutions',
    badgeCode: '02',
    overview:
      'Our interior design solutions create spaces that are functional, elegant, and tailored to your lifestyle or business. We strike the balance between aesthetics, comfort, and practicality — carefully considering layouts, materials, lighting, colours, and finishes. Whether you are designing a new home, refreshing an existing space, or fitting out a commercial property, we craft interiors that enhance everyday living and leave a lasting impression.',
    summaryPoints: [
      'Residential interior design',
      'Office & commercial interiors',
      'Space planning & layout optimisation',
      'Material, colour & finish selection',
      '3D interior visualisation',
    ],
    whatWeDesignOrOfferTitle: 'What We Offer',
    whatWeOffer: [
      'Residential interior design',
      'Office and commercial interiors',
      'Space planning and layout optimisation',
      'Material, colour, and finish selection',
      '3D interior visualisation',
    ],
    projectsSupportedTitle: 'Spaces We Design',
    projectsSupported: [
      'Custom kitchens, butler’s pantries & sculleries',
      'Bespoke bathrooms, ensuites & powder rooms',
      'Open-plan living & integrated dining areas',
      'Executive offices & shared commercial work hubs',
      'Boutique hospitality, retail & medical consulting suites',
    ],
    elementsTitle: 'The Elements of a Successful Interior',
    elements: [
      'Intelligent space planning',
      'Functional layouts tailored to daily ergonomics',
      'Considered architectural lighting design',
      'Tactile material and finish curation',
      'Harmonious colour palettes and tonal balance',
      'Custom furniture and bespoke joinery design',
      'Interior styling and acoustic comfort',
    ],
    whyChoose: [
      'Personalised interior design solutions crafted to your way of life',
      'Spaces meticulously balanced for beauty, utility, and comfort',
      'Enduring, premium material and finish selections within your budget',
      'Seamless integration between exterior architecture and interior spaces',
      'Meticulous attention to every millimetre of joinery and detailing',
    ],
    faqs: [
      {
        question: 'What interior design services do you provide?',
        answer:
          'Space planning, material selection, colour schemes, architectural lighting, custom joinery documentation, furniture layouts, and realistic 3D visualisations.',
      },
      {
        question: 'Can interior design be combined with my building design?',
        answer:
          'Yes. We seamlessly integrate interiors into your building design for a unified aesthetic result from exterior envelope to internal cabinetry.',
      },
      {
        question: 'Do you help select materials and finishes?',
        answer:
          'Yes. We guide you through physical material samples, tiles, benchtops, colours, finishes, tapware, and lighting fixtures to suit your design taste and budget.',
      },
      {
        question: 'Do you design commercial interiors?',
        answer:
          'Yes, for corporate offices, retail showrooms, boutique dining, wellness clinics, and diverse commercial environments.',
      },
    ],
    ctaText: 'Design Your Space',
  },
  {
    id: 'construction-documentation',
    slug: 'construction-documentation',
    title: 'Construction Documentation',
    subtitle: 'Precision That Builders Trust',
    category: 'Documentation & Approvals',
    badgeCode: '03',
    overview:
      'Accurate documentation is the backbone of a successful build. We prepare detailed technical drawings and specifications that give builders, contractors, and consultants clear direction throughout construction. Our documentation ensures compliance with Australian standards while reducing delays, variations, and costly errors.',
    summaryPoints: [
      'Working drawings & technical plans',
      'Council & approval documentation',
      'Structural coordination drawings',
      'Specifications & construction details',
      'Consultant coordination',
    ],
    whatWeDesignOrOfferTitle: 'What We Prepare',
    whatWeOffer: [
      'Working drawings and technical plans',
      'Council and approval documentation',
      'Structural coordination drawings',
      'Specifications and construction details',
      'Consultant coordination',
    ],
    projectsSupportedTitle: 'Projects We Support',
    projectsSupported: [
      'Custom architecturally designed homes',
      'Major structural renovations & second-storey additions',
      'Commercial buildings and warehouse fit-outs',
      'Multi-residential developments and row dwellings',
      'Mixed-use commercial and residential precincts',
    ],
    elementsTitle: 'What Our Documentation Includes',
    elements: [
      'Detailed dimensioned floor plans and elevations',
      'Construction details, wall junctions and roof sections',
      'Comprehensive building specifications schedule',
      'Consultant and engineering coordination overlays',
      'Statutory council approval documentation sets',
      'Construction-ready issue sets for competitive tendering',
    ],
    whyChoose: [
      'Accurate, highly detailed documentation praised by Adelaide builders',
      'Fully compliant drawings adhering to NCC, BCA, and Australian Standards',
      'Significantly reduced construction risk and fewer variation requests',
      'Clearer, frictionless communication between consultants and builders',
      'Efficient project delivery on time and within budget allocations',
    ],
    faqs: [
      {
        question: 'What are construction drawings?',
        answer:
          'Construction drawings are highly precise technical plans containing exact dimensions, materials, structural details, and annotations that guide trades and certifiers on site.',
      },
      {
        question: 'Are construction documents required for approvals?',
        answer:
          'Yes. Building Rules Consent and development approval in South Australia require professionally prepared, certified documentation.',
      },
      {
        question: 'Do you coordinate with engineers?',
        answer:
          'Yes, we work closely alongside structural, civil, geotechnical, and electrical engineers to coordinate all details before tender.',
      },
      {
        question: 'Why do detailed drawings matter?',
        answer:
          'They eliminate guesswork, avoid costly builder variations, ensure fixed-price quotes from contractors, and keep the build moving efficiently.',
      },
    ],
    ctaText: 'Request Documentation Support',
  },
  {
    id: 'project-coordination-support',
    slug: 'project-coordination-support',
    title: 'Project Coordination & Support',
    subtitle: 'Your Project, Expertly Guided',
    category: 'Project Management',
    badgeCode: '04',
    overview:
      'Our project coordination and support service keeps your project moving smoothly from design through construction. Acting as the link between clients, builders, consultants, and contractors, we maintain communication, protect quality, and hold timelines — all while safeguarding the integrity of the approved design.',
    summaryPoints: [
      'Builder coordination & support',
      'Design clarification during construction',
      'Site consultation & inspections',
      'Tender assistance & review',
      'Variation & compliance guidance',
    ],
    whatWeDesignOrOfferTitle: 'What We Offer',
    whatWeOffer: [
      'Builder coordination and support',
      'Design clarification during construction',
      'Site consultation and periodic inspections',
      'Tender assistance, contractor comparisons & review',
      'Variation and compliance guidance',
    ],
    projectsSupportedTitle: 'Projects We Coordinate',
    projectsSupported: [
      'New custom residential homes',
      'Commercial facilities and retail premises',
      'Substantial heritage and contemporary renovations',
      'Complex internal fit-outs and remodels',
      'Medium and small-scale development sites',
    ],
    elementsTitle: 'What Our Coordination Involves',
    elements: [
      'Proactive builder and subcontractor communication',
      'Critical milestone site inspections',
      'Construction progress reviews against timeline benchmarks',
      'Design clarification and detail resolution on site',
      'Budget and builder variation monitoring',
      'Specialist engineering consultant alignment',
    ],
    whyChoose: [
      'Transparent, stress-free communication throughout the entire build',
      'Proactive prevention of costly delays and scheduling hold-ups',
      'Consistent quality assurance and workmanship oversight',
      'On-demand expert technical support when questions arise on site',
      'Independent advocacy protecting your design intent and investment',
    ],
    faqs: [
      {
        question: 'Do you visit the construction site?',
        answer:
          'Yes. We conduct site visits at key milestones to monitor build progress and verify alignment with approved documentation.',
      },
      {
        question: 'Can you help resolve construction issues?',
        answer:
          'Yes. We provide technical advice and quick design clarifications to keep the builder moving without compromising the design.',
      },
      {
        question: 'Do you assist with builder selection?',
        answer:
          'Yes, we manage competitive tender processes, review quotations line-by-line, and help you select the right contractor.',
      },
      {
        question: 'What happens if changes arise during construction?',
        answer:
          'We review variation requests, assess cost reasonableness, and ensure any modification preserves design integrity and regulatory compliance.',
      },
    ],
    ctaText: 'Secure Project Support',
  },
  {
    id: 'renovations-extensions',
    slug: 'renovations-extensions',
    title: 'Renovations & Extensions',
    subtitle: 'New Life for Existing Spaces',
    category: 'Renovations & Extensions',
    badgeCode: '05',
    overview:
      'Whether you are updating your home or expanding your living space, our renovation and extension service is designed to unlock the full value and function of your existing property. We integrate new spaces with existing structures while preserving architectural character and elevating everyday living.',
    summaryPoints: [
      'Home extensions & additions',
      'Full home renovations',
      'Reconfiguration of existing layouts',
      'Modern upgrades & redesigns',
      'Structural modifications',
    ],
    whatWeDesignOrOfferTitle: 'What We Offer',
    whatWeOffer: [
      'Home extensions and rear living additions',
      'Full home interior and exterior renovations',
      'Reconfiguration of cramped, outdated layouts',
      'Modern architectural upgrades and facade redesigns',
      'Load-bearing structural modifications and open-plan transitions',
    ],
    projectsSupportedTitle: 'Projects We Take On',
    projectsSupported: [
      'Heritage villa and bungalow extensions',
      'Second-storey additions and attic conversions',
      'Gourmet kitchen and luxury ensuite remodels',
      'Mid-century modern updates and retrofits',
      'Commercial property and office refurbishments',
    ],
    elementsTitle: 'What Our Renovation Design Focuses On',
    elements: [
      'Maximising existing structural footprint and solar orientation',
      'Dramatically improving functionality and traffic flow',
      'Seamless design integration between existing fabric and new additions',
      'Modern, tactile materials that respect existing period character',
      'Rigorous structural planning with engineering specialists',
      'South Australian planning and heritage conservation compliance',
    ],
    whyChoose: [
      'Tailored renovation solutions that elevate daily comfort and lifestyle',
      'Careful planning designed to minimize disruption during documentation and build',
      'Proven track record of significantly increasing property equity and resale value',
      'Extensions that look intentional and organic, never tacked on',
      'Practical, modern layouts optimized for contemporary living',
    ],
    faqs: [
      {
        question: 'Do renovations require council approval?',
        answer:
          'Depending on the scope, structural work, alterations to heritage fabric, or boundary setbacks require planning and building consent. We assess your requirements and manage the entire approval pipeline.',
      },
      {
        question: 'Can you match my home’s existing style?',
        answer:
          'Yes. We specialise in blending additions with existing architecture, whether you desire a harmonious period continuation or a striking contemporary pavilion juxtaposition.',
      },
      {
        question: 'Do you renovate commercial properties?',
        answer:
          'Yes, we redesign offices, commercial tenancies, retail stores, and hospitality spaces across South Australia.',
      },
      {
        question: 'Can you improve my home’s layout without extending?',
        answer:
          'Absolutely. Space reconfiguration and internal wall removal often yield transformative results without adding extra square footage.',
      },
    ],
    ctaText: 'Reimagine Your Home',
  },
  {
    id: '3d-visualisation-concept-development',
    slug: '3d-visualisation-concept-development',
    title: '3D Visualisation & Concept Development',
    subtitle: 'See It Before You Build It',
    category: 'Visualisation & Layouts',
    badgeCode: '06',
    overview:
      'Our 3D visualisation and concept development service lets you experience your project before construction begins. Through realistic renders and detailed concept presentations, we help you visualise layouts, materials, finishes, and architectural features — giving you the confidence to make design decisions early.',
    summaryPoints: [
      '3D exterior renders',
      'Interior visualisation',
      'Concept presentations',
      'Design development options',
      'Walkthrough-style previews',
    ],
    whatWeDesignOrOfferTitle: 'What We Offer',
    whatWeOffer: [
      'High-resolution 3D exterior renders',
      'Photo-realistic interior visualisations',
      'Iterative concept presentations',
      'Design development option comparisons',
      'Cinematic walkthrough-style previews',
    ],
    projectsSupportedTitle: 'Projects We Visualise',
    projectsSupported: [
      'New residential custom builds',
      'Commercial developments and hospitality venues',
      'Retail storefronts and multi-residential townhouse schemes',
      'Significant additions and exterior facade transformations',
      'Marketing material sets for property developers',
    ],
    elementsTitle: 'What Our Service Includes',
    elements: [
      'Realistic architectural 3D renders with true lighting physics',
      'Concept spatial studies and massing models',
      'Material, cladding, stone, and finish simulation',
      'Design refinement through client feedback cycles',
      'Polished presentation packages for stakeholders and council',
    ],
    whyChoose: [
      'Crystal-clear understanding of volume, light, and proportions',
      'Better-informed, confident decision-making for you and your family',
      'Elimination of costly on-site design changes during construction',
      'Stronger collaboration between you, our design team, and trades',
      'Visual material that can assist in pre-sales or bank appraisals',
    ],
    faqs: [
      {
        question: 'Why are 3D renders useful?',
        answer:
          'They allow you to clearly visualize how rooms connect, how sunlight behaves throughout the day, and how textures interact before investing in physical materials.',
      },
      {
        question: 'Can changes be made after viewing a render?',
        answer:
          'Yes. This is the ideal stage for refinements. We test different cladding, joinery layouts, and rooflines in 3D before documentation is finalized.',
      },
      {
        question: 'Are the renders realistic?',
        answer:
          'Yes, our renders accurately model real-world materials, lighting, fixtures, and South Australian sun angles.',
      },
      {
        question: 'Do you provide both interior and exterior renders?',
        answer:
          'Yes, we render complete external facades, landscaping integration, living areas, kitchens, bathrooms, and bespoke joinery.',
      },
    ],
    ctaText: 'Visualise Your Project',
  },
  {
    id: 'planning-design-consultation',
    slug: 'planning-design-consultation',
    title: 'Planning & Design Consultation',
    subtitle: 'Start With Informed Decisions',
    category: 'Architecture & Planning',
    badgeCode: '07',
    overview:
      'Every successful project begins with informed planning. Our planning and design consultation service offers expert guidance at the earliest stage, helping you understand your site’s potential, planning requirements, budget considerations, and design opportunities before design work begins.',
    summaryPoints: [
      'Site feasibility analysis',
      'Design direction & planning advice',
      'Budget alignment consultation',
      'Development strategy',
      'Pre-design meetings',
    ],
    whatWeDesignOrOfferTitle: 'What We Offer',
    whatWeOffer: [
      'Comprehensive site feasibility analysis',
      'Design direction and South Australian planning advice',
      'Budget alignment and build-cost reality checks',
      'Subdivision and development strategy',
      'Complimentary initial pre-design consultation meetings',
    ],
    projectsSupportedTitle: 'Projects We Consult On',
    projectsSupported: [
      'Prospective vacant land purchases and allotments',
      'Major home renovations and additions',
      'Boutique commercial developments and site acquisitions',
      'Residential subdivisions and dual-occupancy blocks',
      'Multi-residential investment properties',
    ],
    elementsTitle: 'What Our Consultation Covers',
    elements: [
      'Topographical and boundary site assessments',
      'SA Planning & Design Code regulations, zoning and overlays',
      'Project feasibility, setback requirements and site coverage',
      'Realistic budget planning and square-metre costing benchmarks',
      'Holistic design strategy tailored to your lifestyle goals',
      'Development pathway and statutory approval roadmaps',
    ],
    whyChoose: [
      'Independent, objective advice from 50+ years of South Australian experience',
      'Practical recommendations that protect your budget from day one',
      'A clear, confident project direction before you commit significant funds',
      'Informed budgeting that avoids unrealistic expectations',
      'Strategic planning support to fast-track council consent',
    ],
    faqs: [
      {
        question: 'What happens during the initial consultation?',
        answer:
          'We discuss your lifestyle goals, review site conditions, analyse your budget, evaluate zoning overlays, and outline the most efficient design and approval pathway.',
      },
      {
        question: 'Can you advise whether my project is feasible?',
        answer:
          'Yes. We assess site constraints, easements, council setbacks, and budget targets to give you an honest appraisal of viability.',
      },
      {
        question: 'Is a consultation worthwhile before buying land?',
        answer:
          'Definitely. Consulting us prior to auction or contract signing reveals slope, access, stormwater, and planning restrictions that can save you tens of thousands.',
      },
      {
        question: 'What should I bring to the consultation?',
        answer:
          'Bring any site plans, certificate of title, property surveys, inspiration images or sketches, and your wishlist of essential spaces.',
      },
    ],
    ctaText: 'Book Your Consultation',
  },
  {
    id: 'residential-interior-design',
    slug: 'residential-interior-design',
    title: 'Residential Interior Design',
    subtitle: 'Homes Designed Around Daily Life',
    category: 'Interior Solutions',
    badgeCode: '08',
    overview:
      'Residential interior design is about creating spaces that feel as good as they look. We shape interiors that respond to the way you live, bringing together comfort, function, and personality. A growing focus on biophilic design — natural light, timber, stone, and greenery — brings the calm of the outdoors inside, while flexible, adaptable layouts keep your home working for you as needs change.',
    summaryPoints: [
      'Space Optimisation — Smart planning that makes every room count',
      'Flexible Layouts — Adaptable spaces that move with your lifestyle',
      'Natural Elements — Light, texture, and materials for warmth & wellbeing',
      'Cost Efficiency — Considered interiors that respect your budget',
    ],
    whatWeDesignOrOfferTitle: 'What We Focus On',
    whatWeOffer: [
      'Space Optimisation — Smart planning that makes every room count',
      'Flexible Layouts — Adaptable spaces that move with your lifestyle',
      'Natural Elements — Light, texture, and materials that bring warmth and wellbeing',
      'Cost Efficiency — Functional, considered interiors that respect your budget',
    ],
    projectsSupportedTitle: 'Spaces We Design',
    projectsSupported: [
      'Living areas, family rooms and conversational salons',
      'Chef-grade kitchens, islands and sculleries',
      'Master bedroom sanctuaries and walk-in dressing rooms',
      'Spa-like bathrooms, ensuites and wet rooms',
      'Whole-home unified interior packages',
    ],
    elementsTitle: 'The Elements of Residential Interior Design',
    elements: [
      'Spatial ergonomics and circulation flow',
      'Natural and artificial lighting layering',
      'Curated material palette: stone, natural timber, architectural metals',
      'Custom cabinetry, integrated shelving and joinery detailing',
      'Harmonised colour palettes, textured linens and finishes',
      'Considered art and furniture styling',
    ],
    whyChoose: [
      'High-quality design, delivered strictly on time and on brief',
      'Flexible integration with any architectural home structure',
      'Seamless transition from exterior facade to interior living spaces',
      'A genuine commitment to attentive, personal client care',
      'Experienced, detail-focused interior designers',
    ],
    faqs: [
      {
        question: 'What interior design services do you offer?',
        answer:
          'Concept development, space planning, custom cabinetry design, colour schemes, flooring, bathroom fixtures, and custom furniture curation.',
      },
      {
        question: 'What is your design process?',
        answer:
          'We begin with your brief and site assessment, develop tactile moodboards and layout concepts, refine with your input, then detail construction-ready drawings.',
      },
      {
        question: 'How do you set your design fees?',
        answer:
          'Fees are transparent, based on the agreed project scope, and fully confirmed before work commences.',
      },
    ],
    ctaText: 'Design Your Home Interior',
  },
  {
    id: 'outdoor-landscape-design',
    slug: 'outdoor-landscape-design',
    title: 'Outdoor & Landscape Design',
    subtitle: 'Living Extended Outdoors',
    category: 'Architecture & Planning',
    badgeCode: '09',
    overview:
      'Great outdoor spaces are an extension of the home — places to gather, relax, and connect with nature. Our outdoor and landscape design draws on natural elements like greenery, water, timber, and stone to create environments that support wellbeing and everyday enjoyment. Thoughtful planning ensures your outdoor areas feel as considered as your interiors.',
    summaryPoints: [
      'Space Optimisation — Maximising outdoor potential',
      'Flexible Layouts — Adaptable spaces for entertaining & retreat',
      'Natural Elements — Planting, stone & timber connecting to nature',
      'Cost Efficiency — Durable, climate-smart design solutions',
    ],
    whatWeDesignOrOfferTitle: 'What We Focus On',
    whatWeOffer: [
      'Space Optimisation — Maximising the potential of your outdoor areas',
      'Flexible Layouts — Adaptable spaces for entertaining, play, and quiet retreat',
      'Natural Elements — Planting, materials, and light that connect you to the outdoors',
      'Cost Efficiency — Durable, practical design solutions that suit your budget',
    ],
    projectsSupportedTitle: 'Spaces We Design',
    projectsSupported: [
      'Private urban courtyards and lightwells',
      'Alfresco dining pavilions and outdoor kitchen zones',
      'Pool surrounds, cabanas and lounging terraces',
      'Suburban garden master plans and native plantings',
      'Integrated seamless indoor-outdoor transition thresholds',
    ],
    elementsTitle: 'The Elements of Outdoor Design',
    elements: [
      'Spatial zoning for dining, lounging, and lawn play',
      'Drought-tolerant native and architectural planting palettes',
      'Subtle landscape and ambient accent lighting',
      'Hardscaping: natural stone pavers, rendered retaining & decking',
      'Water features, fire pits and shade structures',
      'Effortless flow between indoor living rooms and the garden',
    ],
    whyChoose: [
      'High-quality, deeply considered outdoor environments',
      'Flexible solutions that work with challenging slopes or tight urban sites',
      'Seamless connection to your home’s architecture and sightlines',
      'Dedicated focus on low-maintenance, climate-resilient Adelaide selections',
      'Experienced designers with an eye for tactile materials',
    ],
    faqs: [
      {
        question: 'What outdoor design services do you offer?',
        answer:
          'Concept landscape master plans, spatial planning, paving and decking selection, planting schedules, outdoor kitchens, and integrated indoor-outdoor thresholds.',
      },
      {
        question: 'What is your design process?',
        answer:
          'We review your site topography, sun path, and lifestyle desires, develop concept plans, refine together, and finalize detailed plans for landscaping contractors.',
      },
      {
        question: 'How do you set your design fees?',
        answer:
          'Fees are structured to your site size and design requirements, established upfront with no surprise costs.',
      },
    ],
    ctaText: 'Plan Your Outdoor Space',
  },
  {
    id: 'commercial-interior-design',
    slug: 'commercial-interior-design',
    title: 'Commercial Interior Design',
    subtitle: 'Interiors That Work as Hard as You Do',
    category: 'Interior Solutions',
    badgeCode: '10',
    overview:
      'Commercial interior design plays a defining role in the success of a business. Interiors shape how customers feel and how teams perform. We blend creativity with practicality, embracing trends like biophilic design — natural materials, light, and greenery — alongside adaptable, modular layouts that flex with changing needs. Sustainability and smart technology sit at the heart of our approach.',
    summaryPoints: [
      'Space Optimisation — Smarter commercial productivity',
      'Flexible Layouts — Modular designs ready to evolve',
      'Smart Technology — Seamlessly integrated work systems',
      'Cost Efficiency — High-quality finishes respecting your budget',
    ],
    whatWeDesignOrOfferTitle: 'What We Focus On',
    whatWeOffer: [
      'Space Optimisation — Smart planning that makes commercial spaces more productive',
      'Flexible Layouts — Modular, adaptable designs ready to evolve',
      'Smart Technology — Integrated systems that enhance efficiency',
      'Cost Efficiency — Functional, high-quality interiors that respect your budget',
    ],
    projectsSupportedTitle: 'Spaces We Design',
    projectsSupported: [
      'Corporate offices and co-working environments',
      'Retail stores and luxury showrooms',
      'Cafes, restaurants and hospitality venues',
      'Medical centres, dental clinics and allied health facilities',
      'Commercial reception foyers and conference suites',
    ],
    elementsTitle: 'The Elements of Commercial Interior Design',
    elements: [
      'Ergonomic space planning and compliant accessibility (DDA)',
      'Acoustic performance engineering and privacy partitioning',
      'Energy-efficient commercial lighting schemes',
      'High-durability commercial grade finishes and textiles',
      'Custom reception counters and brand-aligned display joinery',
      'Technology, AV and data connectivity integration',
    ],
    whyChoose: [
      'High-quality commercial design delivered strictly to schedule',
      'Flexible design adaptable to existing tenancies and heritage structures',
      'A genuine commitment to client ROI and customer experience',
      'Experienced commercial designers fluent in building code compliance',
      'Confidence and clarity through every approval and fit-out milestone',
    ],
    faqs: [
      {
        question: 'What commercial interior services do you offer?',
        answer:
          'Concept development, DDA compliant space planning, material and finish scheduling, custom joinery drawings, and tenancy fit-out coordination.',
      },
      {
        question: 'What is your design process?',
        answer:
          'We define operational requirements and brand identity, develop test-fits and schematic designs, refine based on stakeholder review, and detail construction documentation.',
      },
      {
        question: 'How do you set your design fees?',
        answer:
          'Fees are calculated based on tenancy square meterage and documentation scope, confirmed in writing before commencement.',
      },
    ],
    ctaText: 'Transform Your Commercial Space',
  },
  {
    id: 'renovation-remodelling',
    slug: 'renovation-remodelling',
    title: 'Renovation & Remodelling',
    subtitle: 'Rework, Refresh, Reimagine',
    category: 'Renovations & Extensions',
    badgeCode: '11',
    overview:
      'Renovation and remodelling breathe new life into existing spaces. Whether updating a tired layout or transforming a property entirely, we redesign with purpose — improving function, flow, and feel while respecting the character of the original structure. Our approach favours adaptable, sustainable solutions that stand the test of time.',
    summaryPoints: [
      'Space Optimisation — Rethinking layouts to work harder',
      'Flexible Layouts — Adaptable designs for how you live now',
      'Smart Technology — Modern integrations for comfort',
      'Cost Efficiency — Practical remodelling aligned to budget',
    ],
    whatWeDesignOrOfferTitle: 'What We Focus On',
    whatWeOffer: [
      'Space Optimisation — Rethinking layouts to make existing space work harder',
      'Flexible Layouts — Adaptable designs that suit how you live or work now',
      'Smart Technology — Modern integrations that lift comfort and efficiency',
      'Cost Efficiency — Practical remodelling solutions aligned to your budget',
    ],
    projectsSupportedTitle: 'Spaces We Remodel',
    projectsSupported: [
      'Whole-home structural redesigns',
      'Complete kitchen and laundry reconfigurations',
      'Master ensuite and family bathroom renovations',
      'Second-storey additions and dormer expansions',
      'Commercial tenancy alterations and adaptive reuse',
    ],
    elementsTitle: 'The Elements of a Successful Remodel',
    elements: [
      'Structural wall removal and steel beam integration',
      'Thermal efficiency and insulation upgrades',
      'Optimised natural lighting: skylights and glazed sliders',
      'Refined material and finish transitions',
      'Seamless blending of period detailing with clean modern lines',
    ],
    whyChoose: [
      'High-quality remodelling design delivered with precision',
      'Deep structural knowledge across timber frame, double brick & stone',
      'Substantial boost to property value, usability, and visual warmth',
      'A personal, client-centred approach from initial sketch to handover',
      'Experienced designers dedicated to getting every junction right',
    ],
    faqs: [
      {
        question: 'What remodelling services do you offer?',
        answer:
          'Concept design, space reconfiguration, structural opening plans, material selection, and complete renovation documentation.',
      },
      {
        question: 'What is your design process?',
        answer:
          'We measure and evaluate your existing building, draft concept layout options, refine the preferred scheme with you, and produce technical builder drawings.',
      },
      {
        question: 'How do you set your design fees?',
        answer:
          'Fees are scoped based on the complexity and extent of structural alterations, confirmed clearly upfront.',
      },
    ],
    ctaText: 'Begin Your Remodel',
  },
  {
    id: 'interior-2d-3d-layouts',
    slug: 'interior-2d-3d-layouts',
    title: 'Interior 2D/3D Layouts',
    subtitle: 'Plans That Bring Clarity',
    category: 'Visualisation & Layouts',
    badgeCode: '12',
    overview:
      'Clear layouts remove guesswork from design. Our 2D and 3D layout service helps you understand how a space will look, feel, and function before any work begins. From precise floor plans to realistic three-dimensional views, we give you the clarity to make confident decisions early — balancing smart space optimisation, flexibility, and cost efficiency.',
    summaryPoints: [
      'Space Optimisation — Layouts planned for maximum utility',
      'Flexible Layouts — Adaptable plans ready to evolve',
      'Smart Technology — Accurate digital modelling',
      'Cost Efficiency — Clear plans that prevent costly mistakes',
    ],
    whatWeDesignOrOfferTitle: 'What We Focus On',
    whatWeOffer: [
      'Space Optimisation — Layouts planned to make the most of every area',
      'Flexible Layouts — Adaptable plans ready to evolve with your needs',
      'Smart Technology — Accurate digital modelling for precise visualisation',
      'Cost Efficiency — Clear plans that reduce changes and save on cost',
    ],
    projectsSupportedTitle: 'Layouts We Create',
    projectsSupported: [
      'Residential house and apartment floor plans',
      'Detailed furniture and circulation layouts',
      'Kitchen, bathroom and joinery elevation plans',
      'Commercial office spatial studies and workstation layouts',
      'Detailed 3D cutaway perspectives and axonometric views',
    ],
    elementsTitle: 'The Elements of Effective Layouts',
    elements: [
      'Rigorous scale and proportional harmony',
      'Human circulation paths and accessibility corridors',
      'Functional furniture clearances and fixture ergonomics',
      'Spatial light orientation and view sightlines',
      'Clear dimensional annotation and room area schedules',
    ],
    whyChoose: [
      'Accurate, highly detailed 2D and 3D technical layouts',
      'Flexible across any home, building, or tenancy structure',
      'Decisions made with certainty before construction commits funds',
      'A genuine commitment to attentive, friendly client care',
      'Experienced designers with an eye for functional efficiency',
    ],
    faqs: [
      {
        question: 'What layout services do you offer?',
        answer:
          '2D floor plans, furniture layouts, spatial optimization studies, and realistic 3D interior views.',
      },
      {
        question: 'What is your design process?',
        answer:
          'We collect room measurements and lifestyle requirements, generate initial plans, revise with your feedback, and deliver high-res final documentation.',
      },
      {
        question: 'How do you set your design fees?',
        answer:
          'Fees are fixed based on room count or overall floor area, quoted clearly before we start.',
      },
    ],
    ctaText: 'Request Your Layouts',
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'industrial-elegance-condo',
    title: 'Industrial Elegance Condo',
    category: 'Residential',
    location: 'Renown Park & Metropolitan SA',
    year: '2025',
    tagline: 'Refined raw textures meet bespoke contemporary joinery.',
    description:
      'A striking residential interior and building design that blends exposed concrete surfaces and blackened steel with warm American oak accents. Created to deliver an expansive sense of volume with zoned private spaces.',
    scope: ['Full Interior Architecture', 'Custom Cabinetry', 'Structural Layout Planning', 'Lighting Design'],
    highlights: ['3.4m ceiling heights with bespoke clerestory glazing', 'Curated terrazzo and microcement wet areas', 'Integrated acoustic wall paneling'],
    architecturalStyle: 'Contemporary Industrial Minimalist',
    squareMeters: '240 m²',
  },
  {
    id: 'urban-zen-apartment',
    title: 'Urban Zen Apartment',
    category: 'Landscape',
    location: 'North Adelaide & Foothills SA',
    year: '2025',
    tagline: 'An integrated indoor-outdoor sanctuary rooted in biophilic design.',
    description:
      'Seamlessly connecting a refined interior living space with an outdoor sanctuary. Incorporating Australian stone paving, tranquil water accents, and lush drought-resilient plantings tailored for Adelaide climate.',
    scope: ['Outdoor Living Design', 'Courtyard Master Plan', 'Indoor-Outdoor Thresholds', 'Planting Curation'],
    highlights: ['Flush sill thresholds uniting lounge and courtyard', 'Integrated outdoor barbecue and stone dining bench', 'Architectural night illumination'],
    architecturalStyle: 'Biophilic Modernist',
    squareMeters: '185 m²',
  },
  {
    id: 'bohemian-rhapsody',
    title: 'Bohemian Rhapsody',
    category: 'Interiors',
    location: 'Norwood & Eastern Suburbs SA',
    year: '2025',
    tagline: 'Warm layered textures, bespoke timber joinery, and natural light.',
    description:
      'A richly layered residence balancing artistic individuality with calm functionality. Features custom walnut cabinetry, handmade ceramic tiles, and curated vintage and modern designer lighting.',
    scope: ['Full Interior Scheme', 'Bespoke Joinery', 'Colour & Materials Curation', 'Spatial Flow'],
    highlights: ['Sculptural curved island bench in Calacatta marble', 'Custom timber window seats with secret storage', 'Soft daylight penetration through sun tunnels'],
    architecturalStyle: 'Warm Organic Modern',
    squareMeters: '295 m²',
  },
  {
    id: 'luxury-skyline',
    title: 'Luxury Skyline Commercial',
    category: 'Commercial',
    location: 'Adelaide CBD & Fringe SA',
    year: '2025',
    tagline: 'High-performance workspace engineered for collaboration and prestige.',
    description:
      'An executive commercial floor designed to elevate client impressions and team productivity. Features executive boardrooms, open collaborative lounges, and private acoustic phone booths with panoramic views.',
    scope: ['Commercial Tenancy Fit-out', 'DDA Compliance', 'Acoustic Engineering', 'Custom Reception Counter'],
    highlights: ['Acoustic fluted timber wall systems', 'Automated circadian lighting systems', 'Full commercial DDA compliance and council approvals'],
    architecturalStyle: 'Modern Corporate Luxury',
    squareMeters: '620 m²',
  },
  {
    id: 'art-deco-revival',
    title: 'Art Deco Revival',
    category: 'Single Home',
    location: 'Prospect & City Fringe SA',
    year: '2025',
    tagline: 'Honouring heritage curves while embracing cutting-edge living.',
    description:
      'A comprehensive renovation and rear modern extension of an iconic 1930s residence. Striking curved brickwork and fluted glass pay homage to heritage roots, opening into an airy open-plan rear living pavilion.',
    scope: ['Heritage Assessment', 'Rear Pavilion Extension', 'Council Development Application', 'Interior Architecture'],
    highlights: ['Seamless junction between heritage stone and modern steel portal frame', 'Custom fluted glass pocket doors', 'Hydronic underfloor heating'],
    architecturalStyle: 'Heritage Deco Fusion',
    squareMeters: '340 m²',
  },
  {
    id: 'adelaide-hills-sanctuary',
    title: 'Adelaide Hills Sanctuary',
    category: 'Residential',
    location: 'Crafers, Adelaide Hills SA',
    year: '2024',
    tagline: 'A bushfire-resilient timber and stone retreat nestled into the canopy.',
    description:
      'Designed to respond to a steep topography and high BAL rating. Features rammed earth thermal mass walls, charred timber cladding, and expansive triple-glazed windows capturing valley views.',
    scope: ['Site Feasibility & BAL Assessment', 'Concept Design', 'Council Approvals', 'Construction Documentation'],
    highlights: ['BAL-40 compliant fire-rated exterior envelope', 'Passive solar heat gain with 7.8-star NatHERS rating', 'Integrated rainwater harvesting infrastructure'],
    architecturalStyle: 'Australian Contemporary Regionalism',
    squareMeters: '380 m²',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'functional-design-trends-that-blend-style-and-comfort',
    title: 'Functional Design Trends That Blend Style and Comfort',
    date: 'October 18, 2026',
    category: 'Design Trends',
    tags: ['Architecture', 'Modern Living', 'Interior Design', 'Sustainability'],
    excerpt:
      'Modern interior design is all about creating a sleek, functional, and aesthetically pleasing space that reflects contemporary living. Whether you’re updating a single room or redesigning your entire home, incorporating modern principles brings a fresh, sophisticated, and elegant ambience.',
    readTime: '5 min read',
    content: [
      'Modern interior design is all about creating a sleek, functional, and aesthetically pleasing space that reflects contemporary living. Whether you’re updating a single room or redesigning your entire home, incorporating modern interior design principles can bring a fresh, sophisticated, and elegant ambience.',
      'With an emphasis on minimalism, clean lines, open spaces, and smart functionality, modern design creates homes that look stunning while making everyday routines effortless. In South Australia, the blend of abundant natural sunlight and coastal-hills lifestyle has sparked a unique appreciation for spaces that breathe.',
      'Key pillars of this trend include biophilic elements like tactile timber surfaces, natural limestone, and unvarnished metals. When combined with zoned open-plan layouts and discrete service spaces like walk-in pantries and mudrooms, modern architecture feels both grand and intimate.',
      'By focusing on thoughtful proportions and timeless materials rather than fleeting trends, your home will continue to feel current and comfortable for decades to come.',
    ],
    commentsCount: 3,
  },
  {
    id: 'post-2',
    slug: 'innovative-interior-ideas-to-refresh-your-living-space',
    title: 'Innovative Interior Ideas to Refresh Your Living Space',
    date: 'October 12, 2026',
    category: 'Electrical & Lighting',
    tags: ['Lighting', 'Renovation', 'Space Optimisation'],
    excerpt:
      'Modern interior design is all about creating a sleek, functional, and aesthetically pleasing space that reflects contemporary living. Learn how architectural lighting and strategic spatial tweaks transform dark rooms into uplifting sanctuaries.',
    readTime: '4 min read',
    content: [
      'Modern interior design is all about creating a sleek, functional, and aesthetically pleasing space that reflects contemporary living. Lighting is frequently the single most overlooked element in home design, yet it dictates how every texture and colour is perceived.',
      'Layering your illumination — combining ambient indirect cove lighting with focused task lighting and subtle art spotlights — transforms flat spaces into rich, dynamic environments.',
      'Furthermore, reconsidering internal door openings, replacing solid barriers with concealed acoustic cavity sliders, or integrating high-level clerestory glazing brings natural light deep into previously shadowed hallways.',
    ],
    commentsCount: 1,
  },
  {
    id: 'post-3',
    slug: 'the-art-of-space-smart-designs-for-elegant-living',
    title: 'The Art of Space: Smart Designs for Elegant Living',
    date: 'September 28, 2026',
    category: 'Accessories',
    tags: ['Space Planning', 'Storage', 'Minimalism'],
    excerpt:
      'Smart designs that turn compact footprints into expansive living spaces. Discover how tailored joinery, hidden storage, and multi-functional zones redefine modern family life.',
    readTime: '6 min read',
    content: [
      'Modern interior design is all about creating a sleek, functional, and aesthetically pleasing space that reflects contemporary living. Whether you are redesigning an existing home or starting fresh, the art of space planning is about elimination of wasted square metres.',
      'By designing custom joinery that works as room dividers, incorporating concealed under-stair workstations, and designing full-height cabinetry with seamless finger-pull doors, rooms feel double their physical dimension.',
      'Our team at Renown focuses on everyday circulation paths — ensuring doorways, kitchen work triangles, and living zones feel natural and effortless.',
    ],
    commentsCount: 4,
  },
  {
    id: 'post-4',
    slug: 'transform-your-home-with-modern-interior-design-tips',
    title: 'Transform Your Home With Modern Interior Design Tips',
    date: 'September 15, 2026',
    category: 'Home Appliance',
    tags: ['Kitchens', 'Appliances', 'Modern Living'],
    excerpt:
      'Integrate seamless appliances, concealed extraction, and tactile surfaces to craft a culinary heart that functions with commercial precision and residential elegance.',
    readTime: '4 min read',
    content: [
      'The modern kitchen has evolved into the true social epicenter of the Australian home. Integrating high-performance induction cooktops with downdraft ventilation and fully integrated refrigeration creates sleek sightlines unbroken by bulky hardware.',
      'Pairing these technical efficiencies with natural stone splashbacks and warm timber battens ensures the kitchen remains welcoming and inviting for family gatherings.',
    ],
    commentsCount: 2,
  },
  {
    id: 'post-5',
    slug: 'elevate-every-corner-with-sleek-interior-concepts',
    title: 'Elevate Every Corner With Sleek Interior Concepts',
    date: 'August 30, 2026',
    category: 'Power Tools',
    tags: ['Craftsmanship', 'Joinery', 'Finishes'],
    excerpt:
      'From custom shadowlines to flush skirtings and concealed hinges: how precision detailing and expert craftsmanship define lasting architectural quality.',
    readTime: '5 min read',
    content: [
      'True architectural distinction is measured in millimetres. Shadowline details where walls meet ceilings, flush floor-to-ceiling door frames, and zero-clearance threshold transitions remove visual noise and let natural materials speak.',
      'Our construction documentation specifies these meticulous details so builders execute them with exactness and confidence.',
    ],
    commentsCount: 0,
  },
];

export const WORKFLOW_STEPS = [
  {
    step: 'Step 01',
    title: 'Initial Consultation',
    description:
      'Every project opens with a complimentary consultation. We take the time to understand your goals, lifestyle, budget, and requirements, whether you are planning a new home, renovation, extension, or commercial development. We walk you through our full design and project process, explaining how we work from concept to completion. You will leave with a clear picture of our scope of services, project timelines, and the design options available — everything you need to move forward with confidence.',
  },
  {
    step: 'Step 02',
    title: 'Design Development',
    description:
      'Once we understand your requirements and budget, we assess your site conditions, planning regulations, and development opportunities. Where needed, we collaborate with town planners, surveyors, and specialist consultants to gather essential site information. Using these insights, we prepare initial concept designs and floor plans tailored to your vision, then present, discuss, and refine them based on your feedback.',
  },
  {
    step: 'Step 03',
    title: 'Development Application',
    description:
      'If your project requires a Development Application, we manage the process on your behalf. Working closely with town planners and relevant authorities, we prepare and submit the necessary documentation — ensuring compliance with local regulations while securing the best possible outcome for your project.',
  },
  {
    step: 'Step 04',
    title: 'Detailed Design & Coordination',
    description:
      'Once your Development Application is approved, we refine the design by incorporating approval conditions and preparing detailed architectural drawings. We coordinate with structural engineers and specialist consultants while finalising layouts, elevations, sections, and material selections, readying your project for the next stage.',
  },
  {
    step: 'Step 05',
    title: 'Building Approvals',
    description:
      'We coordinate with specialist consultants to ensure all drawings meet the required building regulations and statutory standards. The completed documentation is then submitted to a Private Certifier and the relevant authorities for final approval, preparing your project for construction.',
  },
  {
    step: 'Step 06',
    title: 'Tender & Construction Documentation',
    description:
      'Following Building Approval, we prepare comprehensive construction documentation, including detailed drawings and specifications for tendering and construction. These documents give builders clear, accurate information, so your project is delivered efficiently and without uncertainty.',
  },
  {
    step: 'Step 07',
    title: 'Tender & Construction Administration',
    description:
      'When your project is ready for construction, we help you select the right contractor through either a competitive tender or a negotiated offer. Throughout construction, we help ensure your project is delivered according to the approved design, budget, and timeline by conducting regular site inspections, reviewing drawings, coordinating with builders, and certifying progress.',
  },
];

export const POST_CONSTRUCTION_SUPPORT = {
  title: 'Post Construction Support',
  description:
    'Following practical completion, we conduct a final inspection during the defects liability period to ensure any outstanding issues are addressed. Once all defects are rectified and the project meets the required standards, we assist with the final completion process — delivering your project, successfully, into your hands.',
};

export const CLIENT_TESTIMONIAL = {
  quote:
    'From concept to reality, the team turned my vision into a stunning, liveable space. I could not have asked for a better partner.',
  highlight: 'We transform your vision into beautifully crafted spaces.',
  author: 'South Australian Homeowner',
  project: 'Custom Home & Living Pavilion',
};

export const WHO_WE_WORK_WITH = [
  {
    title: 'Homeowners',
    desc: 'Planning a new custom home, complete renovation, or pavilion extension shaped around daily family life.',
  },
  {
    title: 'Property Owners',
    desc: 'Seeking to dramatically improve layout, lifestyle function, natural light, or capital property value.',
  },
  {
    title: 'Commercial Clients',
    desc: 'Planning thoughtful fit-outs, corporate upgrades, medical consulting suites, or new commercial facilities.',
  },
  {
    title: 'Developers',
    desc: 'Delivering small-scale residential developments, boutique subdivisions, townhouses, and multi-residential projects.',
  },
  {
    title: 'Early-Stage Explorers',
    desc: 'Seeking feasibility advice and zoning guidance before purchasing land or committing to a major property project.',
  },
];

export const SERVICE_IMAGES_MAP: Record<
  string,
  { cover: string; gallery: [string, string] }
> = {
  'building-design-architecture': {
    cover: '/images/hero_modern_exterior.jpg',
    gallery: [
      '/images/hero_pavilion_courtyard.jpg',
      '/images/process_step_02_design.jpg',
    ],
  },
  'interior-design-solutions': {
    cover: '/images/hero_minimalist_interior.jpg',
    gallery: [
      '/images/gallery_bohemian_rhapsody.jpg',
      '/images/gallery_urban_zen.jpg',
    ],
  },
  'construction-documentation': {
    cover: '/images/service_construction_docs.jpg',
    gallery: [
      '/images/process_step_04_detailed.jpg',
      '/images/process_step_03_approval.jpg',
    ],
  },
  'project-coordination-support': {
    cover: '/images/service_project_coordination.jpg',
    gallery: [
      '/images/process_step_01_consultation.jpg',
      '/images/service_construction_docs.jpg',
    ],
  },
  'renovations-extensions': {
    cover: '/images/service_renovations_extensions.jpg',
    gallery: [
      '/images/gallery_art_deco.jpg',
      '/images/hero_pavilion_courtyard.jpg',
    ],
  },
  '3d-visualisation-concept-development': {
    cover: '/images/hero_pavilion_courtyard.jpg',
    gallery: [
      '/images/hero_modern_exterior.jpg',
      '/images/gallery_industrial_condo.jpg',
    ],
  },
  'planning-design-consultation': {
    cover: '/images/process_step_01_consultation.jpg',
    gallery: [
      '/images/process_step_02_design.jpg',
      '/images/process_step_03_approval.jpg',
    ],
  },
  'residential-interior-design': {
    cover: '/images/gallery_bohemian_rhapsody.jpg',
    gallery: [
      '/images/hero_minimalist_interior.jpg',
      '/images/gallery_industrial_condo.jpg',
    ],
  },
  'outdoor-landscape-design': {
    cover: '/images/gallery_urban_zen.jpg',
    gallery: [
      '/images/hero_pavilion_courtyard.jpg',
      '/images/hero_modern_exterior.jpg',
    ],
  },
  'commercial-interior-design': {
    cover: '/images/gallery_luxury_skyline.jpg',
    gallery: [
      '/images/service_project_coordination.jpg',
      '/images/hero_minimalist_interior.jpg',
    ],
  },
  'renovation-remodelling': {
    cover: '/images/gallery_art_deco.jpg',
    gallery: [
      '/images/service_renovations_extensions.jpg',
      '/images/gallery_bohemian_rhapsody.jpg',
    ],
  },
  'interior-2d-3d-layouts': {
    cover: '/images/process_step_04_detailed.jpg',
    gallery: [
      '/images/process_step_02_design.jpg',
      '/images/gallery_industrial_condo.jpg',
    ],
  },
};

