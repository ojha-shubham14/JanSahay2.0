export interface SchemeDocumentGroup {
  title: string
  items: string[]
}

export type SchemeDocument = string | SchemeDocumentGroup

export interface SchemeApplySteps {
  title: string
  steps: string[]
  /** Include this group in the printable summary. */
  inPdf?: boolean
}

export interface SchemeFaq {
  q: string
  a: string[]
}

export interface SchemeSource {
  label: string
  url: string
}

export interface SchemeDetail {
  name: string
  intro: string
  benefits: string[]
  eligibility: string[]
  exclusions?: string[]
  colleges?: string
  documents: SchemeDocument[]
  applySteps: SchemeApplySteps[]
  faqs: SchemeFaq[]
  sources: SchemeSource[]
  lastChecked: string
}

export const SCHEME_DETAILS: Record<string, SchemeDetail> = {
  'pm-vidyalaxmi': {
    name: 'PM-Vidyalaxmi',
    intro:
      'An education loan from a bank, with support from the Government of India, so that good students can study even if money is a problem. No collateral, no guarantor, apply online. Run by the Department of Higher Education, with Canara Bank as the main bank.',
    benefits: [
      'Loan: covers course fee, hostel, mess, laptop and living costs. There is no fixed upper limit.',
      "Credit guarantee: the government covers 75% of the bank's risk on loans up to ₹7.5 lakh. You still have to repay the loan.",
      'Interest help: 3% of the interest on up to ₹10 lakh, if family income is up to ₹8 lakh a year. It applies during the course plus 1 year. Only 1 lakh students a year can get it.',
      'Full interest help: for technical or professional courses with family income up to ₹4.5 lakh, under a related scheme called PM-USP CSIS, which has its own course and college rules.',
      "Interest rate: at most the bank's external benchmark rate (EBLR) + 0.5%.",
      'Extra discount: the bank may give up to 1% off if you pay interest during the study period and the 1 year after.',
      'Repayment: up to 15 years, after the course plus 1 year.',
    ],
    eligibility: [
      'You are an Indian citizen.',
      'You got admission on merit to a listed college. Management, NRI and similar quotas do not count.',
      'For interest help, you must not be getting another government scholarship, fee reimbursement or interest help.',
      'You must not leave the course midway or be expelled.',
      'From the 2nd year, your marks must stay satisfactory to keep getting interest help.',
      'Interest help and credit guarantee are given only once.',
    ],
    colleges:
      '1,425 colleges as of 29 July 2026. The list changes with the NIRF rankings: top 100 in NIRF overall, category or subject rankings; state government colleges ranked in the top 200; all other Central government institutions. Foreign institutions, their campuses in India, and foreign campuses of Indian institutions are not covered.',
    documents: [
      'Aadhaar card',
      'PAN card',
      'Address proof',
      'Previous marksheets (self-attested)',
      'Entrance exam result',
      'Offer letter with fee structure',
      'Income certificate from the authorised state authority',
    ],
    applySteps: [
      {
        title: 'Register',
        inPdf: true,
        steps: [
          '1. Open pmvidyalaxmi.co.in.',
          '2. Click Login, then Student Login, then Create an Account.',
          '3. Enter your name, mobile number and email, and complete the Aadhaar registration.',
          '4. Verify the OTPs and create a password.',
          '5. Enter the captcha, accept the terms and submit.',
        ],
      },
      {
        title: 'Apply for the loan',
        inPdf: true,
        steps: [
          '1. Log in with your email, password and OTP.',
          '2. Click Apply for Education Loan.',
          '3. Fill in the form and upload the documents.',
          '4. Choose your bank and branch.',
          '5. Check everything, then click Final Submit.',
        ],
      },
      {
        title: 'Track your application',
        steps: [
          '1. Open Track Loan Application.',
          '2. Choose your application number to see the status. You can also download the application PDF.',
        ],
      },
      {
        title: 'Claim interest help (after the loan is paid out)',
        steps: [
          '1. Open Apply for Interest Subvention, then Claim Interest Subvention.',
          '2. Upload your income certificate or Annexure 6 from your institute.',
          '3. Submit and wait for the confirmation message.',
        ],
      },
      {
        title: 'Complaints and help',
        steps: [
          '1. Open Initiate Grievance, then Register New Complaint.',
          '2. Enter your loan application number, complaint type and bank.',
          '3. Describe the problem and attach proof (PDF, JPEG or PNG, up to 200 KB).',
          '4. Note your Grievance ID and check View Reply. Raise it again if it is not solved.',
          'Email: support@pmvidyalaxmi.co.in, hoel@canarabank.com, hogps@canarabank.com. Phone: 080-22533876.',
        ],
      },
    ],
    faqs: [
      { q: 'Can management quota students apply?', a: ['No.'] },
      {
        q: 'Which courses are covered?',
        a: ['All degree and diploma courses at listed colleges.'],
      },
      {
        q: 'What qualification do I need?',
        a: ['You need merit-based admission to a listed college.'],
      },
      {
        q: 'What is the income limit for 3% interest help?',
        a: ['Family income up to ₹8 lakh a year.'],
      },
      {
        q: 'Can I apply if I already get a government scholarship?',
        a: [
          'You cannot get the interest help along with another government scholarship, fee reimbursement or interest scheme.',
        ],
      },
      {
        q: 'Is there an age limit?',
        a: ['The scheme summary used here does not mention one.'],
      },
      {
        q: 'Are foreign institutions covered?',
        a: ['No. Their Indian campuses are also not covered.'],
      },
      {
        q: 'Can I choose my bank?',
        a: ['Yes, from the list in the application form.'],
      },
      {
        q: 'What are the password rules?',
        a: [
          'At least 8 characters; uppercase and lowercase letters; numbers and special characters.',
        ],
      },
      {
        q: 'Can I download my application?',
        a: ['Yes, from Track Loan Application.'],
      },
      {
        q: 'How do I receive the interest help?',
        a: [
          'It is credited to the PM-Vidyalaxmi Digital Rupee App (a government digital money wallet). You redeem it there, and it goes to your loan account.',
        ],
      },
      {
        q: 'How much of the loan is guaranteed?',
        a: ['75%, for loans up to ₹7.5 lakh, whatever your family income.'],
      },
      {
        q: 'What is the highest interest rate?',
        a: ["The bank's EBLR + 0.5%."],
      },
      {
        q: 'Is there any extra discount?',
        a: [
          'The bank may give up to 1% off if interest is paid during the study period and the 1 year after.',
        ],
      },
      {
        q: 'How long do I get to repay?',
        a: [
          'Up to 15 years, not counting the course period and the 1 year after.',
        ],
      },
    ],
    sources: [
      {
        label: 'PM-Vidyalaxmi portal',
        url: 'https://pmvidyalaxmi.co.in',
      },
      {
        label: 'PIB note, 29 July 2026',
        url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jul/doc2026729936401.pdf',
      },
      {
        label: 'Scheme guidelines',
        url: 'https://education.gov.in/sites/upload_files/mhrd/files/document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf',
      },
    ],
    lastChecked: '2026-12-17',
  },
  'pm-mudra-yojana': {
    name: 'Pradhan Mantri MUDRA Yojana',
    intro:
      'A flagship scheme of the Government of India that facilitates micro credit loans up to ₹20 lakhs for income-generating micro enterprises in the manufacturing, trading or service sectors, including activities allied to agriculture such as poultry, dairy and beekeeping. Loans are extended by Member Lending Institutions.',
    benefits: [
      'Shishu: Loans up to ₹50,000.',
      'Kishore: Loans above ₹50,000 and up to ₹5 lakhs.',
      'Tarun: Loans above ₹5 lakhs and up to ₹10 lakhs.',
      'Tarun Plus: Loans up to ₹20 lakhs for entrepreneurs who have successfully repaid previous loans under the Tarun category.',
      'Interest rates are declared by Member Lending Institutions.',
      'Upfront fee/processing charges for Shishu loans are waived by most Banks.',
    ],
    eligibility: [
      'Individuals.',
      'Proprietary concern.',
      'Partnership Firm.',
      'Private Ltd. Company.',
      'Public Company.',
      'Any other legal forms.',
      'The applicant should not be a defaulter to any bank or financial institution.',
      'The applicant should have a satisfactory credit track record.',
      'Individual borrowers may be required to possess the necessary skills/experience/knowledge.',
    ],
    documents: [
      {
        title: 'Proof of Identity',
        items: [
          'Voter’s ID Card.',
          'Driving Licence.',
          'PAN Card.',
          'Aadhaar Card.',
          'Passport.',
        ],
      },
      {
        title: 'Proof of Residence',
        items: [
          'Telephone bill.',
          'Electricity bill.',
          'Property tax receipt.',
          'Voter’s ID Card.',
          'Aadhaar Card.',
          'Passport.',
          'Bank passbook or latest account statement.',
          'Domicile Certificate.',
        ],
      },
      'Applicant’s recent coloured Photograph.',
      'Applicant Signature.',
      'Quotation of Machinery/other items to be purchased.',
      'Name of supplier and details of machinery.',
      'Proof of Identity/Address of the Business Enterprise.',
      'Statement of accounts for the last six months, from the existing banker, if any.',
      'Last two years balance sheets.',
      'Income tax/sales tax return.',
      'Projected balance sheets.',
      'Sales achieved during the current financial year.',
      'Project report containing details of technical & economic viability.',
      'Memorandum and Articles of Association/Partnership Deed.',
      'Asset & Liability statement, if required.',
    ],
    applySteps: [
      {
        title: 'How to apply',
        inPdf: true,
        steps: [
          '1. Visit the PM MUDRA official website.',
          '2. Select the Udyamimitra portal.',
          '3. Click on Mudra loan "Apply Now".',
          '4. Select one of the following: New entrepreneur, Existing Entrepreneur, or Self-employed professional.',
          '5. Fill in the name of the applicant, email and Mobile number.',
          '6. Generate OTP.',
        ],
      },
      {
        title: 'After Successful Registration',
        inPdf: true,
        steps: [
          '1. Fill in Personal Details and Professional Details.',
          '2. Select hand-holding agencies if any help is required.',
          '3. Select "Loan Application Center".',
          '4. Select the category of loan required: Mudra Shishu, Mudra Kishore or Mudra Tarun.',
          '5. Fill in Business Information.',
          '6. Select industry type: Manufacturing, Service, Trading or Activities allied to agriculture.',
          '7. Fill in owner details, existing Banking/Credit facilities, proposed credit facilities, future estimates and preferred lender.',
          '8. Attach all required Documents.',
          '9. Submit the application.',
          '10. Keep the Application Number for future reference.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is Khadi Activity Eligible Under PMMY Loans?',
        a: [
          'Yes. MUDRA loans are applicable for any activity which results in income generation. Khadi is one of the eligible activities under the Textile sector, so MUDRA loans taken for income generation can cover it.',
        ],
      },
      {
        q: 'Are MUDRA Loans Available For Purchase Of CNG Tempo/Taxi?',
        a: [
          'MUDRA loans are available for the purchase of a CNG Tempo/Taxi if the applicant intends to use the vehicle for commercial purposes.',
        ],
      },
      {
        q: 'I Have A Savings Bank Account With the Bank, Would Loan Under MUDRA Be Available Based On The SB Account?',
        a: [
          'Yes. The applicant can approach the branch and apply for the loan in the format provided by that lending institution. The terms and conditions are governed by the lending institution’s policies, based on the broad guidelines of RBI. The loan amount is decided by the requirement of the proposed income-generating activity, and repayment terms are decided by the anticipated cash flow from the activity.',
        ],
      },
      {
        q: 'Under PMMY-Shishu Loans, What Is The Turn Around Time For Processing The Loan Proposal?',
        a: [
          'As per the Banking Codes and Standards Board of India (BCSBI), set up by RBI, loan applications for a credit limit up to ₹5 lakh should be disposed of within 2 weeks.',
        ],
      },
      {
        q: 'Is It Required To Submit Income Tax Returns For The Preceding 2 Years For Availing Loan Of Rs. 20 Lakh Under PMMY?',
        a: [
          'Generally, income tax returns are not insisted on for small-value loans. However, the required documents are advised by the concerned lending institution based on its internal guidelines and policies.',
        ],
      },
    ],
    sources: [
      {
        label: 'Scheme Brochure',
        url: 'https://www.mudra.org.in/Default/DownloadFile/MudraLoan-SalientFeatures-English.pdf',
      },
      {
        label: 'Scheme FAQs',
        url: 'https://www.mudra.org.in/FAQ',
      },
    ],
    lastChecked: '2026-12-24',
  },
  'pm-svanidhi': {
    name: 'PM SVANidhi',
    intro:
      'A central-sector micro-credit scheme launched on 1st June 2020 by the Ministry of Housing and Urban Affairs (MoHUA). It provides handholding support to street vendors and facilitates working capital collateral-free loans, aiming to formalize street vendors and open up new opportunities.',
    benefits: [
      'First loan of ₹10,000.',
      'Subsequent loans of ₹20,000 and ₹50,000.',
      '7% interest subsidy.',
      'Cashback of up to ₹100 per month for digital transactions.',
      'No collateral is required.',
      'No processing fee to apply.',
      'Loan repayment period of one year.',
      'Loan amount can be used for any purpose related to the street vending business.',
      'Financial stability and opportunities for growth.',
    ],
    eligibility: [
      'Street vendors in possession of a Certificate of Vending/Identity Card issued by Urban Local Bodies (ULBs).',
      'Vendors identified in the survey but not issued a Certificate of Vending/Identity Card.',
      'Street vendors left out of the ULB-led identification survey.',
      'Vendors who have started vending after completion of the survey and have been issued a Letter of Recommendation (LoR).',
      'Vendors of surrounding development/peri-urban/rural areas vending in the geographical limits of the ULBs, who have been issued a Letter of Recommendation (LoR).',
    ],
    documents: [
      {
        title: 'For 1st Loan',
        items: [
          'Certificate of Vending.',
          'Identity Card.',
          'Letter of Recommendation.',
          'Aadhaar Card.',
          'Voter Identity Card.',
          'Driving License.',
          'MNREGA Card.',
          'PAN Card.',
        ],
      },
      {
        title: 'For Letter of Recommendation',
        items: [
          'Copy of Account Statement/Passbook.',
          'Copy of Membership Card/any other proof of membership.',
          'Any other document to substantiate the claim as a vendor.',
          'Request letter to ULB.',
        ],
      },
      {
        title: 'For Second Loan',
        items: ['Loan Closure Document.'],
      },
    ],
    applySteps: [
      {
        title: 'How to apply',
        inPdf: true,
        steps: [
          '1. Visit https://pmsvanidhi.mohua.gov.in/',
          '2. Click on the "Log In" button.',
          '3. Enter Mobile number and captcha.',
          '4. Click request OTP.',
          '5. Select valid "vendor category".',
          '6. Enter "Survey Reference Number" (SRN).',
          '7. Fill the application form online.',
          '8. Upload the relevant documents.',
          '9. Submit.',
        ],
      },
      {
        title: 'Offline',
        inPdf: true,
        steps: ['1. Visit the Urban Local Body (ULB).'],
      },
      {
        title: 'For any query',
        steps: [
          'Toll free number: 1800111979.',
          'Monday to Saturday, 9.30 AM to 6.00 PM except national holidays.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What Is PM Street Vendor’s AtmaNirbhar Nidhi Scheme?',
        a: [
          'PM SVANidhi is a central-sector micro-credit scheme launched on 1st June 2020 by the Ministry of Housing and Urban Affairs (MoHUA). It provides handholding support to street vendors and facilitates working capital collateral-free loans to formalize street vendors and open up new opportunities.',
        ],
      },
      {
        q: 'Who Is Eligible To Apply For The PM Street Vendor’s AtmaNirbhar Nidhi Scheme?',
        a: [
          'Street vendors with a Certificate of Vending/Identity Card issued by Urban Local Bodies (ULBs).',
          'Vendors identified in the survey but not issued a Certificate of Vending/Identity Card.',
          'Street vendors left out of the ULB-led identification survey.',
          'Vendors who started vending after the survey and have a Letter of Recommendation (LoR).',
          'Vendors of surrounding development/peri-urban/rural areas vending within ULB limits who have been issued a Letter of Recommendation (LoR).',
        ],
      },
      {
        q: 'What Is the Age Limit To Apply For the PM Street Vendor’s AtmaNirbhar Nidhi Scheme?',
        a: ['The scheme summary used here does not mention an age limit.'],
      },
      {
        q: 'What Is the Maximum Loan Amount That Can Be Availed Under the Scheme?',
        a: [
          'The first loan is ₹10,000. Subsequent loans of ₹20,000 and ₹50,000 are available.',
        ],
      },
      {
        q: 'What Is the Interest Rate On the Loan Provided Under the Scheme?',
        a: ['The scheme provides a 7% interest subsidy.'],
      },
      {
        q: 'How Can One Apply For the PM Street Vendor’s AtmaNirbhar Nidhi Scheme?',
        a: [
          'Apply online at https://pmsvanidhi.mohua.gov.in/ by clicking Log In, entering your mobile number and captcha, requesting an OTP, selecting the vendor category and entering your Survey Reference Number (SRN). You can also visit the Urban Local Body (ULB) offline.',
        ],
      },
      {
        q: 'Is There Any Processing Fee To Apply For the Scheme?',
        a: ['No. There is no processing fee to apply.'],
      },
      {
        q: 'What Documents Are Required?',
        a: [
          'For the 1st loan: Certificate of Vending, Identity Card or Letter of Recommendation, and identity documents such as Aadhaar Card, Voter Identity Card, Driving License, MNREGA Card or PAN Card.',
          'For a Letter of Recommendation: copy of account statement/passbook, membership card or other proof of membership, any other document supporting the vendor claim, and a request letter to the ULB.',
          'For a second loan: Loan Closure Document.',
        ],
      },
      {
        q: 'Is Collateral Required?',
        a: ['No. No collateral is required.'],
      },
      {
        q: 'What Is the Repayment Period?',
        a: ['The loan repayment period is one year.'],
      },
    ],
    sources: [
      {
        label: 'Guidelines',
        url: 'https://pmsvanidhi.mohua.gov.in/Default/ViewFile/?id=Scheme+Guidelines.pdf&path=MiscFiles',
      },
      {
        label: 'FAQs',
        url: 'https://mohua.gov.in/pm_svandhi/FAQ.pdf',
      },
      {
        label: 'Offline Application Form',
        url: 'https://www.pmsvanidhi.mohua.gov.in/Default/ViewFile/?id=PM+SVANidhi+LAF.pdf&path=MiscFiles',
      },
      {
        label: 'Check Application Status',
        url: 'https://pmsvanidhi.mohua.gov.in/Schemes/SearchVendor',
      },
      {
        label: 'User Manuals For Applicant',
        url: 'https://pmsvanidhi.mohua.gov.in/Schemes/UserManual',
      },
      {
        label: 'Pre-Application Steps',
        url: 'https://pmsvanidhi.mohua.gov.in/Default/ViewFile/?id=FAQEng.pdf&path=MiscFiles',
      },
      {
        label: 'Helpdesk',
        url: 'https://pmsvanidhi.mohua.gov.in/Home/Contact',
      },
      {
        label: 'Application Submission/Log In',
        url: 'https://pmsvanidhi.mohua.gov.in/Login',
      },
    ],
    lastChecked: '2026-12-24',
  },
  'pm-kisan': {
    name: 'PM-KISAN',
    intro:
      'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) aims to supplement the financial needs of all landholding farmers’ families. An amount of ₹6,000 per year is released by the Central Government and transferred directly into the bank accounts of eligible farmers through Direct Benefit Transfer (DBT).',
    benefits: [
      'Financial benefit of ₹6,000 per annum per family.',
      'Three equal installments of ₹2,000 each.',
      'Installments are paid every four months.',
    ],
    eligibility: [
      'All landholding farmers’ families which have cultivable land holding in their names.',
    ],
    exclusions: [
      'Institutional Land holders.',
      'Former and present holders of constitutional posts.',
      'Former and present Ministers/State Ministers.',
      'Former and present Members of Lok Sabha/Rajya Sabha/State Legislative Assemblies/State Legislative Councils.',
      'Former and present Mayors of Municipal Corporations.',
      'Former and present Chairpersons of District Panchayats.',
      'Serving or retired officers and employees of Central/State Government.',
      'Regular employees of Local Bodies.',
      'Superannuated/retired pensioners whose monthly pension is ₹10,000 or more.',
      'Persons who paid Income Tax in the last assessment year.',
      'Professionals like Doctors, Engineers, Lawyers, Chartered Accountants and Architects.',
    ],
    documents: [
      'Aadhaar Card.',
      'Landholding papers.',
      'Savings bank account.',
    ],
    applySteps: [
      {
        title: 'How to apply',
        inPdf: true,
        steps: [
          '1. Visit the nearest Common Service Centre (CSC).',
          '2. Provide Aadhaar Card, landholding paper and savings bank account.',
          '3. The VLE will fill in the farmer registration details.',
          '4. Provide State, district, subdistrict block and village.',
          '5. Provide Aadhaar number, Name of the beneficiary, category, Bank detail, Land Registration ID and Date of birth.',
          '6. Fill in land details: Survey/Khata No., Khasra No. and Area of land.',
          '7. Upload supporting documents: Land, Aadhaar and Bank passbook.',
          '8. Accept self-declaration.',
          '9. Save the application form.',
          '10. Make payment through CSC ID.',
          '11. Check Beneficiary status through the Aadhaar number.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Whether the benefits of the scheme are admissible to only Small & Marginal Farmers’ (SMF) families?',
        a: [
          'No. The scheme is for all farmer families irrespective of the size of their landholdings.',
        ],
      },
      {
        q: 'Will any individual or farmer family owning more than 2 hectare of cultivable land get any benefit under the scheme?',
        a: [
          'Yes. The scheme covers all farmer families, irrespective of the size of their landholdings.',
        ],
      },
      {
        q: 'What are the benefits of the scheme?',
        a: [
          'Under PM-KISAN, all landholding farmers’ families are provided a financial benefit of ₹6,000 per annum per family, payable in three equal installments of ₹2,000 each every four months.',
        ],
      },
      {
        q: 'How many times the benefit will be given in a year?',
        a: [
          'The benefit is paid in three equal installments of ₹2,000 each, every four months.',
        ],
      },
      {
        q: 'Who are eligible to get benefits under the Scheme?',
        a: [
          'All landholding farmers’ families which have cultivable land holding in their names are eligible to get benefit under the scheme.',
        ],
      },
      {
        q: 'I am a Professional, am I eligible for PM Kisan?',
        a: ['No. You are not eligible for the scheme.'],
      },
      {
        q: 'Is an income tax payee farmer or his/her spouse eligible to get benefit under the scheme?',
        a: [
          'No. If any member of the family is an income tax payee in the last assessment year, the family is not eligible.',
        ],
      },
    ],
    sources: [
      {
        label: 'Scheme Guidelines',
        url: 'https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf',
      },
      {
        label: 'Processes Of E-KYC',
        url: 'https://pmkisan.gov.in/Documents/Note-on-Modes-and-processes-of-ekyc-13th-Nov-English.pdf',
      },
      {
        label: 'New Farmer Registration Form',
        url: 'https://pmkisan.gov.in/RegistrationFormupdated.aspx',
      },
      {
        label: 'Know Your Registration',
        url: 'https://www.pmkisan.gov.in/KnowYour_Registration.aspx',
      },
    ],
    lastChecked: '2026-12-24',
  },
  pmfby: {
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    intro:
      'A crop insurance scheme launched on 18th February 2016 by the Department of Agriculture, Cooperation and Farmers’ Welfare, Ministry of Agriculture. It provides financial protection to farmers against crop loss due to natural disasters, pests and diseases, and provides affordable crop insurance implemented through a network of insurance companies and banks.',
    benefits: [
      'Affordable Premiums: 2% for Kharif food and oilseed crops.',
      'Affordable Premiums: 1.5% for Rabi food and oilseed crops.',
      'Affordable Premiums: 5% for yearly commercial or horticultural crops.',
      'Affordable Premiums: Remaining premium subsidized by the government.',
      'Comprehensive Coverage: Droughts.',
      'Comprehensive Coverage: Floods.',
      'Comprehensive Coverage: Pests.',
      'Comprehensive Coverage: Diseases.',
      'Comprehensive Coverage: Hailstorms.',
      'Comprehensive Coverage: Landslides.',
      'Timely Compensation: Claims processed within two months of the harvest.',
      'Technology-Driven Implementation: Satellite imaging.',
      'Technology-Driven Implementation: Drones.',
      'Technology-Driven Implementation: Mobile apps.',
      'Risk covered: Yield Losses (Standing Crops).',
      'Risk covered: Natural Fire and Lightning.',
      'Risk covered: Storm, Hailstorm and Tornado.',
      'Risk covered: Flood, Inundation and Landslide.',
      'Risk covered: Pests and Diseases.',
      'Risk covered: Drought.',
      'Risk covered: Prevented Sowing.',
      'Risk covered: Post-harvest Losses up to 14 days.',
      'Risk covered: Localised Calamities.',
    ],
    eligibility: [
      'All farmers.',
      'Tenant farmers.',
      'Sharecroppers growing notified crops in notified areas.',
      'Farmers must have an insurable interest in the insured crops.',
      'Farmers must possess a valid and authenticated land ownership certificate or a valid land tenure agreement.',
      'The farmer must be a cultivator or sharecropper on the insured land.',
      'The farmer must apply within the prescribed time frame.',
    ],
    exclusions: [
      'Non-Notified Areas.',
      'Losses Outside the Crop Cycle.',
      'Negligence and Non-Compliance.',
      'Losses Beyond Specified Limits.',
      'Non-Premium Payment.',
    ],
    documents: [
      'Passport-sized Photograph.',
      'Passbook.',
      {
        title: 'Identity Proof',
        items: [
          'Aadhaar Card.',
          'PAN Card.',
          'Voter ID.',
          'Bank Passbook with Photo.',
          'Kisan Photo Book/NREGA Job Card.',
        ],
      },
      {
        title: 'Address Proof',
        items: [
          'Aadhaar Card.',
          'PAN Card.',
          'Voter ID.',
          'Electricity Bill.',
          'Bank Passbook with Photo.',
        ],
      },
      'Evidence of Land records.',
      'Land Possession Certificate (LPC).',
      'Other applicable agreements or contracts.',
      'Declaration about the crop sown/intended to be sown.',
    ],
    applySteps: [
      {
        title: 'Online - via CSCs',
        inPdf: true,
        steps: [
          '1. Visit the Official Website of Pradhan Mantri Fasal Bima Yojana.',
          '2. Click "Farmer Corner".',
          '3. Click "Guest Farmer".',
          '4. Fill in the Online Registration Form.',
          '5. Enter Farmer Details.',
          '6. Enter Residential Details.',
          '7. Enter Farmer ID.',
          '8. Enter Account Details.',
          '9. Fill in the Captcha Code.',
          '10. Click "Create User".',
        ],
      },
      {
        title: 'After Registration',
        inPdf: true,
        steps: [
          '1. Click "Farmer Corner (Apply for Crop Insurance Yourself)".',
          '2. Click "Login for Farmer".',
          '3. Enter Mobile Number.',
          '4. Fill the Captcha Code.',
          '5. Click "Request for OTP".',
          '6. Enter OTP.',
          '7. Open the Farmer Application Form.',
          '8. Fill in all mandatory fields.',
          '9. Upload mandatory documents.',
          '10. Click "Preview".',
          '11. Review the information and documents.',
          '12. Click "Submit".',
          '13. Select "Pay Later" or "Make Payment".',
          '14. Print the receipt of payment.',
        ],
      },
      {
        title: 'Track Your Application',
        steps: [
          '1. Visit the PMFBY website.',
          '2. Select "Application Status".',
          '3. Check the application status.',
        ],
      },
    ],
    faqs: [
      {
        q: 'I’m a tenant farmer without formal land ownership documents. Can I still apply?',
        a: [
          'Yes. Tenant farmers and sharecroppers can apply with a valid land tenure agreement. You must provide evidence of your cultivation rights through state-recognized documents or agreements.',
        ],
      },
      {
        q: 'My crops were damaged by unseasonal rains after harvesting. Does PMFBY cover such losses?',
        a: [
          'Yes, up to 14 days post-harvest for crops kept in "cut & spread" condition in the field, specifically for damage from cyclonic or unseasonal rains. You must report the damage immediately.',
        ],
      },
      {
        q: 'What is the exact premium rate for Kharif paddy?',
        a: [
          'Farmers pay 2% of the sum insured for Kharif food and oilseed crops. The remaining premium is subsidized by the government.',
        ],
      },
      {
        q: 'If a drought prevents me from sowing crops, what percentage of compensation can I claim?',
        a: [
          'You can claim up to 25% of the sum insured under prevented sowing coverage, provided the majority of farmers in your notified area were also prevented from sowing due to adverse conditions.',
        ],
      },
      {
        q: 'Do I need to pay any premium for my apple crop?',
        a: [
          'Yes. The farmer premium is 5% for yearly commercial or horticultural crops, and the remaining premium is subsidized by the government.',
        ],
      },
      {
        q: 'If I’ve taken a bank loan for farming, do I need to separately apply?',
        a: [
          'For loanee farmers, coverage is compulsory but not automatic. You must ensure your bank has processed your PMFBY enrollment within the specified timeframe.',
        ],
      },
      {
        q: 'What happens if I’m unable to pay the premium online?',
        a: [
          'You can visit a nearby Common Service Centre (CSC) or bank branch to submit your premium payment. Keep proof of your online payment attempt for any deadline-related disputes.',
        ],
      },
      {
        q: 'Do I need to create a new registration for each season?',
        a: [
          'No, you can use your existing registration. However, you must submit a fresh application and premium payment for each season you want coverage.',
        ],
      },
      {
        q: 'How long after reporting crop damage should I expect to receive the claim amount?',
        a: [
          'PMFBY aims to process and settle claims within two months of harvest, provided all documentation is complete and damage assessment is finalized.',
        ],
      },
      {
        q: 'Does PMFBY cover damage from wild animals or fire caused by neighboring fields?',
        a: [
          'Natural fire is covered, but damage from wild animals is not. For fire spreading from neighboring fields, you must provide evidence that it was not due to negligence.',
        ],
      },
    ],
    sources: [
      {
        label: 'Official Website',
        url: 'https://pmfby.gov.in/',
      },
      {
        label: 'Guidelines',
        url: 'https://pmfby.gov.in/pdf/Revamped%20Operational%20Guidelines_17th%20August%202020.pdf',
      },
      {
        label: 'FAQ',
        url: 'https://pmfby.gov.in/pdf/FAQ%E2%80%93For%20Portal.pdf',
      },
    ],
    lastChecked: '2026-12-24',
  },
  'kisan-credit-card': {
    name: 'Kisan Credit Card (KCC)',
    intro:
      'The KCC Scheme was introduced to provide adequate and timely credit support to farmers for agricultural operations. It provides credit through a single window with flexible and simplified procedures, covering cultivation and other agricultural needs.',
    benefits: [
      'Interest subvention of 2%.',
      'Prompt Repayment Incentive of 3%.',
      'Credit available at a subsidized rate of 4% per annum.',
      'Credit requirement: Short-term credit requirements for cultivation of crops.',
      'Credit requirement: Post-harvest expenses.',
      'Credit requirement: Produce marketing loan.',
      'Credit requirement: Consumption requirements of farmer household.',
      'Credit requirement: Working capital for maintenance of farm assets and activities allied to agriculture.',
      'Credit requirement: Investment credit requirement for agriculture and allied activities.',
      'Delivery channel: Withdrawal through ATMs/Micro ATM.',
      'Delivery channel: Withdrawal through BCs using smart cards.',
      'Delivery channel: PoS machine through input dealers.',
      'Delivery channel: Mobile Banking with IMPS capabilities/IVR.',
      'Delivery channel: Aadhaar enabled Cards.',
    ],
    eligibility: [
      'Farmers — individual/joint borrowers who are owner cultivators.',
      'Tenant farmers.',
      'Oral lessees.',
      'Share croppers.',
      'Self Help Groups (SHGs) or Joint Liability Groups (JLGs) of farmers including tenant farmers and share croppers.',
    ],
    documents: [
      'Application Form.',
      'Two Passport Size Photographs.',
      {
        title: 'ID proof',
        items: [
          'Driving License.',
          'Aadhaar Card.',
          'Voter Identity Card.',
          'Passport.',
        ],
      },
      {
        title: 'Address Proof',
        items: ['Driving License.', 'Aadhaar Card.'],
      },
      'Proof of landholding duly certified by the revenue authorities.',
      'Cropping pattern (Crops grown) with acreage.',
      'Security documents for loan limit above ₹1.60 lakhs/₹3.00 lakhs, as applicable.',
      'Any other document as per sanction.',
    ],
    applySteps: [
      {
        title: 'How to apply',
        inPdf: true,
        steps: [
          '1. Visit the website of the bank you wish to apply for.',
          '2. Choose the Kisan Credit Card.',
          '3. Click on the option of "Apply".',
          '4. Fill the form with the required details.',
          '5. Click on "Submit".',
          '6. An application reference number will be sent.',
          '7. If eligible, the bank will get back within 3-4 working days.',
        ],
      },
      {
        title: 'Offline',
        inPdf: true,
        steps: ['1. Visit the bank.'],
      },
    ],
    faqs: [
      {
        q: 'What is the validity period of the Kisan Credit Card?',
        a: [
          'The Kisan Credit Card is valid for 5 years. The tenure depends on the type of activity for which the credit is used.',
        ],
      },
      {
        q: 'What is the age requirement?',
        a: [
          'The applicant should be at least 18 years of age and at most 75 years of age. Senior citizens must have a co-borrower who is a legal heir.',
        ],
      },
      {
        q: 'What is the interest rate applicable on the KCC?',
        a: [
          'Interest subvention of 2% and a Prompt Repayment Incentive of 3% are available, giving credit at a subsidized rate of 4% per annum.',
        ],
      },
      {
        q: 'What are the types of facilities available for finance?',
        a: [
          'Short-term credit for cultivation of crops, post-harvest expenses, produce marketing loan, consumption requirements of the farmer household, working capital for farm assets and allied activities, and investment credit for agriculture and allied activities.',
        ],
      },
      {
        q: 'What are the security norms?',
        a: [
          'For limits up to ₹1.60 lakh and limits up to ₹3 lakh (in case of a tie-up), the security is hypothecation of crops. For limits above the specified norms, mortgage of land or a third-party guarantee is required in addition to hypothecated crops/asset.',
        ],
      },
      {
        q: 'What are the benefits provided by Government of India?',
        a: [
          'Interest subvention of 2% and Prompt Repayment Incentive of 3% are available, so credit is available at a subsidized rate of 4% per annum.',
        ],
      },
    ],
    sources: [
      {
        label: 'Details-1',
        url: 'https://pib.gov.in/FactsheetDetails.aspx?Id=148600',
      },
      {
        label: 'Details-2',
        url: 'https://sbi.co.in/web/agri-rural/agriculture-banking/crop-loan/kisan-credit-card',
      },
      {
        label: 'Notification',
        url: 'https://rbidocs.rbi.org.in/rdocs/notification/PDFs/04MCKCC030720171E79A08735884C429CF26F5414AB36D9.PDF',
      },
    ],
    lastChecked: '2026-12-24',
  },
  'pm-vishwakarma': {
    name: 'PM Vishwakarma',
    intro:
      'A Central Sector Scheme launched by the Ministry of Micro, Small and Medium Enterprises. It provides holistic and end-to-end support to artisans and craftspeople through access to collateral-free credit, skill training, modern tools, an incentive for digital transactions and market linkage support. The scheme will initially be implemented for five years up to 2027-28.',
    benefits: [
      'Recognition: Certificate and ID Card.',
      'Skilling: Basic Training of 5-7 days (40 hours).',
      'Skilling: Advanced Training of 15 days (120 hours).',
      'Skilling: Training Stipend of ₹500 per day.',
      'Toolkit Incentive: ₹15,000 grant.',
      'Credit Support: First loan of ₹1,00,000 for 18 months repayment.',
      'Credit Support: Second loan of ₹2,00,000 for 30 months repayment.',
      'Credit Support: Collateral-free Enterprise Development Loans.',
      'Credit Support: 5% rate of interest.',
      'Credit Support: Interest Subvention cap of 8%.',
      'Digital Transaction: ₹1 per transaction.',
      'Digital Transaction: Maximum up to 100 transactions monthly.',
      'Marketing Support: Quality Certification.',
      'Marketing Support: Branding and Promotion.',
      'Marketing Support: E-commerce Linkage.',
      'Marketing Support: Trade Fair Advertising.',
      'Marketing Support: Publicity and Other Marketing Activities.',
    ],
    eligibility: [
      'Artisan or craftsperson working with hands and tools.',
      'Engaged in an unorganized sector on a self-employment basis.',
      'Engaged in one of the 18 family-based traditional trades.',
      'Minimum age of 18 years.',
      'Engaged in the concerned trade on the date of registration.',
      'Should not have availed loans under similar credit-based schemes of the Central Government or State Government for self-employment/business development in the past 5 years.',
      'Registration and benefits restricted to one member of the family.',
    ],
    exclusions: [
      'A person in government service and their family members shall not be eligible.',
    ],
    documents: [
      'Aadhaar.',
      'Mobile number.',
      'Bank details.',
      'Ration card.',
      'Note: In case of a beneficiary not having a ration card, Aadhaar cards of all family members are required.',
      'Note: If the beneficiary does not have a bank account, they will be required to open a bank account.',
    ],
    applySteps: [
      {
        title: 'How to apply',
        inPdf: true,
        steps: [
          '1. Visit the nearest CSC.',
          '2. Visit the Official Portal of PM Vishwakarma.',
          '3. Click "Login".',
          '4. Click "CSC - Register Artisans".',
          '5. Answer the set of questions as Yes/No.',
          '6. Enter the 6-digit OTP received on Aadhaar-linked Mobile Number.',
          '7. Enter Aadhaar Number and Aadhaar Registered Mobile Number.',
          '8. Visit the nearest CSC.',
          '9. Complete the Biometric Verification Process.',
          '10. Fill in all the mandatory details in the Online Application Form.',
          '11. Submit the application.',
          '12. Note down the Application Number.',
        ],
      },
      {
        title: 'Verification',
        steps: [
          '1. Stage 1: Verification of Eligibility at Gram Panchayat or ULB level.',
          '2. Stage 2: Vetting and Recommendation by the District Implementation Committee.',
          '3. Stage 3: Final approval by the Screening Committee.',
        ],
      },
      {
        title: 'Benefit Disbursal',
        steps: [
          'Digital ID.',
          'PM Vishwakarma Digital Certificate.',
          'PM Vishwakarma ID Card.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is Pradhan Mantri Vishwakarma Scheme?',
        a: [
          'PM Vishwakarma is a Central Sector Scheme launched by the Ministry of Micro, Small and Medium Enterprises to provide holistic and end-to-end support to artisans and craftspeople through access to collateral-free credit, skill training, modern tools, an incentive for digital transactions and market linkage support.',
        ],
      },
      {
        q: 'Which category of trades are covered in the scheme?',
        a: [
          'Carpenter (Suthar), Boat Maker, Armourer, Blacksmith (Lohar), Hammer and Tool Kit Maker, Locksmith, Goldsmith (Sunar), Potter (Kumhaar), Sculptor (Moortikar)/stone carver/stone breaker, Cobbler (Charmkar)/Shoesmith/Footwear artisan, Mason (Raajmistri), Basket Maker/Basket Weaver: Mat maker/Coir Weaver/Broom maker, Doll & Toy Maker (Traditional), Barber (Naai), Garland Maker (Malakaar), Washerman (Dhobi), Tailor (Darzi) and Fishing Net Maker.',
        ],
      },
      {
        q: 'What are the key components of PM Vishwakarma?',
        a: [
          'Recognition: PM Vishwakarma Certificate and ID Card.',
          'Skill Upgradation.',
          'Toolkit Incentive.',
          'Credit Support.',
          'Incentive for Digital Transactions.',
          'Marketing Support.',
        ],
      },
      {
        q: 'What are the eligibility criteria?',
        a: [
          'An artisan or craftsperson working with hands and tools and engaged in one of the family-based traditional trades, in the unorganized sector on a self-employment basis, is eligible for registration under PM Vishwakarma.',
          'The minimum age of the beneficiary should be 18 years on the date of registration.',
          'The beneficiary should be engaged in the trade concerned on the date of registration and should not have availed loans under similar credit-based schemes of the Central Government or State Government for self-employment/business development (for example, PMEGP, PM SVANidhi or Mudra) in the past 5 years.',
          'Registration and benefits under the scheme are restricted to one member of the family. A family consists of the husband, wife and unmarried children.',
          'A person in government service and their family members are not eligible under the scheme.',
        ],
      },
      {
        q: 'How to avail benefits under the Scheme?',
        a: [
          'Any individual willing to avail the benefits of the scheme may register on the portal www.pmvishwakarma.gov.in.',
        ],
      },
      {
        q: 'Which documents are required?',
        a: [
          'Aadhaar, mobile number, bank details and ration card are mandatory for registration.',
        ],
      },
      {
        q: 'What is the amount of initial loan?',
        a: [
          'The initial collateral-free Enterprise Development Loan is up to ₹1,00,000 for a tenure of 18 months.',
        ],
      },
      {
        q: 'When will an applicant become eligible for the second tranche of a loan?',
        a: [
          'The second loan tranche of up to ₹2,00,000 is available to skilled beneficiaries who maintain a standard loan account and have adopted digital transactions in their business or have undergone Advanced Skill Training.',
        ],
      },
      {
        q: 'Do applicants need to give any collateral?',
        a: ['No collateral security is required.'],
      },
      {
        q: 'What is the rate and amount of interest subvention?',
        a: [
          'The concessional rate of interest for beneficiaries is fixed at 5%. The interest subvention by the Government of India is up to 8% and is provided upfront to the banks.',
        ],
      },
    ],
    sources: [
      {
        label: 'Guidelines',
        url: 'https://pmvishwakarma.gov.in/Home/EbookPdf',
      },
      {
        label: 'FAQ',
        url: 'https://pmvishwakarma.gov.in/Home/FAQ',
      },
      {
        label: 'Official Website',
        url: 'https://pmvishwakarma.gov.in/',
      },
    ],
    lastChecked: '2026-12-24',
  },
  'central-sector-scholarship': {
    name: 'Central Sector Scheme of Scholarship for College and University Students',
    intro:
      'A scholarship scheme by the Department of Higher Education, Ministry of Education. It provides financial assistance to meritorious students from poor families to help meet a part of their day-to-day expenses while pursuing higher studies. Scholarships are awarded based on the results of the Higher Secondary/Class 12th Board Examination, and a maximum of 82,000 fresh scholarships per annum are provided.',
    benefits: [
      '₹12,000 per annum at the Graduation level for the first three years.',
      '₹20,000 per annum at the Post-graduation level.',
      '₹20,000 per annum in the 4th and 5th year for students pursuing five-year professional/integrated courses.',
      'B.Tech and B.Engg. students get ₹12,000 per annum for the 1st, 2nd and 3rd year and ₹20,000 in the 4th year.',
      'Scholarship disbursed directly into Aadhaar seeded bank accounts through Direct Benefit Transfer (DBT).',
    ],
    eligibility: [
      'Above the 80th percentile of successful candidates in the relevant stream from the respective Board of Examination in Class 12th.',
      'Pursuing regular degree courses.',
      'Studying at colleges/institutions recognized by AICTE and respective Regulatory Bodies.',
      'Gross parental/family income should not exceed ₹4,50,000 per annum.',
      'At least 50% marks in the Annual Examination for renewal.',
      'Adequate attendance of at least 75%.',
      'Aadhaar seeded bank account in the student’s name.',
    ],
    exclusions: [
      'Students pursuing correspondence or distance mode.',
      'Students pursuing Diploma courses.',
      'Students already availing benefits from any other scholarship schemes including State-run scholarship schemes/fee waiver and reimbursement schemes.',
    ],
    documents: [
      {
        title: 'Fresh',
        items: [
          '12th Mark Sheet.',
          'Family Income Certificate.',
          'Category/Caste Certification for reserved category students.',
          'Disability Certificate, if applicable.',
        ],
      },
      {
        title: 'Renewal',
        items: ['Previous Year Mark Sheet.'],
      },
    ],
    applySteps: [
      {
        title: 'One Time Registration (OTR)',
        inPdf: true,
        steps: [
          '1. Visit the National Scholarships Portal (NSP) One Time Registration page.',
          '2. Click on "Apply for OTR".',
          '3. Read the Guidelines.',
          '4. Accept the Terms.',
          '5. Register your active mobile number.',
          '6. Complete Aadhaar e-KYC.',
          '7. Enter OTP and verify.',
          '8. Enter details and click "Finish".',
          '9. Download the NSP OTR App and Aadhaar FaceRD App.',
          '10. Complete face authentication.',
          '11. Receive the 14-digit OTR number.',
        ],
      },
      {
        title: 'Fresh Application',
        inPdf: true,
        steps: [
          '1. Visit the National Scholarship Portal.',
          '2. Select "OTR Login".',
          '3. Enter OTR number and password.',
          '4. Type the Captcha and click "Login".',
          '5. Provide the OTP.',
          '6. Create a new password.',
          '7. Open the Applicant’s Dashboard.',
          '8. Click on "Application Form".',
          '9. Fill in the details.',
          '10. Upload the documents.',
          '11. Click "Save as Draft" or "Final Submit".',
        ],
      },
      {
        title: 'Track Payment Status',
        steps: [
          '1. Visit the PFMS Portal.',
          '2. Select "Know Your Payment".',
          '3. Enter Aadhaar Number, Bank Account number or NSP Application ID.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the methodology adopted for generating merit list?',
        a: [
          'From the eligible applicants, the merit list is drawn based on gender (50 boys : 50 girls), stream (3 Science : 1 Commerce : 3 Humanities), and category (SC 15%, ST 7.5% and OBC 27%). A 5% horizontal reservation is provided for students with Benchmark Disabilities (disability of 40% or more) from the allocated slots of the respective State Education Boards.',
          'In case of a shortfall in the number of applications, scholarship slots are interoperable among categories (General, OBC, SC and ST), gender (Female, Male) and State quota to maximize the use of slots for fresh scholarships, subject to Ministry of Finance and NITI Aayog guidelines on SC/ST fund allocation.',
        ],
      },
      {
        q: 'What is the rate of scholarship?',
        a: [
          'The rate of scholarship is ₹12,000 per annum at the Graduation level for the first three years of college and university courses, and ₹20,000 per annum at the Post-graduation level.',
          'Students pursuing technical courses are paid ₹20,000 per annum in the 4th and 5th year. Students pursuing B.Tech/B.E. get the scholarship for 4 years only: ₹12,000 per annum for the first three years and ₹20,000 per annum in the 4th year.',
        ],
      },
      {
        q: 'What is the duration of scholarships and criteria for renewal?',
        a: [
          'A student is eligible for the scholarship for a total duration not exceeding 5 years. The scholarship is renewable on a year-to-year basis up to the Post Graduate level (except for students pursuing technical courses leading to a degree at graduation level). The student must secure at least 50% marks and maintain adequate attendance of at least 75%.',
        ],
      },
      {
        q: 'What is the methodology for disbursement of scholarship?',
        a: [
          'Scholarship is disbursed through Direct Benefit Transfer (DBT) directly into the beneficiary’s Aadhaar-seeded bank account. Students can track the payment status using "Know Your Payment" on the PFMS portal or through the National Scholarship Portal. If PFMS status shows "Success", check the status of the bank account that was seeded with Aadhaar at the time of transaction.',
        ],
      },
      {
        q: 'What documents are required?',
        a: [
          'Fresh: 12th Mark Sheet, Family Income Certificate, Category/Caste Certification for reserved category students, and Disability Certificate if applicable.',
          'Renewal: Previous Year Mark Sheet.',
          'Copies of the documents must be provided to the institute at the time of verification if sought by the Institute Nodal Officer (INO).',
        ],
      },
      {
        q: 'How should I check the status of my application?',
        a: [
          'Log in under "Student Login" using your Aadhaar number or OTR number. Under "My Application", view the "Check Your Status" option against your Application ID to check your online application status.',
        ],
      },
      {
        q: 'Where to lodge complaints/queries/grievances?',
        a: [
          'Grievances must be registered on the Grievance Registration tab available after login. Technical complaints about the portal, processing of online applications or verification status may be addressed to the National Scholarship Portal. Grievances about this scheme may be addressed to the Department of Higher Education, Ministry of Education.',
        ],
      },
      {
        q: 'Can students who missed the renewal application deadline apply in subsequent years?',
        a: [
          'Yes, students can apply for renewal in the following year if they meet the eligibility conditions.',
        ],
      },
    ],
    sources: [
      {
        label: 'Guidelines (2024)',
        url: 'https://scholarships.gov.in/public/schemeGuidelines/CSSS_GUIDLINES_07022024_updated.pdf',
      },
      {
        label: 'FAQs',
        url: 'https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf',
      },
      {
        label: 'User Manual',
        url: 'https://scholarships.gov.in/public/FAQ/training_of_users_nsp.pdf',
      },
    ],
    lastChecked: '2026-12-24',
  },
  'pm-yasasvi': {
    name: 'PM-YASASVI: Top Class College Education for OBC, EBC and DNT Students',
    intro:
      'A sub-scheme under PM Young Achievers Scholarship Award Scheme for Vibrant India for OBCs and Others (PM-YASASVI), launched by the Ministry of Social Justice & Empowerment. It provides educational assistance to OBC, EBC and DNT students and full financial support for studies beyond Class XII, funded 100% by the Ministry of Social Justice and Empowerment.',
    benefits: [
      'Full tuition fee and non-refundable charges.',
      'Tuition fee ceiling of ₹2.00 lakhs per annum for private sector institutions.',
      '₹3.72 lakhs per annum for private sector flying clubs for Commercial Pilot Training and Type Rating Courses.',
      'Living expenses of ₹3,000 per month.',
      'Books and stationery of ₹5,000 per annum.',
      'Latest computer/laptop with accessories like UPS and printer.',
      'Computer/laptop assistance limited to ₹45,000 per student.',
      'Scholarship payable after admission and starting classes.',
      'Tuition fees paid directly to the institution.',
      'Living expenses, books, stationery and computer/laptop assistance paid directly to the student through DBT.',
    ],
    eligibility: [
      'OBC/EBC/DNT students.',
      'Students pursuing studies beyond Class XII.',
      'Annual family income from all sources up to ₹2.50 lakhs.',
      'Admission in a full-time prescribed course.',
      'Admission in any of the notified institutions.',
      'Scholarship subject to the number of slots allocated to the institution.',
      'Not more than 2 siblings in a family can avail benefits.',
      '30% of slots allotted to the institution reserved for eligible girl students.',
      'Scholarship will be terminated if the student fails to get promoted to the next semester/class.',
      'Preference will be given to OBC students.',
      'Selection based on inter-se merit if eligible students exceed the available slots.',
    ],
    colleges:
      'Eligible institutions include IIMs, IITs, IIITs, AIIMS, NITs, NIFTs, NIDs, Indian Institutes of Hotel Management, National Law Universities, other notified institutions, NAAC A++ and A+ Accredited Institutions, Top 100 NIRF Institutions and Institutions of National Importance.',
    documents: [
      'Aadhaar Card.',
      'Passport size photograph.',
      'Educational qualification marksheets/certificates.',
      'Valid Income certificate.',
      'Domicile Certificate.',
      'Caste/Community Certificate.',
      'Disability certificate, if applicable.',
      'Bank Account details.',
      'Admission Rank Proof.',
      'Proof of fee details.',
      'Any other documents as required.',
    ],
    applySteps: [
      {
        title: 'How to apply',
        inPdf: true,
        steps: [
          '1. Visit the National Scholarship Portal (NSP).',
          '2. Click on "New Registration".',
          '3. Read the Instructions/Guidelines.',
          '4. Provide the undertaking.',
          '5. Click on Continue.',
          '6. Provide the required details.',
          '7. For registered applicants, click on "Fresh Application".',
          '8. Login with application ID and password.',
          '9. Select the Scholarship.',
          '10. Fill out the applicant form.',
          '11. Upload the required documents.',
          '12. Submit.',
        ],
      },
      {
        title: 'Renewal',
        steps: [
          '1. Apply every year.',
          '2. Institution verification confirms promotion to the next class and admission therein.',
          '3. Purchase the computer/laptop including accessories in the first year.',
          '4. Submit the purchase bill while applying for the scholarship in the subsequent year.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the objective of the scheme?',
        a: [
          'The objective of the scheme is to recognize and promote quality education among students belonging to OBC, EBC and DNT categories by providing full financial support. The scheme covers OBC/EBC/DNT students pursuing studies beyond Class XII.',
        ],
      },
      {
        q: 'What is the scope and coverage?',
        a: [
          'The scheme operates in all institutions notified by the Ministry of Social Justice and Empowerment for every financial year from 2021-22 onwards.',
          'The scholarship, once awarded, continues till completion of the course, subject to satisfactory performance of the student. Students are required to apply for the scholarship every year, including for renewal.',
        ],
      },
      {
        q: 'How is the scheme funded?',
        a: [
          'The scheme is fully funded by the Ministry of Social Justice and Empowerment, Government of India, on a 100% basis.',
        ],
      },
      {
        q: 'What is covered under the scholarship?',
        a: [
          'The scholarship covers full tuition fee and non-refundable charges, living expenses, books and stationery, and provision for a computer/laptop.',
        ],
      },
      {
        q: 'How much financial assistance is provided for tuition fees?',
        a: [
          'For private sector institutions, the ceiling is ₹2.00 lakhs per annum per student. For private sector flying clubs for Commercial Pilot Training and Type Rating Courses, it is ₹3.72 lakhs per annum per student.',
        ],
      },
      {
        q: 'What living expenses are covered?',
        a: [
          'Beneficiaries receive ₹3,000 per month per student to cover living expenses.',
        ],
      },
      {
        q: 'Is assistance provided for acquiring a computer/laptop?',
        a: [
          'Yes. Students are entitled to a latest computer/laptop of a reputed brand with accessories like UPS and printer, limited to ₹45,000 per student as one-time assistance during the course.',
        ],
      },
      {
        q: 'When does the scholarship become payable?',
        a: [
          'The scholarship becomes payable immediately after a student secures admission and starts attending classes.',
        ],
      },
      {
        q: 'Who is eligible for the scholarship?',
        a: [
          'The scheme covers OBC, EBC and DNT students pursuing studies beyond Class XII.',
        ],
      },
      {
        q: 'What is the income criteria?',
        a: [
          'Students with a total annual family income from all sources up to ₹2.50 lakhs are eligible.',
        ],
      },
      {
        q: 'Is there a limitation on the number of siblings?',
        a: [
          'Yes. The benefit of the scheme will not be provided to more than 2 siblings in a family.',
        ],
      },
      {
        q: 'Are there any provisions for girl students?',
        a: [
          'Yes. 30% of slots allotted to the institution are reserved for eligible girl students based on their inter-se merit.',
        ],
      },
      {
        q: 'What happens if a student fails to get promoted?',
        a: ['The scholarship will be terminated in such cases.'],
      },
      {
        q: 'How are Top Class institutions identified for inclusion in the scheme?',
        a: [
          'Institutions such as IIMs, IITs, NITs, etc., are eligible, subject to their application or recommendation by the Selection Committee.',
          'Other criteria include NAAC A++ and A+ accreditation, NIRF ranking, or Institutions of National Importance as per Ministry of Education lists.',
        ],
      },
      {
        q: 'How to apply under the Scheme?',
        a: [
          'Students submit their application on the National Scholarship Portal (NSP) at https://scholarships.gov.in/.',
        ],
      },
    ],
    sources: [
      {
        label: 'Guidelines',
        url: 'https://scholarships.gov.in/public/schemeGuidelines/ApprovedmodifieddraftofTopClassCollege.pdf',
      },
      {
        label: 'National Scholarship Portal',
        url: 'https://scholarships.gov.in/',
      },
    ],
    lastChecked: '2026-12-24',
  },
}

export function getSchemeDetail(slug: string): SchemeDetail | undefined {
  if (!Object.prototype.hasOwnProperty.call(SCHEME_DETAILS, slug)) {
    return undefined
  }
  return SCHEME_DETAILS[slug]
}
