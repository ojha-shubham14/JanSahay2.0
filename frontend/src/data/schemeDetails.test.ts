import { describe, expect, it } from 'vitest'

import { SCHEME_DETAILS, getSchemeDetail } from './schemeDetails'

describe('schemeDetails', () => {
  it('has guides for PM-Vidyalaxmi and the eight added schemes', () => {
    expect(Object.keys(SCHEME_DETAILS)).toEqual([
      'pm-vidyalaxmi',
      'pm-mudra-yojana',
      'pm-svanidhi',
      'pm-kisan',
      'pmfby',
      'kisan-credit-card',
      'pm-vishwakarma',
      'central-sector-scholarship',
      'pm-yasasvi',
    ])
    for (const slug of Object.keys(SCHEME_DETAILS)) {
      expect(getSchemeDetail(slug)).toBeDefined()
    }
    expect(getSchemeDetail('krishi-bhagya')).toBeUndefined()
  })

  it('stores the PM-Vidyalaxmi guide exactly as supplied', () => {
    const detail = getSchemeDetail('pm-vidyalaxmi')
    expect(detail).toEqual({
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
    })
    expect(detail?.exclusions).toBeUndefined()
  })

  it('keeps eligibility and documents as plain string lists for the PDF task', () => {
    const detail = getSchemeDetail('pm-vidyalaxmi')

    expect(detail?.eligibility.every((entry) => typeof entry === 'string')).toBe(
      true,
    )
    expect(detail?.documents.every((entry) => typeof entry === 'string')).toBe(
      true,
    )
  })

  it('marks only Register and Apply for the loan for the PDF', () => {
    const detail = getSchemeDetail('pm-vidyalaxmi')

    expect(detail?.applySteps.map((group) => [group.title, group.inPdf])).toEqual(
      [
        ['Register', true],
        ['Apply for the loan', true],
        ['Track your application', undefined],
        ['Claim interest help (after the loan is paid out)', undefined],
        ['Complaints and help', undefined],
      ],
    )
  })

  it.each([
    'pm-mudra-yojana',
    'pm-svanidhi',
    'pm-kisan',
    'pmfby',
    'kisan-credit-card',
    'pm-vishwakarma',
    'central-sector-scholarship',
    'pm-yasasvi',
  ])('stores complete, verifiable guide content for %s', (slug) => {
    const detail = getSchemeDetail(slug)
    expect(detail).toBeDefined()
    if (detail === undefined) {
      return
    }

    expect(detail.name.trim()).not.toBe('')
    expect(detail.intro.trim()).not.toBe('')
    expect(detail.benefits.length).toBeGreaterThan(0)
    expect(detail.eligibility.length).toBeGreaterThan(0)
    expect(detail.documents.length).toBeGreaterThan(0)
    expect(detail.applySteps.length).toBeGreaterThan(0)
    expect(detail.faqs.length).toBeGreaterThan(0)
    expect(detail.sources.length).toBeGreaterThan(0)
    expect(detail.lastChecked).toBe('2026-12-24')

    expect(detail.benefits.every((item) => item.trim() !== '')).toBe(true)
    expect(detail.eligibility.every((item) => item.trim() !== '')).toBe(true)
    for (const document of detail.documents) {
      if (typeof document === 'string') {
        expect(document.trim()).not.toBe('')
      } else {
        expect(document.title.trim()).not.toBe('')
        expect(document.items.length).toBeGreaterThan(0)
        expect(document.items.every((item) => item.trim() !== '')).toBe(true)
      }
    }
    for (const group of detail.applySteps) {
      expect(group.title.trim()).not.toBe('')
      expect(group.steps.length).toBeGreaterThan(0)
      expect(group.steps.every((step) => step.trim() !== '')).toBe(true)
    }
    for (const faq of detail.faqs) {
      expect(faq.q.trim()).not.toBe('')
      expect(faq.a.length).toBeGreaterThan(0)
      expect(faq.a.every((answer) => answer.trim() !== '')).toBe(true)
    }
    for (const source of detail.sources) {
      expect(source.label.trim()).not.toBe('')
      expect(source.url).toMatch(/^https:\/\//)
    }
  })

  it('keeps the key facts supplied for each added scheme', () => {
    expect(getSchemeDetail('pm-mudra-yojana')?.benefits).toContain(
      'Tarun Plus: Loans up to ₹20 lakhs for entrepreneurs who have successfully repaid previous loans under the Tarun category.',
    )
    expect(getSchemeDetail('pm-svanidhi')?.benefits).toContain(
      'Subsequent loans of ₹20,000 and ₹50,000.',
    )
    expect(getSchemeDetail('pm-kisan')?.benefits).toEqual([
      'Financial benefit of ₹6,000 per annum per family.',
      'Three equal installments of ₹2,000 each.',
      'Installments are paid every four months.',
    ])
    expect(getSchemeDetail('pm-kisan')?.exclusions?.length).toBe(11)
    expect(getSchemeDetail('pmfby')?.benefits).toContain(
      'Affordable Premiums: 2% for Kharif food and oilseed crops.',
    )
    expect(getSchemeDetail('kisan-credit-card')?.benefits).toContain(
      'Credit available at a subsidized rate of 4% per annum.',
    )
    expect(getSchemeDetail('pm-vishwakarma')?.benefits).toContain(
      'Toolkit Incentive: ₹15,000 grant.',
    )
    expect(getSchemeDetail('central-sector-scholarship')?.benefits).toContain(
      '₹12,000 per annum at the Graduation level for the first three years.',
    )
    expect(getSchemeDetail('pm-yasasvi')?.colleges).toContain(
      'NAAC A++ and A+ Accredited Institutions',
    )
  })
})
