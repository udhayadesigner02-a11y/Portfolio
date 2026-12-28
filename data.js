/**
 * PORTFOLIO DATA CONFIGURATION — UDHAYA KUMAR
 * Updated per design review corrections PDF.
 */

window.PORTFOLIO_DATA = {
  profile: {
    name: "Udhaya Kumar",
    initials: "UK",
    headline:
      "I design end-to-end digital experiences that balance user needs and business goals.",
    currentRole: "Senior Product Designer",
    introSummary:
      "I bring 6+ years of design experience to creating intuitive digital experiences. I combine UX and visual design with smooth motion, front-end thinking and AI solutions to turn ideas into smarter, more impactful interfaces.",
    location: "Chennai, India",
    availability: "Open to Senior Product Design & AI-first UX roles",
    resumeUrl: "assets/Udhaya_Kumar_Resume.pdf",
    resumeFilename: "Udhaya_Kumar_Resume.pdf",
    avatarImageUrl: "assets/udhaya-portrait.svg"
  },

  // 4 Core-Skills Cards (Light Theme, pastel gradient cards with 20px padding)
  skills: [
    {
      category: "Research",
      yardage: "1. Core Skill",
      status: "Discovery & Strategy",
      theme: "green",
      summary:
        "Uncovering user pain points and aligning product direction with measurable business goals.",
      items: [
        "UX strategy",
        "User Interviews",
        "Personas",
        "Journey Mapping",
        "Usability Testing"
      ]
    },
    {
      category: "Interaction",
      yardage: "2. Core Skill",
      status: "Craft & Motion",
      theme: "blue",
      summary:
        "Designing intuitive digital interfaces with smooth motion, clear hierarchy and responsive layouts.",
      items: [
        "Wireframe & Prototyping",
        "Visual Design",
        "Interaction Design",
        "Journey Mapping",
        "Responsive Design",
        "Motion Design",
        "Information Architecture"
      ]
    },
    {
      category: "Systems & Teams",
      yardage: "3. Core Skill",
      status: "Scale & Handoff",
      theme: "purple",
      summary:
        "Building accessible pattern libraries and partnering closely with engineering teams from concept to launch.",
      items: [
        "Design Systems",
        "Pattern Libraries",
        "Accessibility",
        "Design Workshops",
        "Developer Handoff",
        "Cross-functional Collaboration"
      ]
    },
    {
      category: "AI Design",
      yardage: "4. Core Skill",
      status: "Next-Gen UX",
      theme: "amber",
      summary:
        "Integrating AI solutions, copilot patterns and prompt-driven workflows into smarter products.",
      items: [
        "AI solutions",
        "Prompt Engineering",
        "AI-UX",
        "AI Copilot Design",
        "AI-assist Design Workflows"
      ]
    }
  ],

  // 4 Project Cards (Dark Theme) — First image used as card thumbnail
  projects: [
    {
      id: "cloudgatehost",
      kicker: "Cloudgate Host",
      cardTitle: "DNS & CDN Platform",
      title: "CloudGateHost: DNS & CDN Platform",
      status: "Live. Web Platform",
      summary:
        "End-to-end research, features and experience for a DNS and CDN hosting service.",
      subtext:
        "I worked on CloudGateHost from scratch, covering research, features and functionality for a DNS and CDN hosting service. The experience brings together domain search, DNS health checks, security solutions and tiered pricing, organising complex technical services into a clear journey that helps users explore, compare and choose with confidence.",
      images: [
        {
          src: "assets/projects/cloudgate-1.png",
          alt: "CloudGateHost Boost Your Website Performance with Advanced DNS Solutions"
        },
        {
          src: "assets/projects/cloudgate-2.png",
          alt: "CloudGateHost Monthly Plans — Free, Basic, Premium, and Enterprise"
        }
      ],
      linkLabel: "Visit CloudGateHost ↗",
      projectUrl: "https://cloudgatehost.com/",
      isDisabledLink: false
    },
    {
      id: "xylium",
      kicker: "Xylium",
      cardTitle: "Payment Gateway & UPI Platform",
      title: "Xylium: Payment Gateway & UPI Platform",
      status: "Live. 10+ Payment Products",
      summary:
        "Reusable UI components and design-system patterns across 10 fintech payment products.",
      subtext:
        "Designed reusable UI components and design-system patterns for Xylium, a fintech platform covering payment gateway, UPI switch and payout services. Supported consistent experiences across around 10 payment products, with a focus on making complex, secure, real-time transaction services clear, accessible and easy to navigate for businesses.",
      images: [
        {
          src: "assets/projects/xylium-1.png",
          alt: "Xylium Fintech Hub — UPI Switch, Secure Pay, Money Transfer, Banking"
        },
        {
          src: "assets/projects/xylium-2.png",
          alt: "Xylium Product Suite — XyliumFlow, XyPush, XyGuard, XySwitch, XyRecon, XyFort, XyliumVault, XyNest"
        }
      ],
      linkLabel: "Visit Xylium ↗",
      projectUrl: "https://www.xylium.com/",
      isDisabledLink: false
    },
    {
      id: "ethan-ai",
      kicker: "Ethan AI",
      cardTitle: "Smart Productivity Assistant",
      title: "Ethan AI: Smart Productivity Assistant",
      status: "Work in progress",
      summary:
        "In-development AI dashboard helping users prioritize, postpone, or cancel daily schedules.",
      subtext:
        "Ethan AI is an in-development dashboard and web app for managing daily meetings, interviews and tasks. Its AI assistant analyses priorities and helps users decide what to focus on, postpone or cancel. Continuous daily support brings schedules together, reducing planning effort and helping users stay organised and in control.",
      images: [
        {
          src: "assets/projects/ethan-1.png",
          alt: "E.T.H.A.N Intelligent Business Operating System — Core AI"
        }
      ],
      linkLabel: "Work in progress",
      projectUrl: "",
      isDisabledLink: true
    },
    {
      id: "gpay-rewards",
      kicker: "Google Pay Rewards",
      cardTitle: "UX Case Study",
      title: "Google Pay Rewards: UX Case Study",
      status: "UX Research Case Study",
      summary:
        "Independent UX research concept making coupons and cashback easier to discover and redeem.",
      subtext:
        "Google Pay rewards can be easy to miss, leaving coupons unclaimed and cashback unused. This independent UX concept makes rewards easier to notice, understand and redeem. The goal is to help people find their benefits quickly and use them with confidence, while keeping everyday payments simple, smooth and free from interruptions.",
      images: [
        {
          src: "assets/projects/gpay-1.png",
          alt: "Google Pay Optimizing Reward Visibility Through UI Improvements"
        },
        {
          src: "assets/projects/gpay-2.png",
          alt: "Google Pay Rewards, Home, and Offer Redemption mobile screens"
        }
      ],
      linkLabel: "View Case Study on GitHub ↗",
      projectUrl: "https://github.com/udhayadesigner02-a11y",
      isDisabledLink: false
    }
  ],

  // 4 Experience Cards (Dark Theme with subtle emerald radial glow, 20px padding)
  experience: [
    {
      role: "Senior UI/UX Designer",
      company: "Cloudrevel Innovation",
      period: "2023 - Present",
      summary:
        "Leading end-to-end product design, AI-first UX workflows, and scalable design systems across web platforms.",
      highlights: ["Usability testing", "Interactive design", "Project leadership", "Dev & QA support", "AI prompting"]
    },
    {
      role: "UI/UX Designer",
      company: "Hod. Digital",
      period: "2022 - 2023",
      summary:
        "Crafted intuitive user flows, interactive prototypes and responsive digital experience for client products.",
      highlights: ["Website design", "Product research", "User flows", "Responsive layouts", "App design"]
    },
    {
      role: "Graphics Designer",
      company: "Mad Street Den",
      period: "2021 - 2022",
      summary:
        "Created visual storytelling assets, product graphics, and campaign systems for an enterprise AI company.",
      highlights: ["3D model creation", "Image retouching", "UI design support", "AI model data feeding", "AI rendering outputs"]
    },
    {
      role: "Graphics Designer",
      company: "Muby Technology",
      period: "2019 - 2020",
      summary:
        "Designed digital brand assets, web interfaces, and marketing visuals establishing a strong foundation in visual craft.",
      highlights: ["3D model creation", "Image retouching", "UI design support", "AI rendering outputs", "Wireframes & research tasks"]
    }
  ],

  contact: {
    kicker: "HOLE 05 • CONTACT US",
    preheading: "Let’s Connect",
    heading: "Build Something Great!",
    email: "udhayadesigner02@gmail.com",
    links: [
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/udhaya-kumar-desinger0102/"
      },
      {
        label: "Instagram",
        url: "https://www.instagram.com/athestic_designer"
      },
      {
        label: "Behance",
        url: "https://www.behance.net/udhayakumar02"
      }
    ]
  }
};
