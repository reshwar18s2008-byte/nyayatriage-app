import { calculateCuiScore } from '../utils/triageEngine.js';

export const PETITIONERS = [
  "Ramesh Gowda", "Meenakshi Sundaram", "Syed Abdul Rahman", "Lakshmi Narayana Murthy",
  "Kavitha Deshpande", "Venkatesh Prasad", "Anitha Subramanian", "Mohammed Irfan Khan",
  "Suresh Babu Reddy", "Padmavathi Hegde", "Karthikeya Nair", "Nagaraj Shetty",
  "Deepa Kulkarni", "Raghavendra Rao", "Shanthamma", "Arjun Malhotra",
  "Bhavani Shankar", "Zainab Begum", "Manjunath Swamy", "Priya Darshini"
];

export const RESPONDENTS = [
  "State of Karnataka", "Bengaluru Development Authority (BDA)", "National Highways Authority of India",
  "M/s Apex Infra Developers Pvt. Ltd.", "Bruhat Bengaluru Mahanagara Palike (BBMP)",
  "Karnataka State Road Transport Corp.", "M/s Horizon FinCorp Ltd.", "Union of India & Ors.",
  "Special Land Acquisition Officer", "Commissioner of Police, Bengaluru",
  "M/s Sri Balaji Textiles", "Sub-Registrar, Yelahanka", "Karnataka Industrial Areas Dev. Board"
];

export const CATEGORIES = [
  "Criminal / Bail",
  "Civil / Property",
  "Land Acquisition",
  "Motor Accident Claim",
  "NI Act Sec 138",
  "Family / Custody"
];

export const LANGUAGES = ["Kannada", "Hindi", "Tamil", "English"];

export const CLUSTER_BATCHES = [
  "NH-44 Land Compensation Batch",
  "Sec 138 Cheque Bounce Batch-A",
  "BMRCL Phase-3 Acquisition Batch",
  "KIADB Industrial Plot Allotment Batch"
];

export const MISSING_DOC_POOL = [
  "FSL Forensic Toxicology Report",
  "Witness Summons Service Receipt",
  "Certified Copy of Mutation Register (RTC)",
  "Medical Board Disability Certificate",
  "Bank Cheque Return Memo Verification",
  "Investigating Officer Case Diary",
  "Valuation Surveyor Site Report"
];

export const STATUTE_MAPPINGS = {
  "Criminal / Bail": {
    legacy: "Sec 439 CrPC r/w Sec 420 & 406 IPC",
    modern: "Sec 483 BNSS 2023 r/w Sec 318(4) & 316(2) BNS 2023"
  },
  "Civil / Property": {
    legacy: "Order XXXIX Rules 1 & 2 CPC, Sec 34 Specific Relief Act",
    modern: "Order XXXIX Rules 1 & 2 CPC (Commercial & Civil Fast-Track Rules)"
  },
  "Land Acquisition": {
    legacy: "Sec 18 Land Acquisition Act 1894",
    modern: "Sec 64 RFCTLARR Act 2013 (Fair Compensation Mandate)"
  },
  "Motor Accident Claim": {
    legacy: "Sec 166 Motor Vehicles Act 1988",
    modern: "Sec 166 MV Amendment Act 2019 (Structured Tribunal Claim)"
  },
  "NI Act Sec 138": {
    legacy: "Sec 138 & 142 Negotiable Instruments Act 1881",
    modern: "Sec 138 & 143A NI Act (Interim Compensation Summary Trial)"
  },
  "Family / Custody": {
    legacy: "Sec 7 & 25 Guardians and Wards Act 1890",
    modern: "Sec 7 & 25 GWA r/w Family Courts Expedited Welfare Protocol"
  }
};

