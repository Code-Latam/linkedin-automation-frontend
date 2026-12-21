// lib/text/caseStudies.ts
// Two client case studies shown on /results and teased on the homepage.

export interface CaseStudySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CaseStudy {
  slug: string;
  title: string;
  industry: string;
  clientProfile: string;
  solution: string;
  sections: CaseStudySection[];
  takeaway: string;
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "intent-based-lead-generation-legal",
    title: "From traditional prospecting to intent-based lead generation",
    industry: "Legal services / Fractional General Counsel",
    clientProfile:
      "A provider of outsourced legal leadership for growing businesses",
    solution: "Astrolab Meeting Maker — Intent Radar and AI-powered outreach",
    sections: [
      {
        heading: "The challenge",
        paragraphs: [
          "A specialist legal services firm was growing two complementary offerings: a free Business Legal Rating platform helping companies assess their legal preparedness, and an embedded legal management service providing growing businesses with experienced General Counsel and legal team capabilities without the cost of hiring a full-time executive.",
          "The challenge was reaching CEOs, founders and business owners who needed senior legal leadership but weren't yet ready to establish an in-house legal department. Traditional prospecting based on company profiles and job titles alone wasn't enough — the firm needed to identify businesses showing signs of an immediate or emerging legal need.",
        ],
      },
      {
        heading: "The Meeting Maker approach",
        paragraphs: [
          "We introduced Meeting Maker's Intent Radar to complement traditional ideal customer profile (ICP) targeting with buying-intent signals. Instead of simply finding companies that matched the target audience, the platform looked for prospects demonstrating relevant needs and potential buying signals, including:",
        ],
        bullets: [
          "Companies hiring legal professionals or seeking legal support.",
          "Business owners discussing legal challenges.",
          "Companies experiencing growth or funding events that could create new legal requirements.",
          "Prospects expressing dissatisfaction with existing arrangements.",
        ],
      },
      {
        heading: "How it worked in practice",
        paragraphs: [
          "Meeting Maker surfaced relevant prospects and provided actionable lead information for outreach, configured to support LinkedIn engagement and AI-powered conversations designed to turn relevant prospects into qualified meetings.",
        ],
      },
      {
        heading: "Early results",
        paragraphs: [
          "During the initial deployment, the client subscribed to Meeting Maker and activated the platform. Intent Radar identified two relevant prospects matching the client's target market — both surfaced with recent buying-intent signals, including one signal that was only two days old when presented. The client received the lead details and could use them for direct outreach.",
          "This demonstrated a more proactive approach to business development: identifying potential clients based not only on who they are, but also on what they are currently experiencing.",
        ],
      },
    ],
    takeaway:
      "Better prospecting starts with understanding why someone might need your services right now. Meeting Maker combines ICP targeting with buying-intent discovery, helping professional service firms focus their outreach on prospects with a relevant reason to engage.",
  },
  {
    slug: "ai-outreach-messaging-control",
    title: "Combining AI-powered outreach with complete messaging control",
    industry: "LinkedIn visibility consulting / Professional services",
    clientProfile:
      "An established LinkedIn visibility strategist serving fractional executives, coaches and consultants",
    solution:
      "Astrolab Meeting Maker — AI-powered outreach, messaging templates and approval workflows",
    sections: [
      {
        heading: "The challenge",
        paragraphs: [
          "An established LinkedIn visibility strategist had been helping fractional executives and consultants build their presence and generate business through LinkedIn outreach for several years. Her existing sales process involved multiple specialized tools for outreach, engagement and relationship building.",
          "She was interested in Meeting Maker because of its ability to bring outreach, marketing and inbound lead generation together through AI agents. However, she had an important requirement: her professional reputation depended on the quality and tone of her communications. She wanted the efficiency of AI automation but wasn't comfortable allowing software to send messages without reviewing them first — and she needed more flexibility to control follow-up messaging and maintain her established communication style.",
        ],
      },
      {
        heading: "The Meeting Maker approach",
        paragraphs: [
          "Rather than expecting the client to change her working methods, we used her feedback to improve the platform. Following several conversations and a demonstration of her existing workflow, we introduced three important enhancements:",
        ],
      },
      {
        heading: "1. Approval before sending",
        paragraphs: [
          "Clients can now require approval before an AI agent sends an individual message through LinkedIn or email. Messages can be reviewed, edited, approved or rejected through the Meeting Maker activity interface — giving professionals greater control over how their communications are delivered.",
        ],
      },
      {
        heading: "2. Custom messaging templates",
        paragraphs: [
          "We introduced reusable message templates for LinkedIn and email follow-ups, allowing professionals to define their own messaging and maintain greater consistency throughout their outreach campaigns.",
        ],
      },
      {
        heading: "3. Automated LinkedIn profile engagement",
        paragraphs: [
          "We introduced Profile Engagement functionality, allowing the BDR agent to visit a prospect's LinkedIn profile before connecting, like their most recent post, comment on their most recent post, and then continue with the connection and outreach workflow. These activities help establish familiarity before the initial connection request.",
        ],
      },
      {
        heading: "The outcome",
        paragraphs: [
          "After receiving access to the new functionality, the client responded: \"This is incredible. Thank you for implementing those changes so quickly! Having the ability to approve messages and use templates is a game-changer for me.\"",
          "More importantly, her feedback helped shape functionality that can benefit other Meeting Maker clients who want AI-driven efficiency without sacrificing control over their professional communications.",
        ],
      },
    ],
    takeaway:
      "Automation should adapt to the professional, not the other way around. Meeting Maker combines the efficiency of AI agents with the flexibility to control messaging, approve communications and personalize outreach workflows — a more adaptable sales engine that respects the importance of personal relationships and professional reputation.",
  },
];