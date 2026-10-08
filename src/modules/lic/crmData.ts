import { LICCustomer, CRMTask } from "./types";

export const INITIAL_LIC_CUSTOMERS: LICCustomer[] = [
  {
    id: "cust-101",
    name: "Rajesh Kumar",
    dob: "1992-05-14",
    age: 32,
    gender: "Male",
    phone: "+91 98401 23456",
    email: "rajesh.k@example.com",
    occupation: "Software Engineering Manager",
    annualIncome: 1800000,
    budgetPerYear: 120000,
    financialGoal: "Child Education",
    existingPolicies: [
      {
        id: "pol-01",
        policyNumber: "334981204",
        planNo: "714",
        planName: "LIC New Endowment Plan",
        sumAssured: 500000,
        commencementDate: "2018-03-28",
        premiumAmount: 24500,
        premiumMode: "Yearly",
        status: "In Force"
      }
    ],
    purchasedPlanNos: ["714"],
    interestedPlanNos: ["733", "736"],
    notes: [
      "Wants a guaranteed goal plan for daughter's higher education at age 18.",
      "Prefers limited pay option so premiums end before age 45."
    ],
    activities: [
      {
        id: "act-01",
        timestamp: "2026-03-10T10:30:00Z",
        type: "Phone Call",
        description: "Discussed LIC Jeevan Labh (Plan 733) 16-yr term / 10-yr PPT for ₹10 Lakh SA.",
        author: "Admin Agent"
      },
      {
        id: "act-02",
        timestamp: "2026-03-12T14:15:00Z",
        type: "Proposal Shared",
        description: "Emailed calculation illustration showing ₹10L SA maturity payout of ~₹17.8 Lakhs.",
        author: "Admin Agent"
      }
    ],
    status: "Proposal Shared",
    createdAt: "2026-02-15T09:00:00Z",
    lastContactedAt: "2026-03-12T14:15:00Z"
  },
  {
    id: "cust-102",
    name: "Priya Sundaram",
    dob: "1988-11-20",
    age: 36,
    gender: "Female",
    phone: "+91 94440 88219",
    email: "priya.sundaram@example.com",
    occupation: "Architect & Partner",
    annualIncome: 2400000,
    budgetPerYear: 200000,
    financialGoal: "Retirement Pension",
    existingPolicies: [],
    purchasedPlanNos: [],
    interestedPlanNos: ["736", "871", "857"],
    notes: [
      "Looking for lifelong guaranteed tax-free annual income starting after retirement.",
      "Interested in 8% lifetime payout structure under LIC Jeevan Umang."
    ],
    activities: [
      {
        id: "act-03",
        timestamp: "2026-03-01T11:00:00Z",
        type: "Meeting",
        description: "In-person consultation at office. Presented Jeevan Umang Plan 736 vs Jeevan Utsav Plan 871.",
        author: "Admin Agent"
      }
    ],
    status: "Contacted",
    createdAt: "2026-02-28T16:00:00Z",
    lastContactedAt: "2026-03-01T11:00:00Z"
  },
  {
    id: "cust-103",
    name: "Murugan Chidambaram",
    dob: "1979-08-04",
    age: 45,
    gender: "Male",
    phone: "+91 98842 55102",
    email: "m.chidambaram@example.com",
    occupation: "Business Owner - Logistics",
    annualIncome: 3500000,
    budgetPerYear: 500000,
    financialGoal: "Pure Family Protection",
    existingPolicies: [
      {
        id: "pol-02",
        policyNumber: "712093841",
        planNo: "715",
        planName: "LIC New Money Back Plan",
        sumAssured: 1000000,
        commencementDate: "2015-06-15",
        premiumAmount: 68000,
        premiumMode: "Yearly",
        status: "In Force"
      }
    ],
    purchasedPlanNos: ["715"],
    interestedPlanNos: ["760", "745"],
    notes: [
      "High net worth client wanting ₹1 Crore pure term cover (LIC Jeevan Amar Plan 760).",
      "Also requested information on LIC Jeevan Shiromani (Plan 745)."
    ],
    activities: [
      {
        id: "act-04",
        timestamp: "2026-03-14T09:30:00Z",
        type: "Lead Created",
        description: "Inbound inquiry via website portal for high sum assured term insurance.",
        author: "System"
      }
    ],
    status: "New Lead",
    createdAt: "2026-03-14T09:30:00Z",
    lastContactedAt: "2026-03-14T09:30:00Z"
  },
  {
    id: "cust-104",
    name: "Ananya Sharma",
    dob: "1996-02-10",
    age: 28,
    gender: "Female",
    phone: "+91 97112 30982",
    email: "ananya.s@example.com",
    occupation: "Senior UX Designer",
    annualIncome: 1500000,
    budgetPerYear: 75000,
    financialGoal: "Tax Saving",
    existingPolicies: [],
    purchasedPlanNos: ["733"],
    interestedPlanNos: ["733"],
    notes: [
      "Completed policy issuance for LIC Jeevan Labh Plan 733 ₹5 Lakh SA.",
      "First premium receipt generated and policy bond dispatched."
    ],
    activities: [
      {
        id: "act-05",
        timestamp: "2026-03-05T15:00:00Z",
        type: "Policy Issued",
        description: "Policy Bond No. 918230192 issued successfully. NACH mandate configured.",
        author: "Admin Agent"
      }
    ],
    status: "Policy Issued",
    createdAt: "2026-02-01T10:00:00Z",
    lastContactedAt: "2026-03-05T15:00:00Z"
  }
];

export const INITIAL_CRM_TASKS: CRMTask[] = [
  {
    id: "task-01",
    customerId: "cust-101",
    customerName: "Rajesh Kumar",
    type: "Proposal Follow-up",
    title: "Follow up on Plan 733 Jeevan Labh ₹10L SA Proposal",
    dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Tomorrow
    priority: "High",
    status: "Pending",
    notes: "Check if he wants 16-yr term or 21-yr term."
  },
  {
    id: "task-02",
    customerId: "cust-102",
    customerName: "Priya Sundaram",
    type: "Call",
    title: "Schedule home visit to collect Jeevan Umang application form",
    dueDate: new Date(Date.now() + 172800000).toISOString().split("T")[0], // 2 days
    priority: "Medium",
    status: "Pending",
    notes: "Collect address proof and cancelled cheque."
  },
  {
    id: "task-03",
    customerId: "cust-103",
    customerName: "Murugan Chidambaram",
    type: "Call",
    title: "Initial callback to Murugan for Jeevan Amar Term Insurance",
    dueDate: new Date().toISOString().split("T")[0], // Today
    priority: "High",
    status: "Pending",
    notes: "Explain medical test requirements for ₹1 Cr cover."
  },
  {
    id: "task-04",
    customerId: "cust-104",
    customerName: "Ananya Sharma",
    type: "Renewal Reminder",
    title: "Send first policy anniversary thank you & renewal reminder",
    dueDate: "2027-02-15",
    priority: "Low",
    status: "Pending",
    notes: "Automated renewal tracking."
  }
];