export const PRECEDENTS_POOL = {
  "Criminal / Bail": [
    "Satender Kumar Antil vs. CBI (2022) 10 SCC 51 â€” Bail is the rule, jail is the exception in non-heinous offenses.",
    "Arnesh Kumar vs. State of Bihar (2014) 8 SCC 273 â€” Mandatory compliance with notice of appearance before arrest."
  ],
  "Civil / Property": [
    "Dalpat Kumar vs. Prahlad Singh (1992) 1 SCC 719 â€” Prima facie case, balance of convenience, and irreparable injury test.",
    "Anathula Sudhakar vs. P. Buchi Reddy (2008) 4 SCC 594 â€” Principles governing bare injunction vs. declaration suits."
  ],
  "Land Acquisition": [
    "Indore Development Authority vs. Manoharlal (2020) 8 SCC 129 â€” Interpretation of lapsing and compensation deposit.",
    "Special Land Acquisition Officer vs. Karigowda (2010) 5 SCC 708 â€” Capitalization method for agricultural land valuation."
  ],
  "Motor Accident Claim": [
    "National Insurance Co. Ltd. vs. Pranay Sethi (2017) 16 SCC 680 â€” Standardization of future prospects and consortium.",
    "Sarla Verma vs. DTC (2009) 6 SCC 121 â€” Multiplier formula for motor accident compensation computation."
  ],
  "NI Act Sec 138": [
    "Meters and Instruments Pvt. Ltd. vs. Kanchan Mehta (2018) 1 SCC 560 â€” Compounding and summary disposal of cheque dishonor.",
    "Rangappa vs. Sri Mohan (2010) 11 SCC 441 â€” Statutory presumption under Sec 139 NI Act regarding legally enforceable debt."
  ],
  "Family / Custody": [
    "Gaurav Nagpal vs. Sumedha Nagpal (2009) 1 SCC 42 â€” Paramount consideration of child welfare over statutory rights.",
    "Yashita Sahu vs. State of Rajasthan (2020) 3 SCC 67 â€” Visitation rights and shared parenting guidelines."
  ]
};

export function getRegionalParagraphs(lang, petitioner, respondent, category, pendencyDays) {
  const englishParas = [
    `The Petitioner, ${petitioner}, has invoked the jurisdiction of this Hon'ble Court against ${respondent} seeking urgent adjudication in a ${category} dispute pending for ${pendencyDays} days.`,
    `Despite repeated appearances on prior dates, effective hearing could not materialize due to procedural backlog, causing severe financial and personal hardship to the Petitioner (Senior Citizen / Primary Breadwinner).`,
    `The cause of action arose within the territorial limits of Bengaluru Urban District, attracting statutory relief under ${STATUTE_MAPPINGS[category].modern} (formerly ${STATUTE_MAPPINGS[category].legacy}).`,
    `In light of settled judicial precedents and constitutional guarantees of speedy trial under Article 21, the Petitioner prays for immediate priority listing and interim relief.`
  ];

  if (lang === "Kannada") {
    return [
      {
        id: "p1",
        vernacularText: `à²…à²°à³à²œà²¿à²¦à²¾à²°à²°à²¾à²¦ ${petitioner} à²…à²µà²°à³ à²ªà³à²°à²¤à²¿à²µà²¾à²¦à²¿ ${respondent} à²µà²¿à²°à³à²¦à³à²§ ${category} à²ªà³à²°à²•à²°à²£à²¦à²²à³à²²à²¿ à²¤à³à²°à³à²¤à³ à²¨à³à²¯à²¾à²¯ à²•à³‹à²°à²¿ à²ˆ à²˜à²¨ à²¨à³à²¯à²¾à²¯à²¾à²²à²¯à²•à³à²•à³† à²…à²°à³à²œà²¿ à²¸à²²à³à²²à²¿à²¸à²¿à²°à³à²¤à³à²¤à²¾à²°à³† (à²¬à²¾à²•à²¿ à²…à²µà²§à²¿: ${pendencyDays} à²¦à²¿à²¨à²—à²³à³).`,
        englishText: englishParas[0]
      },
      {
        id: "p2",
        vernacularText: `à²¹à²¿à²‚à²¦à²¿à²¨ à²µà²¿à²šà²¾à²°à²£à²¾ à²¦à²¿à²¨à²¾à²‚à²•à²—à²³à²²à³à²²à²¿ à²¹à²¾à²œà²°à²¾à²—à²¿à²¦à³à²¦à²°à³‚ à²†à²¡à²³à²¿à²¤à²¾à²¤à³à²®à²• à²µà²¿à²³à²‚à²¬à²¦à²¿à²‚à²¦ à²µà²¿à²šà²¾à²°à²£à³† à²¨à²¡à³†à²¦à²¿à²°à³à²µà³à²¦à²¿à²²à³à²². à²‡à²¦à²°à²¿à²‚à²¦ à²…à²°à³à²œà²¿à²¦à²¾à²°à²°à²¿à²—à³† à²¤à³€à²µà³à²° à²†à²°à³à²¥à²¿à²• à²®à²¤à³à²¤à³ à²®à²¾à²¨à²¸à²¿à²• à²¸à²‚à²•à²·à³à²Ÿ à²‰à²‚à²Ÿà²¾à²—à²¿à²¦à³†.`,
        englishText: englishParas[1]
      },
      {
        id: "p3",
        vernacularText: `à²¸à²¦à²°à²¿ à²µà³à²¯à²¾à²œà³à²¯à²µà³ à²¬à³†à²‚à²—à²³à³‚à²°à³ à²¨à²—à²° à²œà²¿à²²à³à²²à²¾ à²µà³à²¯à²¾à²ªà³à²¤à²¿à²¯à²²à³à²²à²¿ à²¨à²¡à³†à²¦à²¿à²¦à³à²¦à³, ${STATUTE_MAPPINGS[category].modern} à²…à²¡à²¿à²¯à²²à³à²²à²¿ à²•à²¾à²¨à³‚à²¨à³à²¬à²¦à³à²§ à²ªà²°à²¿à²¹à²¾à²°à²•à³à²•à³† à²…à²°à³à²¹à²µà²¾à²—à²¿à²¦à³†.`,
        englishText: englishParas[2]
      },
      {
        id: "p4",
        vernacularText: `à²­à²¾à²°à²¤ à²¸à²‚à²µà²¿à²§à²¾à²¨à²¦ 21à²¨à³‡ à²µà²¿à²§à²¿à²¯à²¡à²¿ à²¤à³à²µà²°à²¿à²¤ à²¨à³à²¯à²¾à²¯à²¦ à²¹à²•à³à²•à²¿à²¨ à²†à²§à²¾à²°à²¦ à²®à³‡à²²à³† à²ˆ à²ªà³à²°à²•à²°à²£à²µà²¨à³à²¨à³ à²†à²¦à³à²¯à²¤à³†à²¯ à²®à³‡à²°à³†à²—à³† à²µà²¿à²šà²¾à²°à²£à³†à²—à³† à²•à³ˆà²—à³†à²¤à³à²¤à²¿à²•à³Šà²³à³à²³à²¬à³‡à²•à³†à²‚à²¦à³ à²ªà³à²°à²¾à²°à³à²¥à²¿à²¸à²²à²¾à²—à²¿à²¦à³†.`,
        englishText: englishParas[3]
      }
    ];
  }

  if (lang === "Hindi") {
    return [
      {
        id: "p1",
        vernacularText: `à¤¯à¤¾à¤šà¤¿à¤•à¤¾à¤•à¤°à¥à¤¤à¤¾ ${petitioner} à¤¨à¥‡ à¤ªà¥à¤°à¤¤à¤¿à¤µà¤¾à¤¦à¥€ ${respondent} à¤•à¥‡ à¤µà¤¿à¤°à¥à¤¦à¥à¤§ ${category} à¤µà¤¿à¤µà¤¾à¤¦ à¤®à¥‡à¤‚ à¤¤à¤¤à¥à¤•à¤¾à¤² à¤¸à¥à¤¨à¤µà¤¾à¤ˆ à¤¹à¥‡à¤¤à¥ à¤‡à¤¸ à¤®à¤¾à¤¨à¤¨à¥€à¤¯ à¤¨à¥à¤¯à¤¾à¤¯à¤¾à¤²à¤¯ à¤•à¥‡ à¤¸à¤®à¤•à¥à¤· à¤¯à¤¾à¤šà¤¿à¤•à¤¾ à¤ªà¥à¤°à¤¸à¥à¤¤à¥à¤¤ à¤•à¥€ à¤¹à¥ˆ (à¤²à¤‚à¤¬à¤¿à¤¤ à¤…à¤µà¤§à¤¿: ${pendencyDays} à¤¦à¤¿à¤¨)à¥¤`,
        englishText: englishParas[0]
      },
      {
        id: "p2",
        vernacularText: `à¤ªà¤¿à¤›à¤²à¥€ à¤¤à¤¿à¤¥à¤¿à¤¯à¥‹à¤‚ à¤ªà¤° à¤‰à¤ªà¤¸à¥à¤¥à¤¿à¤¤ à¤¹à¥‹à¤¨à¥‡ à¤•à¥‡ à¤¬à¤¾à¤µà¤œà¥‚à¤¦ à¤ªà¥à¤°à¤•à¥à¤°à¤¿à¤¯à¤¾à¤¤à¥à¤®à¤• à¤µà¤¿à¤²à¤‚à¤¬ à¤•à¥‡ à¤•à¤¾à¤°à¤£ à¤ªà¥à¤°à¤­à¤¾à¤µà¥€ à¤¸à¥à¤¨à¤µà¤¾à¤ˆ à¤¨à¤¹à¥€à¤‚ à¤¹à¥‹ à¤¸à¤•à¥€, à¤œà¤¿à¤¸à¤¸à¥‡ à¤¯à¤¾à¤šà¤¿à¤•à¤¾à¤•à¤°à¥à¤¤à¤¾ à¤•à¥‹ à¤—à¤‚à¤­à¥€à¤° à¤†à¤°à¥à¤¥à¤¿à¤• à¤•à¤ à¤¿à¤¨à¤¾à¤ˆ à¤•à¤¾ à¤¸à¤¾à¤®à¤¨à¤¾ à¤•à¤°à¤¨à¤¾ à¤ªà¤¡à¤¼ à¤°à¤¹à¤¾ à¤¹à¥ˆà¥¤`,
        englishText: englishParas[1]
      },
      {
        id: "p3",
        vernacularText: `à¤µà¤¾à¤¦ à¤•à¤¾ à¤•à¤¾à¤°à¤£ à¤¬à¥‡à¤‚à¤—à¤²à¥à¤°à¥ à¤¶à¤¹à¤°à¥€ à¤œà¤¿à¤²à¥‡ à¤•à¥€ à¤¸à¥€à¤®à¤¾ à¤•à¥‡ à¤­à¥€à¤¤à¤° à¤‰à¤¤à¥à¤ªà¤¨à¥à¤¨ à¤¹à¥à¤† à¤¹à¥ˆ à¤”à¤° ${STATUTE_MAPPINGS[category].modern} à¤•à¥‡ à¤…à¤‚à¤¤à¤°à¥à¤—à¤¤ à¤µà¥ˆà¤§à¤¾à¤¨à¤¿à¤• à¤°à¤¾à¤¹à¤¤ à¤¯à¥‹à¤—à¥à¤¯ à¤¹à¥ˆà¥¤`,
        englishText: englishParas[2]
      },
      {
        id: "p4",
        vernacularText: `à¤¸à¤‚à¤µà¤¿à¤§à¤¾à¤¨ à¤•à¥‡ à¤…à¤¨à¥à¤šà¥à¤›à¥‡à¤¦ 21 à¤•à¥‡ à¤¤à¤¹à¤¤ à¤¤à¥à¤µà¤°à¤¿à¤¤ à¤¨à¥à¤¯à¤¾à¤¯ à¤•à¥‡ à¤®à¥Œà¤²à¤¿à¤• à¤…à¤§à¤¿à¤•à¤¾à¤° à¤•à¥‡ à¤†à¤²à¥‹à¤• à¤®à¥‡à¤‚ à¤‡à¤¸ à¤®à¤¾à¤®à¤²à¥‡ à¤•à¥‹ à¤ªà¥à¤°à¤¾à¤¥à¤®à¤¿à¤•à¤¤à¤¾ à¤¸à¥‚à¤šà¥€ à¤®à¥‡à¤‚ à¤¶à¤¾à¤®à¤¿à¤² à¤•à¤°à¤¨à¥‡ à¤•à¥€ à¤ªà¥à¤°à¤¾à¤°à¥à¤¥à¤¨à¤¾ à¤•à¥€ à¤œà¤¾à¤¤à¥€ à¤¹à¥ˆà¥¤`,
        englishText: englishParas[3]
      }
    ];
  }

  if (lang === "Tamil") {
    return [
      {
        id: "p1",
        vernacularText: `à®®à®©à¯à®¤à®¾à®°à®°à¯ ${petitioner}, à®Žà®¤à®¿à®°à¯à®®à®©à¯à®¤à®¾à®°à®°à¯ ${respondent} à®®à¯€à®¤à¯ ${category} à®µà®´à®•à¯à®•à®¿à®²à¯ à®…à®µà®šà®° à®µà®¿à®šà®¾à®°à®£à¯ˆ à®•à¯‹à®°à®¿ à®‡à®®à¯à®®à®¾à®£à¯à®ªà¯à®®à®¿à®•à¯ à®¨à¯€à®¤à®¿à®®à®©à¯à®±à®¤à¯à®¤à®¿à®²à¯ à®®à®©à¯ à®¤à®¾à®•à¯à®•à®²à¯ à®šà¯†à®¯à¯à®¤à¯à®³à¯à®³à®¾à®°à¯ (à®¨à®¿à®²à¯à®µà¯ˆ à®¨à®¾à®Ÿà¯à®•à®³à¯: ${pendencyDays}).`,
        englishText: englishParas[0]
      },
      {
        id: "p2",
        vernacularText: `à®®à¯à®¨à¯à®¤à¯ˆà®¯ à®µà®¿à®šà®¾à®°à®£à¯ˆ à®¤à¯‡à®¤à®¿à®•à®³à®¿à®²à¯ à®†à®œà®°à®¾à®•à®¿à®¯ à®ªà¯‹à®¤à®¿à®²à¯à®®à¯ à®¨à®¿à®°à¯à®µà®¾à®• à®¤à®¾à®®à®¤à®®à¯ à®•à®¾à®°à®£à®®à®¾à®• à®µà®¿à®šà®¾à®°à®£à¯ˆ à®¨à®Ÿà¯ˆà®ªà¯†à®±à®µà®¿à®²à¯à®²à¯ˆ. à®‡à®¤à®©à®¾à®²à¯ à®®à®©à¯à®¤à®¾à®°à®°à¯à®•à¯à®•à¯ à®•à®Ÿà¯à®®à¯ à®ªà¯Šà®°à¯à®³à®¾à®¤à®¾à®° à®ªà®¾à®¤à®¿à®ªà¯à®ªà¯ à®à®±à¯à®ªà®Ÿà¯à®Ÿà¯à®³à¯à®³à®¤à¯.`,
        englishText: englishParas[1]
      },
      {
        id: "p3",
        vernacularText: `à®‡à®µà¯à®µà®´à®•à¯à®•à¯ à®ªà¯†à®™à¯à®•à®³à¯‚à®°à¯ à®¨à®•à®° à®®à®¾à®µà®Ÿà¯à®Ÿ à®Žà®²à¯à®²à¯ˆà®•à¯à®•à¯à®³à¯ à®‰à®°à¯à®µà®¾à®•à®¿à®¯à¯à®³à¯à®³à®¤à¯à®Ÿà®©à¯, ${STATUTE_MAPPINGS[category].modern} à®šà®Ÿà¯à®Ÿà®ªà¯à®ªà®¿à®°à®¿à®µà®¿à®©à¯ à®•à¯€à®´à¯ à®¨à®¿à®µà®¾à®°à®£à®®à¯ à®ªà¯†à®± à®¤à®•à¯à®¤à®¿à®¯à¯à®Ÿà¯ˆà®¯à®¤à¯.`,
        englishText: englishParas[2]
      },
      {
        id: "p4",
        vernacularText: `à®‡à®¨à¯à®¤à®¿à®¯ à®…à®°à®šà®¿à®¯à®²à®®à¯ˆà®ªà¯à®ªà¯à®šà¯ à®šà®Ÿà¯à®Ÿà®®à¯ à®ªà®¿à®°à®¿à®µà¯ 21-à®©à¯ à®•à¯€à®´à¯ à®µà®¿à®°à¯ˆà®µà®¾à®© à®¨à¯€à®¤à®¿ à®ªà¯†à®±à¯à®®à¯ à®‰à®°à®¿à®®à¯ˆà®¯à®¿à®©à¯ à®…à®Ÿà®¿à®ªà¯à®ªà®Ÿà¯ˆà®¯à®¿à®²à¯ à®‡à®µà¯à®µà®´à®•à¯à®•à¯ˆ à®®à¯à®©à¯à®©à¯à®°à®¿à®®à¯ˆà®ªà¯ à®ªà®Ÿà¯à®Ÿà®¿à®¯à®²à®¿à®²à¯ à®šà¯‡à®°à¯à®•à¯à®• à®•à¯‹à®°à®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯.`,
        englishText: englishParas[3]
      }
    ];
  }

  // English scanned text
  return [
    {
      id: "p1",
      vernacularText: `[SCANNED DOCKET FOLIO 01 â€” OCR CONFIDENCE 98.4%]\n${englishParas[0]}`,
      englishText: englishParas[0]
    },
    {
      id: "p2",
      vernacularText: `[SCANNED DOCKET FOLIO 02 â€” ORDER SHEET EXTRACT]\n${englishParas[1]}`,
      englishText: englishParas[1]
    },
    {
      id: "p3",
      vernacularText: `[SCANNED DOCKET FOLIO 03 â€” STATUTORY INVOCATION]\n${englishParas[2]}`,
      englishText: englishParas[2]
    },
    {
      id: "p4",
      vernacularText: `[SCANNED DOCKET FOLIO 04 â€” PRAYER CLAUSE]\n${englishParas[3]}`,
      englishText: englishParas[3]
    }
  ];
}

export function generateMockDocket(count = 100) {
  const cases = [];
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random stepping
    const pIdx = (i * 7 + 3) % PETITIONERS.length;
    const rIdx = (i * 11 + 5) % RESPONDENTS.length;
    const catIdx = i % CATEGORIES.length;
    const langIdx = (i * 3 + 1) % LANGUAGES.length;

    const category = CATEGORIES[catIdx];
    const originalLanguage = LANGUAGES[langIdx];
    const petitioner = PETITIONERS[pIdx];
    const respondent = RESPONDENTS[rIdx];
    const title = `${petitioner} vs. ${respondent}`;

    const cnrSeq = String(10000 + i * 37).slice(-5);
    const year = 2021 + (i % 6);
    const cnrNumber = `KA-BLR-${year}-${cnrSeq}`;

    // Pendency days between 45 and 2380
    const pendencyDays = 45 + ((i * 173) % 2335);
    const filingDateObj = new Date(2026, 11, 6);
    filingDateObj.setDate(filingDateObj.getDate() - pendencyDays);
    const filingDate = filingDateObj.toISOString().split('T')[0];

    // Adjournment risk: ~22% of cases have high risk >= 70%
    const isHighRisk = i % 5 === 4;
    const adjournmentRisk = isHighRisk
      ? 72 + (i % 25)
      : 10 + ((i * 13) % 52);

    const missingDocs = isHighRisk
      ? [
          MISSING_DOC_POOL[i % MISSING_DOC_POOL.length],
          MISSING_DOC_POOL[(i + 3) % MISSING_DOC_POOL.length]
        ]
      : [];

    // Cluster tag for ~35% of cases
    let clusterTag = null;
    if (category === "Land Acquisition" && i % 2 === 0) {
      clusterTag = i % 4 === 0 ? "NH-44 Land Compensation Batch" : "BMRCL Phase-3 Acquisition Batch";
    } else if (category === "NI Act Sec 138" && i % 2 === 1) {
      clusterTag = "Sec 138 Cheque Bounce Batch-A";
    } else if (category === "Civil / Property" && i % 6 === 1) {
      clusterTag = "KIADB Industrial Plot Allotment Batch";
    }

    // Calculate CUI Score components
    const statutoryUrgency =
      category === "Criminal / Bail"
        ? 36
        : category === "Family / Custody"
        ? 32
        : category === "Land Acquisition"
        ? 25
        : 20;
    const pendencyWeight = Math.min(30, Math.round((pendencyDays / 2400) * 30));
    const readinessScore = isHighRisk ? 5 : 22;
    const clusterBonus = clusterTag ? 10 : 0;

    // Add deterministic variance so scores distribute richly from 42 to 98
    const variance = (i * 5) % 9;
    const cuiScore = calculateCuiScore({
      statutoryUrgency,
      pendencyWeight,
      readinessScore,
      clusterBonus,
      variance,
      min: 38,
      max: 99
    });

    const durations = [10, 15, 25, 40];
    const estimatedMinutes = durations[i % durations.length];

    const status = isHighRisk
      ? "Compliance Hold"
      : i % 19 === 0
      ? "Heard"
      : "Scheduled";

    const paragraphs = getRegionalParagraphs(
      originalLanguage,
      petitioner,
      respondent,
      category,
      pendencyDays
    );

    const brief = {
      coreFacts: [
        {
          text: `${petitioner} filed a ${category} petition against ${respondent} seeking urgent judicial intervention.`,
          paraId: "p1"
        },
        {
          text: `Matter has remained pending for ${pendencyDays} days despite regular party appearances, causing acute litigant hardship.`,
          paraId: "p2"
        }
      ],
      chronology: [
        {
          text: `Filed on ${filingDate}; multiple procedural adjournments recorded on prior order sheets without substantive arguments.`,
          paraId: "p2"
        },
        {
          text: `Territorial jurisdiction verified under Bengaluru Urban District; statutory notice compliance recorded.`,
          paraId: "p3"
        }
      ],
      statutes: [
        {
          text: `Mapped Statute: ${STATUTE_MAPPINGS[category].modern} (Legacy: ${STATUTE_MAPPINGS[category].legacy}).`,
          paraId: "p3"
        }
      ],
      precedents: PRECEDENTS_POOL[category].map((prec) => ({
        text: prec,
        paraId: "p4"
      }))
    };

    cases.push({
      id: `CASE-${1000 + i}`,
      cnrNumber,
      title,
      category,
      originalLanguage,
      paragraphs,
      brief,
      filingDate,
      pendencyDays,
      adjournmentRisk,
      missingDocs,
      cuiScore,
      cuiBreakdown: {
        statutoryUrgency,
        pendencyWeight,
        readinessScore,
        clusterBonus
      },
      clusterTag,
      estimatedMinutes,
      status,
      noticeSent: false,
      manualBump: 0
    });
  }
  return cases;
}

// ============================================================================
// 2. PRESET INTAKE SAMPLES FOR REGISTRY SIMULATOR
// ============================================================================

export const INTAKE_PRESETS = {
  kannada: {
    label: "Load Sample Kannada FIR",
    language: "Kannada",
    category: "Criminal / Bail",
    title: "Naveen Kumar K. vs. State of Karnataka (Yelahanka PS)",
    rawText: `à²ªà³à²°à²¥à²® à²µà²°à³à²¤à²®à²¾à²¨ à²µà²°à²¦à²¿ (FIR) à²¸à²‚à²–à³à²¯à³† 0148/2026 - à²¯à²²à²¹à²‚à²• à²ªà³Šà²²à³€à²¸à³ à² à²¾à²£à³†.\nà²…à²°à³à²œà²¿à²¦à²¾à²°à²°à²¾à²¦ à²¨à²µà³€à²¨à³ à²•à³à²®à²¾à²°à³ à²•à³†. (à²µà²¯à²¸à³à²¸à³ 64, à²¹à²¿à²°à²¿à²¯ à²¨à²¾à²—à²°à²¿à²•) à²…à²µà²°à³ à²•à²³à³†à²¦ 112 à²¦à²¿à²¨à²—à²³à²¿à²‚à²¦ à²¨à³à²¯à²¾à²¯à²¾à²‚à²— à²¬à²‚à²§à²¨à²¦à²²à³à²²à²¿à²¦à³à²¦à³, à²­à²¾à²°à²¤à³€à²¯ à²¨à²¾à²—à²°à²¿à²• à²¸à³à²°à²•à³à²·à²¾ à²¸à²‚à²¹à²¿à²¤à³† (BNSS) à²•à²²à²‚ 483 à²° à²…à²¡à²¿à²¯à²²à³à²²à²¿ à²œà²¾à²®à³€à²¨à³ à²•à³‹à²°à²¿ à²…à²°à³à²œà²¿ à²¸à²²à³à²²à²¿à²¸à²¿à²°à³à²¤à³à²¤à²¾à²°à³†.\nà²¤à²¨à²¿à²–à²¾à²§à²¿à²•à²¾à²°à²¿à²—à²³à³ à²ˆà²—à²¾à²—à²²à³‡ à²¦à³‹à²·à²¾à²°à³‹à²ª à²ªà²Ÿà³à²Ÿà²¿à²¯à²¨à³à²¨à³ (Charge Sheet) à²¸à²²à³à²²à²¿à²¸à²¿à²¦à³à²¦à³, à²…à²°à³à²œà²¿à²¦à²¾à²°à²°à²¿à²—à³† à²¤à³€à²µà³à²° à²¹à³ƒà²¦à²¯ à²¸à²‚à²¬à²‚à²§à²¿ à²šà²¿à²•à²¿à²¤à³à²¸à³†à²¯ à²…à²—à²¤à³à²¯à²µà²¿à²°à³à²¤à³à²¤à²¦à³†.`
  },
  hindi: {
    label: "Load Sample Hindi Petition",
    language: "Hindi",
    category: "Land Acquisition",
    title: "Harishankar Sharma vs. National Highways Authority of India",
    rawText: `à¤­à¥‚à¤®à¤¿ à¤…à¤§à¤¿à¤—à¥à¤°à¤¹à¤£ à¤®à¥à¤†à¤µà¤œà¤¾ à¤¯à¤¾à¤šà¤¿à¤•à¤¾ à¤¸à¤‚à¤–à¥à¤¯à¤¾ 412/2026.\nà¤¯à¤¾à¤šà¤¿à¤•à¤¾à¤•à¤°à¥à¤¤à¤¾ à¤¹à¤°à¤¿à¤¶à¤‚à¤•à¤° à¤¶à¤°à¥à¤®à¤¾ à¤•à¥€ à¤•à¥ƒà¤·à¤¿ à¤­à¥‚à¤®à¤¿ à¤•à¤¾ à¤…à¤§à¤¿à¤—à¥à¤°à¤¹à¤£ à¤°à¤¾à¤·à¥à¤Ÿà¥à¤°à¥€à¤¯ à¤°à¤¾à¤œà¤®à¤¾à¤°à¥à¤—-44 à¤•à¥‡ à¤µà¤¿à¤¸à¥à¤¤à¤¾à¤° à¤¹à¥‡à¤¤à¥ à¤•à¤¿à¤¯à¤¾ à¤—à¤¯à¤¾ à¤¥à¤¾, à¤ªà¤°à¤¨à¥à¤¤à¥ 890 à¤¦à¤¿à¤¨à¥‹à¤‚ à¤•à¥‡ à¤ªà¤¶à¥à¤šà¤¾à¤¤ à¤­à¥€ à¤µà¥ˆà¤§à¤¾à¤¨à¤¿à¤• à¤®à¥à¤†à¤µà¤œà¤¾ à¤°à¤¾à¤¶à¤¿ à¤•à¤¾ à¤­à¥à¤—à¤¤à¤¾à¤¨ à¤¨à¤¹à¥€à¤‚ à¤•à¤¿à¤¯à¤¾ à¤—à¤¯à¤¾ à¤¹à¥ˆà¥¤\nRFCTLARR à¤…à¤§à¤¿à¤¨à¤¿à¤¯à¤® 2013 à¤•à¥€ à¤§à¤¾à¤°à¤¾ 64 à¤•à¥‡ à¤…à¤‚à¤¤à¤°à¥à¤—à¤¤ à¤¤à¤¤à¥à¤•à¤¾à¤² à¤¬à¥à¤¯à¤¾à¤œ à¤¸à¤¹à¤¿à¤¤ à¤®à¥à¤†à¤µà¤œà¤¾ à¤µà¤¿à¤¤à¤°à¤£ à¤¹à¥‡à¤¤à¥ à¤ªà¥à¤°à¤¾à¤°à¥à¤¥à¤¨à¤¾ à¤•à¥€ à¤œà¤¾à¤¤à¥€ à¤¹à¥ˆà¥¤`
  },
  tamil: {
    label: "Load Sample Tamil Plaint",
    language: "Tamil",
    category: "Family / Custody",
    title: "Divya Bharathi vs. Karthik Sundaram",
    rawText: `à®•à¯à®Ÿà¯à®®à¯à®ª à®¨à®² à®¨à¯€à®¤à®¿à®®à®©à¯à®±à®®à¯, à®ªà¯†à®™à¯à®•à®³à¯‚à®°à¯ - à®…à®µà®šà®° à®•à¯à®´à®¨à¯à®¤à¯ˆ à®ªà®¾à®¤à¯à®•à®¾à®ªà¯à®ªà¯ à®®à®©à¯.\nà®®à®©à¯à®¤à®¾à®°à®°à¯ à®¤à®¿à®µà¯à®¯à®¾ à®ªà®¾à®°à®¤à®¿ à®¤à®©à®¤à¯ 5 à®µà®¯à®¤à¯ à®•à¯à®´à®¨à¯à®¤à¯ˆà®¯à®¿à®©à¯ à®‡à®Ÿà¯ˆà®•à¯à®•à®¾à®² à®ªà®¾à®¤à¯à®•à®¾à®ªà¯à®ªà¯ˆà®•à¯ à®•à¯‹à®°à®¿ à®ªà®¾à®¤à¯à®•à®¾à®µà®²à®°à¯ à®®à®±à¯à®±à¯à®®à¯ à®µà®¾à®°à¯à®Ÿà¯à®•à®³à¯ à®šà®Ÿà¯à®Ÿà®®à¯ à®ªà®¿à®°à®¿à®µà¯ 25-à®©à¯ à®•à¯€à®´à¯ à®‡à®®à¯à®®à®©à¯à®µà¯ˆà®¤à¯ à®¤à®¾à®•à¯à®•à®²à¯ à®šà¯†à®¯à¯à®¤à¯à®³à¯à®³à®¾à®°à¯.\nà®•à¯à®´à®¨à¯à®¤à¯ˆà®¯à®¿à®©à¯ à®•à®²à¯à®µà®¿ à®®à®±à¯à®±à¯à®®à¯ à®®à®°à¯à®¤à¯à®¤à¯à®µ à®¨à®²à®©à¯ à®•à®°à¯à®¤à®¿ à®‡à®µà¯à®µà®´à®•à¯à®•à¯ˆ à®®à¯à®©à¯à®©à¯à®°à®¿à®®à¯ˆ à®…à®Ÿà®¿à®ªà¯à®ªà®Ÿà¯ˆà®¯à®¿à®²à¯ à®µà®¿à®šà®¾à®°à®¿à®•à¯à®• à®µà¯‡à®£à¯à®Ÿà¯à®•à®¿à®±à¯‹à®®à¯.`
  }
};

// ============================================================================
// 3. MAIN APPLICATION COMPONENT
// ============================================================================
