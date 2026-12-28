/**
 * Small typed translation dictionary. No i18n library.
 *
 * Only text this UI writes itself is translated. Scheme names, rules and
 * sources come from the API and stay in English, with one note on screen.
 * The draft badge ("Draft · not verified") also stays English in every
 * language, because it is a status label, not UI copy.
 *
 * Forbidden in every language: words meaning eligible, verified, approved,
 * apply, deadline, and any date about a program.
 */

import { matchStrings, type MatchCopy } from '../pages/matchCopy'

import type { LanguageCode } from './types'

export interface FeaturedSchemeCopy {
  /** Recorded scheme name: stays English in every language. */
  label: string
  /** Scene description for assistive tech. */
  alt: string
}

export interface LandingCarouselCopy {
  /** Resting section heading shown until the hover spotlight reveals the rest. */
  restingHeading: string
  eyebrow: string
  heading: string
}

export interface FaqAnswerCopy {
  question: string
  answer: string
}

export interface LandingFaqCopy {
  heading: string
  whatIs: FaqAnswerCopy
  government: FaqAnswerCopy
  matchMeaning: FaqAnswerCopy
  answerAll: FaqAnswerCopy
  saved: FaqAnswerCopy
  location: FaqAnswerCopy
  submitForm: FaqAnswerCopy
  infoFinal: FaqAnswerCopy
  languagesThemes: FaqAnswerCopy
}

export interface LandingCopy {
  heading: string
  schemesTitle: string
  schemesBody: string
  categoryLabel: string
  categoryPlaceholder: string
  categories: Record<'education' | 'agriculture' | 'business', string>
  continueLabel: string
  comingSoonBadge: string
  comingSoonTitle: string
  comingSoonBody: string
  englishNote: string
  categoryError: string
  loading: string
  retryLabel: string
  typewriterPhrases: string[]
  featured: Record<string, FeaturedSchemeCopy>
  carousel: LandingCarouselCopy
  faq: LandingFaqCopy
}

export interface FooterCopy {
  navLabel: string
  privacy: string
  terms: string
  about: string
  contact: string
  disclaimer: string
}

export interface Dictionary {
  intro: {
    line1: string
    line2: string
  }
  gate: {
    title: string
    hint: string
  }
  theme: {
    groupLabel: string
    light: string
    evening: string
    dark: string
    /** Accessible template naming the theme the compact toggle switches to. */
    nextLabel: string
    /** Accessible names for the inline sun / sunset / moon marks. */
    logo: {
      light: string
      evening: string
      dark: string
    }
  }
  menu: {
    menu: string
    mainMenu: string
    home: string
    allSchemes: string
    findSchemes: string
    settings: string
    language: string
    close: string
    faqs: string
    contactUs: string
    helpTitle: string
    helpStep1: string
    helpStep2: string
    helpStep3: string
  }
  landing: LandingCopy
  footer: FooterCopy
  schemeDetail: {
    officialSource: string
    officialSourceLabel: string
    pdfPanelHeading: string
    savePdf: string
  }
  match: MatchCopy
}

/** Language names are proper nouns, so they read the same in every dictionary. */
export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
  ta: 'தமிழ்',
  te: 'తెలుగు',
}

const en: Dictionary = {
  intro: {
    line1: 'JanSahay',
    line2: 'Find government schemes that may fit your situation.',
  },
  gate: {
    title: 'Choose your language',
    hint: 'You can choose again in a new session.',
  },
  theme: {
    groupLabel: 'Theme',
    light: 'Light',
    evening: 'Evening',
    dark: 'Dark',
    nextLabel: 'Switch to {theme} theme',
    logo: {
      light: 'Sun',
      evening: 'Sunset',
      dark: 'Moon',
    },
  },
  menu: {
    menu: 'Menu',
    mainMenu: 'Main menu',
    home: 'Home',
    allSchemes: 'All schemes',
    findSchemes: 'Find schemes for me',
    settings: 'Settings',
    language: 'Language',
    close: 'Close',
    faqs: 'FAQs',
    contactUs: 'Contact us',
    helpTitle: 'Help',
    helpStep1: 'Choose a category and open Find schemes for me.',
    helpStep2: 'Answer the optional questions you are comfortable with.',
    helpStep3: 'Review the results and check the official source before acting.',
  },
  landing: {
    heading: 'What do you want to search for?',
    schemesTitle: 'Government Schemes',
    schemesBody: 'Choose a category, then answer a few optional questions.',
    categoryLabel: 'Category',
    categoryPlaceholder: 'Choose a category',
    categories: {
      education: 'Education',
      agriculture: 'Agriculture',
      business: 'Business',
    },
    continueLabel: 'Continue',
    comingSoonBadge: 'Coming soon',
    comingSoonTitle: 'Recycling and civic issues',
    comingSoonBody:
      'Recycling help, trash burning complaints and garbage vehicle information are not available yet.',
    englishNote:
      'Scheme names, rules and sources stay in English as recorded. Questions and options are shown in your language.',
    categoryError: 'That category could not be loaded. Please try again.',
    loading: 'Loading categories…',
    retryLabel: 'Try again',
    typewriterPhrases: ['schemes', 'education', 'agriculture', 'business'],
    featured: {
      'pm-kisan': {
        label: 'PM-KISAN',
        alt: 'A farmer watering a vegetable field at sunrise.',
      },
      'pm-mudra-yojana': {
        label: 'Pradhan Mantri MUDRA Yojana',
        alt: 'A tailor working at a sewing machine in a small workshop.',
      },
      'pm-vidyalaxmi': {
        label: 'PM-Vidyalaxmi',
        alt: 'A university graduate in cap and gown holding books on campus.',
      },
      'pm-svanidhi': {
        label: 'PM SVANidhi',
        alt: 'A street vendor cooking at a roadside food cart.',
      },
      'pm-vishwakarma': {
        label: 'PM Vishwakarma',
        alt: 'A craftsperson carving wood on a low workbench.',
      },
    },
    carousel: {
      restingHeading: 'What you are looking for',
      eyebrow: 'Popular schemes',
      heading: 'Featured schemes',
    },
    faq: {
      heading: 'Frequently asked questions',
      whatIs: {
        question: 'What is JanSahay?',
        answer:
          'JanSahay is an independent student mini-project that helps you explore government financial assistance schemes by need. It shows recorded scheme information and compares your answers with draft rules.',
      },
      government: {
        question: 'Is JanSahay a government website?',
        answer:
          'No. JanSahay is an independent student mini-project. It is not a government website.',
      },
      matchMeaning: {
        question: 'Does a match mean I will get the benefit?',
        answer:
          'No. A match only means your answers fit the recorded draft rules for that scheme. It is not an approval or a promise of benefits. Final decisions rest with the implementing authority.',
      },
      answerAll: {
        question: 'Do I have to answer every question?',
        answer:
          'No. Every question is optional. If you skip a question, schemes that depend on it show "More information needed" instead of a match.',
      },
      saved: {
        question: 'Are my answers saved?',
        answer:
          'No. Your answers stay in this browser tab only while you use the page. They are sent to the API to compare with the draft rules and are not saved in an account or stored by JanSahay.',
      },
      location: {
        question: 'Why does the bank finder need my location?',
        answer:
          'The bank finder uses your location to search OpenStreetMap for nearby branches of banks on a scheme official list. Your browser asks for permission when you choose the bank search button, and your coordinates are sent to the backend and OpenStreetMap Overpass service for that search only. JanSahay does not save them.',
      },
      submitForm: {
        question: 'Can I fill in a form through JanSahay?',
        answer:
          'No. JanSahay does not accept submissions or provide a contact form. It only shows recorded information and links to official sources. Use the official source shown on a scheme page to continue.',
      },
      infoFinal: {
        question: 'Is the scheme information final?',
        answer:
          'No. All recorded schemes are marked draft. Details can be incomplete or out of date. Always check the official source linked on the scheme page before you rely on any information.',
      },
      languagesThemes: {
        question: 'Which languages and themes are available?',
        answer:
          'The interface is available in English, Hindi, Kannada, Tamil and Telugu. You can choose Light, Evening or Dark in Settings.',
      },
    },
  },
  footer: {
    navLabel: 'Footer',
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
    about: 'About',
    contact: 'Contact us',
    disclaimer: 'Independent student project. Not a government website.',
  },
  schemeDetail: {
    officialSource: 'Official source',
    officialSourceLabel:
      'Official source for {scheme} (opens in new tab)',
    pdfPanelHeading: 'Save this scheme as a PDF',
    savePdf: 'Save as PDF',
  },
  match: matchStrings,
}

// Draft translation, needs native review.
const hi: Dictionary = {
  intro: {
    line1: 'JanSahay',
    line2: 'सरकारी योजनाएँ खोजें जो आपकी स्थिति से मेल खा सकती हैं।',
  },
  gate: {
    title: 'अपनी भाषा चुनें',
    hint: 'आप नए सत्र में फिर से चुन सकते हैं।',
  },
  theme: {
    // TODO: translate - draft translation, needs native review.
    groupLabel: 'थीम',
    // TODO: translate - draft translation, needs native review.
    light: 'हल्का',
    // TODO: translate - draft translation, needs native review.
    evening: 'शाम',
    // TODO: translate - draft translation, needs native review.
    dark: 'गहरा',
    // TODO: translate - draft translation, needs native review.
    nextLabel: 'थीम {theme} पर बदलें',
    logo: {
      // TODO: translate - draft translation, needs native review.
      light: 'सूरज',
      // TODO: translate - draft translation, needs native review.
      evening: 'सूर्यास्त',
      // TODO: translate - draft translation, needs native review.
      dark: 'चाँद',
    },
  },
  menu: {
    menu: 'मेन्यू',
    mainMenu: 'मुख्य मेन्यू',
    home: 'होम',
    allSchemes: 'सभी योजनाएँ',
    findSchemes: 'मेरे लिए योजनाएँ खोजें',
    settings: 'सेटिंग्स',
    language: 'भाषा',
    close: 'बंद करें',
    // TODO: translate - draft translation, needs native review.
    faqs: 'सामान्य प्रश्न',
    // TODO: translate - draft translation, needs native review.
    contactUs: 'संपर्क करें',
    // TODO: translate - draft translation, needs native review.
    helpTitle: 'सहायता',
    // TODO: translate - draft translation, needs native review.
    helpStep1: 'एक श्रेणी चुनें और "मेरे लिए योजनाएँ खोजें" खोलें।',
    // TODO: translate - draft translation, needs native review.
    helpStep2: 'जिन वैकल्पिक प्रश्नों के उत्तर आप आराम से दे सकें, उनका उत्तर दें।',
    // TODO: translate - draft translation, needs native review.
    helpStep3: 'परिणाम देखें और आगे बढ़ने से पहले आधिकारिक स्रोत जाँचें।',
  },
  landing: {
    heading: 'आप क्या खोजना चाहते हैं?',
    schemesTitle: 'सरकारी योजनाएँ',
    schemesBody: 'एक श्रेणी चुनें, फिर कुछ वैकल्पिक प्रश्नों के उत्तर दें।',
    categoryLabel: 'श्रेणी',
    categoryPlaceholder: 'श्रेणी चुनें',
    categories: {
      education: 'शिक्षा',
      agriculture: 'कृषि',
      business: 'व्यवसाय',
    },
    continueLabel: 'आगे बढ़ें',
    comingSoonBadge: 'जल्द आ रहा है',
    comingSoonTitle: 'रीसाइक्लिंग और नागरिक मुद्दे',
    comingSoonBody:
      'रीसाइक्लिंग सहायता, कचरा जलाने की शिकायतें और कचरा वाहन की जानकारी अभी उपलब्ध नहीं है।',
    englishNote:
      'योजनाओं के नाम, नियम और स्रोत जैसा दर्ज है वैसे अंग्रेज़ी में दिखाए जाते हैं। प्रश्न और विकल्प आपकी भाषा में दिखाए जाते हैं।',
    categoryError: 'श्रेणी लोड नहीं हो सकी। फिर से कोशिश करें।',
    loading: 'श्रेणियाँ लोड हो रही हैं…',
    // TODO: translate - draft translation, needs native review.
    retryLabel: 'फिर से कोशिश करें',
    // TODO: translate — draft translation, needs native review.
    typewriterPhrases: ['योजनाएँ', 'शिक्षा', 'कृषि', 'व्यवसाय'],
    featured: {
      'pm-kisan': {
        label: 'PM-KISAN',
        alt: 'सूर्योदय के समय सब्ज़ियों के खेत में पानी देता किसान।',
      },
      'pm-mudra-yojana': {
        label: 'Pradhan Mantri MUDRA Yojana',
        alt: 'छोटी कार्यशाला में सिलाई मशीन पर काम करता दर्जी।',
      },
      'pm-vidyalaxmi': {
        label: 'PM-Vidyalaxmi',
        alt: 'परिसर में किताबें लिए टोपी और गाउन पहने विश्वविद्यालय स्नातक।',
      },
      'pm-svanidhi': {
        label: 'PM SVANidhi',
        alt: 'सड़क किनारे फूड कार्ट पर खाना बनाता रेहड़ी विक्रेता।',
      },
      'pm-vishwakarma': {
        label: 'PM Vishwakarma',
        alt: 'नीची कार्य मेज़ पर लकड़ी तराशता शिल्पकार।',
      },
    },
    carousel: {
      restingHeading: 'आप जो खोज रहे हैं',
      eyebrow: 'लोकप्रिय योजनाएँ',
      heading: 'चुनिंदा योजनाएँ',
    },
    faq: {
      // TODO: translate - draft translation, needs native review.
      heading: 'अक्सर पूछे जाने वाले प्रश्न',
      whatIs: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay क्या है?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'JanSahay एक स्वतंत्र छात्र मिनी-प्रोजेक्ट है जो आपको आपकी आवश्यकता के अनुसार सरकारी वित्तीय सहायता योजनाओं को देखने में मदद करता है। यह दर्ज योजना जानकारी दिखाता है और आपके उत्तरों की तुलना मसौदा नियमों से करता है।',
      },
      government: {
        // TODO: translate - draft translation, needs native review.
        question: 'क्या JanSahay सरकारी वेबसाइट है?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'नहीं। JanSahay एक स्वतंत्र छात्र मिनी-प्रोजेक्ट है। यह सरकारी वेबसाइट नहीं है।',
      },
      matchMeaning: {
        // TODO: translate - draft translation, needs native review.
        question: 'क्या मैच का मतलब है कि मुझे लाभ मिलेगा?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'नहीं। मैच का मतलब केवल यह है कि आपके उत्तर उस योजना के दर्ज मसौदा नियमों से मेल खाते हैं। यह कोई अनुमति या लाभ का वादा नहीं है। अंतिम निर्णय लागू करने वाले प्राधिकरण के पास रहता है।',
      },
      answerAll: {
        // TODO: translate - draft translation, needs native review.
        question: 'क्या मुझे हर प्रश्न का उत्तर देना होगा?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'नहीं। हर प्रश्न वैकल्पिक है। यदि आप कोई प्रश्न छोड़ते हैं, तो उस पर निर्भर योजनाएँ मैच के बजाय "अधिक जानकारी चाहिए" दिखाती हैं।',
      },
      saved: {
        // TODO: translate - draft translation, needs native review.
        question: 'क्या मेरे उत्तर सहेजे जाते हैं?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'नहीं। आपके उत्तर केवल इस ब्राउज़र टैब में पृष्ठ उपयोग के दौरान रहते हैं। उन्हें मसौदा नियमों से तुलना के लिए API को भेजा जाता है और JanSahay द्वारा खाते में या अन्यत्र संग्रहीत नहीं किया जाता।',
      },
      location: {
        // TODO: translate - draft translation, needs native review.
        question: 'बैंक खोजक को मेरे स्थान की आवश्यकता क्यों है?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'बैंक खोजक आपके स्थान का उपयोग OpenStreetMap में योजना की आधिकारिक सूची के बैंकों की नज़दीकी शाखाएँ खोजने के लिए करता है। जब आप बैंक खोजने का बटन चुनते हैं तब आपका ब्राउज़र अनुमति माँगता है, और आपके निर्देशांक केवल उसी खोज के लिए बैकएंड और OpenStreetMap की Overpass सेवा को भेजे जाते हैं। JanSahay उन्हें सहेजता नहीं है।',
      },
      submitForm: {
        // TODO: translate - draft translation, needs native review.
        question: 'क्या मैं JanSahay के माध्यम से फ़ॉर्म भर सकता हूँ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'नहीं। JanSahay कोई फ़ॉर्म या संपर्क फ़ॉर्म स्वीकार नहीं करता। यह केवल दर्ज जानकारी और आधिकारिक स्रोतों के लिंक दिखाता है। आगे बढ़ने के लिए योजना पृष्ठ पर दिए आधिकारिक स्रोत का उपयोग करें।',
      },
      infoFinal: {
        // TODO: translate - draft translation, needs native review.
        question: 'क्या योजना की जानकारी अंतिम है?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'नहीं। सभी दर्ज योजनाएँ मसौदा के रूप में चिह्नित हैं। विवरण अधूरे या पुराने हो सकते हैं। किसी भी जानकारी पर भरोसा करने से पहले योजना पृष्ठ पर दिए आधिकारिक स्रोत को ज़रूर देखें।',
      },
      languagesThemes: {
        // TODO: translate - draft translation, needs native review.
        question: 'कौन सी भाषाएँ और थीम उपलब्ध हैं?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'इंटरफ़ेस अंग्रेज़ी, हिंदी, कन्नड़, तमिल और तेलुगु में उपलब्ध है। आप सेटिंग्स में लाइट, इवनिंग या डार्क चुन सकते हैं।',
      },
    },
  },
  footer: {
    // TODO: translate - draft translation, needs native review.
    navLabel: 'फुटर',
    // TODO: translate - draft translation, needs native review.
    privacy: 'गोपनीयता नीति',
    // TODO: translate - draft translation, needs native review.
    terms: 'नियम और शर्तें',
    // TODO: translate - draft translation, needs native review.
    about: 'परिचय',
    // TODO: translate - draft translation, needs native review.
    contact: 'संपर्क करें',
    disclaimer: 'Independent student project. Not a government website.',
  },
  schemeDetail: {
    officialSource: 'आधिकारिक स्रोत',
    officialSourceLabel:
      '{scheme} के लिए आधिकारिक स्रोत (नई टैब में खुलता है)',
    pdfPanelHeading: 'इस योजना को PDF के रूप में सहेजें',
    savePdf: 'PDF के रूप में सहेजें',
  },
  match: {
    title: 'मेरे लिए योजनाएँ खोजें',
    listingIntro:
      'Answer a few optional questions to compare your answers with the recorded draft rules.',
    backToSchemes: '← योजनाओं पर वापस जाएँ',
    loadingQuestions: 'प्रश्न लोड हो रहे हैं…',
    questionsErrorHeading: 'प्रश्न लोड नहीं हो सके।',
    retry: 'फिर से कोशिश करें',
    formIntro: 'Answer any questions you can. Every question is optional.',
    formNote: 'Your answers are not saved.',
    notAnsweredOption: 'उत्तर नहीं दिया गया',
    questionOfTotal: 'कुल {total} में से प्रश्न {current}',
    requiredHint: '* आवश्यक',
    placeholderMoney: 'उदाहरण के लिए, 250000',
    placeholderNumber: 'केवल संख्याएँ',
    submit: 'See recorded draft rules',
    submitting: 'जाँच हो रही है…',
    searchingMessage: 'आपके लिए योजनाएँ खोजी जा रही हैं…',
    next: 'आगे',
    back: 'पीछे',
    changePage: 'बदलें',
    seeResults: 'परिणाम देखें',
    commonQuestions: 'सामान्य प्रश्न',
    categoryQuestions: 'श्रेणी के प्रश्न',
    reviewHeading: 'अपने उत्तरों की समीक्षा करें',
    reviewNote: 'परिणाम देखने से पहले अपने उत्तर जाँचें। कुछ भी सहेजा नहीं जाता।',
    noQuestionsHere: 'यहाँ कोई प्रश्न दर्ज नहीं है।',
    filterUnavailable:
      'श्रेणी फ़िल्टर लागू नहीं हो सका, इसलिए सभी दर्ज ड्राफ़्ट कार्यक्रम दिखाए जा रहे हैं।',
    resultsHeading: 'परिणाम',
    unansweredHeading: 'स्पष्ट परिणाम के लिए इनका उत्तर दें',
    noResults: 'अभी कोई कार्यक्रम दर्ज नहीं है।',
    exploreScheme: 'योजना देखें',
    // TODO: translate — draft translation, needs native review.
    explore: 'देखें',
    // TODO: translate — draft translation, needs native review.
    exploreMore: 'और देखें',
    // TODO: translate — draft translation, needs native review.
    viewSchemePage: 'पूरा योजना पृष्ठ देखें',
    showNonMatching: 'मेल न खाने वाली योजनाएँ देखें',
    hideNonMatching: 'मेल न खाने वाली योजनाएँ छिपाएँ',
    rulesHeading: 'जाँचे गए दर्ज ड्राफ़्ट नियम',
    readMore: 'और पढ़ें',
    showLess: 'कम दिखाएँ',
    cardNote: 'अन्य आधिकारिक शर्तें यहाँ नहीं देखी जाती हैं।',
    outcomeGroups: {
      matches: 'दर्ज ड्राफ़्ट नियमों से मेल खाते कार्यक्रम',
      unknown: 'पर्याप्त जानकारी नहीं',
      does_not_match: 'दर्ज ड्राफ़्ट नियमों से मेल नहीं खाते कार्यक्रम',
    },
    status: {
      // TODO: translate — draft translation, needs native review.
      potentiallyEligible: 'संभावित रूप से पात्र',
      // TODO: translate — draft translation, needs native review.
      notEligible: 'पात्र नहीं',
      // TODO: translate — draft translation, needs native review.
      moreInformationNeeded: 'अधिक जानकारी चाहिए',
    },
    ruleStatus: {
      satisfied: 'शर्त पूरी हुई',
      not_satisfied: 'शर्त पूरी नहीं हुई',
      needs_verification: 'जाँच आवश्यक',
      not_applicable: 'आपके उत्तरों से संबंधित नहीं',
      excluded: 'Excluded by this condition',
      clear: 'Condition passed',
    },
    tags: {
      mandatory: 'अनिवार्य',
      exclusion: 'बहिष्करण',
    },
    errors: {
      genderRequired: 'कृपया अपना लिंग चुनें।',
      ageRequired: 'कृपया अपनी आयु दर्ज करें।',
      numberFormat: 'संख्या में केवल अंक लिखें।',
      numberTooLarge: 'छोटी संख्या लिखें।',
      optionRequired: 'सूची में दिए विकल्पों में से एक चुनें।',
      genericField: 'कृपया इस उत्तर को जाँचें।',
      submitForm: 'कृपया अपने उत्तर जाँचें।',
    },
  },
}

// Draft translation, needs native review.
const kn: Dictionary = {
  intro: {
    line1: 'JanSahay',
    line2: 'ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಗೆ ಹೊಂದಬಹುದಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ.',
  },
  gate: {
    title: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    hint: 'ಹೊಸ ಸೆಷನ್‌ನಲ್ಲಿ ಇದನ್ನು ಮತ್ತೆ ಆಯ್ಕೆಮಾಡಬಹುದು.',
  },
  theme: {
    // TODO: translate - draft translation, needs native review.
    groupLabel: 'ಥೀಮ್',
    // TODO: translate - draft translation, needs native review.
    light: 'ತಿಳಿ',
    // TODO: translate - draft translation, needs native review.
    evening: 'ಸಂಜೆ',
    // TODO: translate - draft translation, needs native review.
    dark: 'ಗಾಢ',
    // TODO: translate - draft translation, needs native review.
    nextLabel: 'ಥೀಮ್ {theme} ಗೆ ಬದಲಿಸಿ',
    logo: {
      // TODO: translate - draft translation, needs native review.
      light: 'ಸೂರ್ಯ',
      // TODO: translate - draft translation, needs native review.
      evening: 'ಸೂರ್ಯಾಸ್ತ',
      // TODO: translate - draft translation, needs native review.
      dark: 'ಚಂದ್ರ',
    },
  },
  menu: {
    menu: 'ಮೆನು',
    mainMenu: 'ಮುಖ್ಯ ಮೆನು',
    home: 'ಮುಖಪುಟ',
    allSchemes: 'ಎಲ್ಲಾ ಯೋಜನೆಗಳು',
    findSchemes: 'ನನಗಾಗಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    language: 'ಭಾಷೆ',
    close: 'ಮುಚ್ಚಿ',
    // TODO: translate - draft translation, needs native review.
    faqs: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು',
    // TODO: translate - draft translation, needs native review.
    contactUs: 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ',
    // TODO: translate - draft translation, needs native review.
    helpTitle: 'ಸಹಾಯ',
    // TODO: translate - draft translation, needs native review.
    helpStep1:
      'ಒಂದು ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು "ನನಗಾಗಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ" ತೆರೆಯಿರಿ.',
    // TODO: translate - draft translation, needs native review.
    helpStep2: 'ನಿಮಗೆ ಆರಾಮವಾದ ಐಚ್ಛಿಕ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.',
    // TODO: translate - draft translation, needs native review.
    helpStep3:
      'ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ ಮತ್ತು ಮುಂದುವರಿಯುವ ಮೊದಲು ಅಧಿಕೃತ ಮೂಲವನ್ನು ಪರಿಶೀಲಿಸಿ.',
  },
  landing: {
    heading: 'ನೀವು ಏನನ್ನು ಹುಡುಕಲು ಬಯಸುತ್ತೀರಿ?',
    schemesTitle: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    schemesBody:
      'ಒಂದು ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ನಂತರ ಕೆಲವು ಐಚ್ಛಿಕ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.',
    categoryLabel: 'ವರ್ಗ',
    categoryPlaceholder: 'ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    categories: {
      education: 'ಶಿಕ್ಷಣ',
      agriculture: 'ಕೃಷಿ',
      business: 'ವ್ಯಾಪಾರ',
    },
    continueLabel: 'ಮುಂದುವರಿಸಿ',
    comingSoonBadge: 'ಶೀಘ್ರದಲ್ಲಿ ಬರಲಿದೆ',
    comingSoonTitle: 'ಮರುಬಳಕೆ ಮತ್ತು ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳು',
    comingSoonBody:
      'ಮರುಬಳಕೆ ಸಹಾಯ, ಕಸ ಸುಡುವ ದೂರುಗಳು ಮತ್ತು ಕಸ ವಾಹನ ಮಾಹಿತಿ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.',
    englishNote:
      'ಯೋಜನೆಗಳ ಹೆಸರುಗಳು, ನಿಯಮಗಳು ಮತ್ತು ಮೂಲಗಳನ್ನು ದಾಖಲಾದಂತೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ. ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.',
    categoryError: 'ವರ್ಗವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    loading: 'ವರ್ಗಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…',
    // TODO: translate - draft translation, needs native review.
    retryLabel: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    // TODO: translate — draft translation, needs native review.
    typewriterPhrases: ['ಯೋಜನೆಗಳು', 'ಶಿಕ್ಷಣ', 'ಕೃಷಿ', 'ವ್ಯಾಪಾರ'],
    featured: {
      'pm-kisan': {
        label: 'PM-KISAN',
        alt: 'ಸೂರ್ಯೋದಯದಲ್ಲಿ ತರಕಾರಿ ಹೊಲಕ್ಕೆ ನೀರು ಹಾಕುತ್ತಿರುವ ರೈತ.',
      },
      'pm-mudra-yojana': {
        label: 'Pradhan Mantri MUDRA Yojana',
        alt: 'ಸಣ್ಣ ಕಾರ್ಯಾಗಾರದಲ್ಲಿ ಹೊಲಿಗೆ ಯಂತ್ರದಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಿರುವ ದರ್ಜಿ.',
      },
      'pm-vidyalaxmi': {
        label: 'PM-Vidyalaxmi',
        alt: 'ಆವರಣದಲ್ಲಿ ಪುಸ್ತಕಗಳನ್ನು ಹಿಡಿದು ಟೋಪಿ ಮತ್ತು ಗೌನ್ ಧರಿಸಿದ ವಿಶ್ವವಿದ್ಯಾಲಯ ಪದವೀಧರ.',
      },
      'pm-svanidhi': {
        label: 'PM SVANidhi',
        alt: 'ರಸ್ತೆ ಬದಿಯ ಆಹಾರ ಗಾಡಿಯಲ್ಲಿ ಅಡುಗೆ ಮಾಡುತ್ತಿರುವ ಬೀದಿ ವ್ಯಾಪಾರಿ.',
      },
      'pm-vishwakarma': {
        label: 'PM Vishwakarma',
        alt: 'ತಗ್ಗು ಕೆಲಸದ ಮೇಜಿನ ಮೇಲೆ ಮರವನ್ನು ಕೆತ್ತುತ್ತಿರುವ ಕುಶಲಕರ್ಮಿ.',
      },
    },
    carousel: {
      restingHeading: 'ನೀವು ಹುಡುಕುತ್ತಿರುವುದು',
      eyebrow: 'ಜನಪ್ರಿಯ ಯೋಜನೆಗಳು',
      heading: 'ವಿಶೇಷ ಯೋಜನೆಗಳು',
    },
    faq: {
      // TODO: translate - draft translation, needs native review.
      heading: 'ಸಾಮಾನ್ಯವಾಗಿ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು',
      whatIs: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay ಎಂದರೇನು?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'JanSahay ಒಂದು ಸ್ವತಂತ್ರ ವಿದ್ಯಾರ್ಥಿ ಮಿನಿ-ಪ್ರಾಜೆಕ್ಟ್ ಆಗಿದ್ದು, ನಿಮ್ಮ ಅಗತ್ಯಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಸರ್ಕಾರಿ ಆರ್ಥಿಕ ಸಹಾಯ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಇದು ದಾಖಲಾದ ಯೋಜನೆ ಮಾಹಿತಿಯನ್ನು ತೋರಿಸುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಡ್ರಾಫ್ಟ್ ನಿಯಮಗಳೊಂದಿಗೆ ಹೋಲಿಸುತ್ತದೆ.',
      },
      government: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಆಗಿದೆಯೇ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಲ್ಲ. JanSahay ಒಂದು ಸ್ವತಂತ್ರ ವಿದ್ಯಾರ್ಥಿ ಮಿನಿ-ಪ್ರಾಜೆಕ್ಟ್. ಇದು ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಅಲ್ಲ.',
      },
      matchMeaning: {
        // TODO: translate - draft translation, needs native review.
        question: 'ಮ್ಯಾಚ್ ಎಂದರೆ ನನಗೆ ಪ್ರಯೋಜನ ಸಿಗುತ್ತದೆ ಎಂದರ್ಥವೇ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಲ್ಲ. ಮ್ಯಾಚ್ ಎಂದರೆ ನಿಮ್ಮ ಉತ್ತರಗಳು ಆ ಯೋಜನೆಯ ದಾಖಲಾದ ಡ್ರಾಫ್ಟ್ ನಿಯಮಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ ಎಂದು ಮಾತ್ರ. ಇದು ಒಪ್ಪಿಗೆ ಅಥವಾ ಪ್ರಯೋಜನದ ಭರವಸೆ ಅಲ್ಲ. ಅಂತಿಮ ನಿರ್ಧಾರ ಜಾರಿಗೊಳಿಸುವ ಪ್ರಾಧಿಕಾರದಲ್ಲಿರುತ್ತದೆ.',
      },
      answerAll: {
        // TODO: translate - draft translation, needs native review.
        question: 'ನಾನು ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಬೇಕೇ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಲ್ಲ. ಪ್ರತಿ ಪ್ರಶ್ನೆಯೂ ಐಚ್ಛಿಕ. ನೀವು ಒಂದು ಪ್ರಶ್ನೆಯನ್ನು ಬಿಟ್ಟರೆ, ಅದನ್ನು ಅವಲಂಬಿಸಿರುವ ಯೋಜನೆಗಳು ಮ್ಯಾಚ್ ಬದಲು "ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕು" ಎಂದು ತೋರಿಸುತ್ತವೆ.',
      },
      saved: {
        // TODO: translate - draft translation, needs native review.
        question: 'ನನ್ನ ಉತ್ತರಗಳನ್ನು ಉಳಿಸಲಾಗುತ್ತದೆಯೇ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಲ್ಲ. ನೀವು ಪುಟವನ್ನು ಬಳಸುವವರೆಗೆ ನಿಮ್ಮ ಉತ್ತರಗಳು ಈ ಬ್ರೌಸರ್ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇರುತ್ತವೆ. ಡ್ರಾಫ್ಟ್ ನಿಯಮಗಳೊಂದಿಗೆ ಹೋಲಿಸಲು ಅವುಗಳನ್ನು APIಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ ಮತ್ತು JanSahay ಅವುಗಳನ್ನು ಖಾತೆಯಲ್ಲಿ ಅಥವಾ ಬೇರೆಡೆ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.',
      },
      location: {
        // TODO: translate - draft translation, needs native review.
        question: 'ಬ್ಯಾಂಕ್ ಹುಡುಕಾಟಕ್ಕೆ ನನ್ನ ಸ್ಥಳ ಏಕೆ ಬೇಕು?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಬ್ಯಾಂಕ್ ಹುಡುಕಾಟವು ಯೋಜನೆಯ ಅಧಿಕೃತ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಬ್ಯಾಂಕ್‌ಗಳ ಹತ್ತಿರದ ಶಾಖೆಗಳನ್ನು OpenStreetMapನಲ್ಲಿ ಹುಡುಕಲು ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಬಳಸುತ್ತದೆ. ನೀವು ಬ್ಯಾಂಕ್ ಹುಡುಕಾಟ ಬಟನ್ ಆಯ್ಕೆಮಾಡಿದಾಗ ನಿಮ್ಮ ಬ್ರೌಸರ್ ಅನುಮತಿ ಕೇಳುತ್ತದೆ, ಮತ್ತು ನಿಮ್ಮ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಆ ಹುಡುಕಾಟಕ್ಕಾಗಿ ಮಾತ್ರ ಬ್ಯಾಕೆಂಡ್ ಮತ್ತು OpenStreetMap Overpass ಸೇವೆಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. JanSahay ಅವುಗಳನ್ನು ಉಳಿಸುವುದಿಲ್ಲ.',
      },
      submitForm: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay ಮೂಲಕ ನಾನು ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಬಹುದೇ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಲ್ಲ. JanSahay ಯಾವುದೇ ಫಾರ್ಮ್ ಸಲ್ಲಿಕೆಗಳನ್ನು ಸ್ವೀಕರಿಸುವುದಿಲ್ಲ ಅಥವಾ ಸಂಪರ್ಕ ಫಾರ್ಮ್ ಒದಗಿಸುವುದಿಲ್ಲ. ಇದು ದಾಖಲಾದ ಮಾಹಿತಿ ಮತ್ತು ಅಧಿಕೃತ ಮೂಲಗಳ ಲಿಂಕ್‌ಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ. ಮುಂದುವರಿಯಲು ಯೋಜನೆ ಪುಟದಲ್ಲಿ ತೋರಿಸಿದ ಅಧಿಕೃತ ಮೂಲವನ್ನು ಬಳಸಿ.',
      },
      infoFinal: {
        // TODO: translate - draft translation, needs native review.
        question: 'ಯೋಜನೆ ಮಾಹಿತಿ ಅಂತಿಮವೇ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಲ್ಲ. ಎಲ್ಲಾ ದಾಖಲಾದ ಯೋಜನೆಗಳನ್ನು ಡ್ರಾಫ್ಟ್ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ. ವಿವರಗಳು ಅಪೂರ್ಣವಾಗಿರಬಹುದು ಅಥವಾ ಹಳೆಯದಾಗಿರಬಹುದು. ಯಾವುದೇ ಮಾಹಿತಿಯನ್ನು ಅವಲಂಬಿಸುವ ಮೊದಲು ಯೋಜನೆ ಪುಟದಲ್ಲಿ ಲಿಂಕ್ ಮಾಡಿದ ಅಧಿಕೃತ ಮೂಲವನ್ನು ಯಾವಾಗಲೂ ಪರಿಶೀಲಿಸಿ.',
      },
      languagesThemes: {
        // TODO: translate - draft translation, needs native review.
        question: 'ಯಾವ ಭಾಷೆಗಳು ಮತ್ತು ಥೀಮ್‌ಗಳು ಲಭ್ಯವಿವೆ?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ಇಂಟರ್‌ಫೇಸ್ ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ, ಕನ್ನಡ, ತಮಿಳು ಮತ್ತು ತೆಲುಗಿನಲ್ಲಿ ಲಭ್ಯವಿದೆ. ನೀವು ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ತಿಳಿ, ಸಂಜೆ ಅಥವಾ ಗಾಢ ಥೀಮ್ ಆಯ್ಕೆಮಾಡಬಹುದು.',
      },
    },
  },
  footer: {
    // TODO: translate - draft translation, needs native review.
    navLabel: 'ಫೂಟರ್',
    // TODO: translate - draft translation, needs native review.
    privacy: 'ಗೌಪ್ಯತಾ ನೀತಿ',
    // TODO: translate - draft translation, needs native review.
    terms: 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು',
    // TODO: translate - draft translation, needs native review.
    about: 'ನಮ್ಮ ಬಗ್ಗೆ',
    // TODO: translate - draft translation, needs native review.
    contact: 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ',
    disclaimer: 'Independent student project. Not a government website.',
  },
  schemeDetail: {
    officialSource: 'ಅಧಿಕೃತ ಮೂಲ',
    officialSourceLabel:
      '{scheme} ನ ಅಧಿಕೃತ ಮೂಲ (ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ)',
    pdfPanelHeading: 'ಈ ಯೋಜನೆಯನ್ನು PDF ಆಗಿ ಉಳಿಸಿ',
    savePdf: 'PDF ಆಗಿ ಉಳಿಸಿ',
  },
  match: {
    title: 'ನನಗಾಗಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ',
    listingIntro:
      'Answer a few optional questions to compare your answers with the recorded draft rules.',
    backToSchemes: '← ಯೋಜನೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    loadingQuestions: 'ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ…',
    questionsErrorHeading: 'ಪ್ರಶ್ನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    formIntro: 'Answer any questions you can. Every question is optional.',
    formNote: 'Your answers are not saved.',
    notAnsweredOption: 'ಉತ್ತರ ನೀಡಿಲ್ಲ',
    questionOfTotal: 'ಒಟ್ಟು {total} ರಲ್ಲಿ ಪ್ರಶ್ನೆ {current}',
    requiredHint: '* ಅಗತ್ಯವಿದೆ',
    placeholderMoney: 'ಉದಾಹರಣೆಗೆ, 250000',
    placeholderNumber: 'ಸಂಖ್ಯೆಗಳು ಮಾತ್ರ',
    submit: 'See recorded draft rules',
    submitting: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',
    searchingMessage: 'ನಿಮಗಾಗಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…',
    next: 'ಮುಂದೆ',
    back: 'ಹಿಂದೆ',
    changePage: 'ಬದಲಿಸಿ',
    seeResults: 'ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ',
    commonQuestions: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು',
    categoryQuestions: 'ವರ್ಗದ ಪ್ರಶ್ನೆಗಳು',
    reviewHeading: 'ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    reviewNote:
      'ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡುವ ಮೊದಲು ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ಏನನ್ನೂ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
    noQuestionsHere: 'ಇಲ್ಲಿ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
    filterUnavailable:
      'ವರ್ಗ ಫಿಲ್ಟರ್ ಅನ್ನು ಅನ್ವಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಎಲ್ಲಾ ದಾಖಲಾದ ಡ್ರಾಫ್ಟ್ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
    resultsHeading: 'ಫಲಿತಾಂಶಗಳು',
    unansweredHeading: 'ಸ್ಪಷ್ಟ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಇವುಗಳಿಗೆ ಉತ್ತರಿಸಿ',
    noResults: 'ಇನ್ನೂ ಯಾವುದೇ ಕಾರ್ಯಕ್ರಮಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
    exploreScheme: 'ಯೋಜನೆ ನೋಡಿ',
    // TODO: translate — draft translation, needs native review.
    explore: 'ನೋಡಿ',
    // TODO: translate — draft translation, needs native review.
    exploreMore: 'ಇನ್ನಷ್ಟು ನೋಡಿ',
    // TODO: translate — draft translation, needs native review.
    viewSchemePage: 'ಪೂರ್ಣ ಯೋಜನೆ ಪುಟವನ್ನು ನೋಡಿ',
    showNonMatching: 'ಹೊಂದದ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ',
    hideNonMatching: 'ಹೊಂದದ ಯೋಜನೆಗಳನ್ನು ಮರೆಮಾಡಿ',
    rulesHeading: 'ಪರಿಶೀಲಿಸಿದ ದಾಖಲಾದ ಡ್ರಾಫ್ಟ್ ನಿಯಮಗಳು',
    readMore: 'ಇನ್ನಷ್ಟು ಓದಿ',
    showLess: 'ಕಡಿಮೆ ತೋರಿಸಿ',
    cardNote: 'ಇತರ ಅಧಿಕೃತ ಷರತ್ತುಗಳನ್ನು ಇಲ್ಲಿ ಪರಿಶೀಲಿಸುವುದಿಲ್ಲ.',
    outcomeGroups: {
      matches: 'ದಾಖಲಾದ ಡ್ರಾಫ್ಟ್ ನಿಯಮಗಳಿಗೆ ಹೊಂದುವ ಕಾರ್ಯಕ್ರಮಗಳು',
      unknown: 'ಸಾಕಷ್ಟು ಮಾಹಿತಿ ಇಲ್ಲ',
      does_not_match: 'ದಾಖಲಾದ ಡ್ರಾಫ್ಟ್ ನಿಯಮಗಳಿಗೆ ಹೊಂದದ ಕಾರ್ಯಕ್ರಮಗಳು',
    },
    status: {
      // TODO: translate — draft translation, needs native review.
      potentiallyEligible: 'ಸಂಭಾವ್ಯವಾಗಿ ಅರ್ಹ',
      // TODO: translate — draft translation, needs native review.
      notEligible: 'ಅರ್ಹರಲ್ಲ',
      // TODO: translate — draft translation, needs native review.
      moreInformationNeeded: 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕು',
    },
    ruleStatus: {
      satisfied: 'ಷರತ್ತು ಪೂರೈಸಿದೆ',
      not_satisfied: 'ಷರತ್ತು ಪೂರೈಸಿಲ್ಲ',
      needs_verification: 'ಪರಿಶೀಲನೆ ಬೇಕು',
      not_applicable: 'ನಿಮ್ಮ ಉತ್ತರಗಳಿಗೆ ಸಂಬಂಧಿಸಿಲ್ಲ',
      excluded: 'Excluded by this condition',
      clear: 'Condition passed',
    },
    tags: {
      mandatory: 'ಕಡ್ಡಾಯ',
      exclusion: 'ಹೊರಗಿಡುವಿಕೆ',
    },
    errors: {
      genderRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಲಿಂಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      ageRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ.',
      numberFormat: 'ಸಂಖ್ಯೆಯಲ್ಲಿ ಅಂಕಿಗಳನ್ನು ಮಾತ್ರ ಬರೆಯಿರಿ.',
      numberTooLarge: 'ಚಿಕ್ಕ ಸಂಖ್ಯೆಯನ್ನು ಬರೆಯಿರಿ.',
      optionRequired: 'ಪಟ್ಟಿಯಲ್ಲಿರುವ ಆಯ್ಕೆಗಳಲ್ಲಿ ಒಂದನ್ನು ಆರಿಸಿ.',
      genericField: 'ಈ ಉತ್ತರವನ್ನು ಪರಿಶೀಲಿಸಿ.',
      submitForm: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    },
  },
}

// Draft translation, needs native review.
const ta: Dictionary = {
  intro: {
    line1: 'JanSahay',
    line2: 'உங்கள் நிலைமைக்கு பொருந்தக்கூடிய அரசு திட்டங்களைத் தேடுங்கள்.',
  },
  gate: {
    title: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    hint: 'புதிய அமர்வில் இதை மீண்டும் தேர்ந்தெடுக்கலாம்.',
  },
  theme: {
    // TODO: translate - draft translation, needs native review.
    groupLabel: 'தோற்றம்',
    // TODO: translate - draft translation, needs native review.
    light: 'வெளிச்சம்',
    // TODO: translate - draft translation, needs native review.
    evening: 'மாலை',
    // TODO: translate - draft translation, needs native review.
    dark: 'இருள்',
    // TODO: translate - draft translation, needs native review.
    nextLabel: 'தோற்றம் {theme}க்கு மாற்று',
    logo: {
      // TODO: translate - draft translation, needs native review.
      light: 'சூரியன்',
      // TODO: translate - draft translation, needs native review.
      evening: 'சூரிய அஸ்தமனம்',
      // TODO: translate - draft translation, needs native review.
      dark: 'நிலா',
    },
  },
  menu: {
    menu: 'மெனு',
    mainMenu: 'முதன்மை மெனு',
    home: 'முகப்பு',
    allSchemes: 'அனைத்து திட்டங்கள்',
    findSchemes: 'எனக்கான திட்டங்களைத் தேடுங்கள்',
    settings: 'அமைப்புகள்',
    language: 'மொழி',
    close: 'மூடு',
    // TODO: translate - draft translation, needs native review.
    faqs: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
    // TODO: translate - draft translation, needs native review.
    contactUs: 'எங்களைத் தொடர்பு கொள்ள',
    // TODO: translate - draft translation, needs native review.
    helpTitle: 'உதவி',
    // TODO: translate - draft translation, needs native review.
    helpStep1:
      'ஒரு வகையைத் தேர்ந்தெடுத்து "எனக்கான திட்டங்களைத் தேடுங்கள்" என்பதைத் திறக்கவும்.',
    // TODO: translate - draft translation, needs native review.
    helpStep2: 'உங்களுக்கு வசதியான விருப்பக் கேள்விகளுக்குப் பதிலளிக்கவும்.',
    // TODO: translate - draft translation, needs native review.
    helpStep3:
      'முடிவுகளைப் பாருங்கள், தொடர்வதற்கு முன் அதிகாரப்பூர்வ ஆதாரத்தைச் சரிபார்க்கவும்.',
  },
  landing: {
    heading: 'நீங்கள் எதைத் தேட விரும்புகிறீர்கள்?',
    schemesTitle: 'அரசு திட்டங்கள்',
    schemesBody:
      'ஒரு வகையைத் தேர்ந்தெடுத்து, சில விருப்பக் கேள்விகளுக்குப் பதிலளிக்கவும்.',
    categoryLabel: 'வகை',
    categoryPlaceholder: 'வகையைத் தேர்ந்தெடுக்கவும்',
    categories: {
      education: 'கல்வி',
      agriculture: 'வேளாண்மை',
      business: 'வணிகம்',
    },
    continueLabel: 'தொடரவும்',
    comingSoonBadge: 'விரைவில்',
    comingSoonTitle: 'மறுசுழற்சி மற்றும் குடிமைப் பிரச்சினைகள்',
    comingSoonBody:
      'மறுசுழற்சி உதவி, குப்பை எரிப்பு புகார்கள் மற்றும் குப்பை வாகனத் தகவல் இன்னும் கிடைக்கவில்லை.',
    englishNote:
      'திட்டப் பெயர்கள், விதிகள் மற்றும் ஆதாரங்கள் பதிவு செய்தபடி ஆங்கிலத்தில் காட்டப்படும். கேள்விகள் மற்றும் தேர்வுகள் உங்கள் மொழியில் காட்டப்படும்.',
    categoryError: 'வகையை ஏற்ற முடியவில்லை. மீண்டும் முயலவும்.',
    loading: 'வகைகள் ஏற்றப்படுகின்றன…',
    // TODO: translate - draft translation, needs native review.
    retryLabel: 'மீண்டும் முயலவும்',
    // TODO: translate — draft translation, needs native review.
    typewriterPhrases: ['திட்டங்கள்', 'கல்வி', 'வேளாண்மை', 'வணிகம்'],
    featured: {
      'pm-kisan': {
        label: 'PM-KISAN',
        alt: 'சூரிய உதயத்தில் காய்கறி வயலுக்கு நீர் ஊற்றும் விவசாயி.',
      },
      'pm-mudra-yojana': {
        label: 'Pradhan Mantri MUDRA Yojana',
        alt: 'சிறிய பணிமனையில் தையல் இயந்திரத்தில் வேலை செய்யும் தையல்காரர்.',
      },
      'pm-vidyalaxmi': {
        label: 'PM-Vidyalaxmi',
        alt: 'வளாகத்தில் புத்தகங்களை ஏந்தி தொப்பி மற்றும் அங்கி அணிந்த பல்கலைக்கழக பட்டதாரி.',
      },
      'pm-svanidhi': {
        label: 'PM SVANidhi',
        alt: 'சாலையோர உணவு வண்டியில் சமைக்கும் தெரு வியாபாரி.',
      },
      'pm-vishwakarma': {
        label: 'PM Vishwakarma',
        alt: 'தாழ்ந்த வேலை மேசையில் மரம் செதுக்கும் கைவினைஞர்.',
      },
    },
    carousel: {
      restingHeading: 'நீங்கள் தேடுவது',
      eyebrow: 'பிரபலமான திட்டங்கள்',
      heading: 'சிறப்புத் திட்டங்கள்',
    },
    faq: {
      // TODO: translate - draft translation, needs native review.
      heading: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
      whatIs: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay என்றால் என்ன?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'JanSahay ஒரு சுயேச்சை மாணவர் மினி-திட்டம் ஆகும்; இது உங்கள் தேவைக்கேற்ப அரசு நிதி உதவித் திட்டங்களை ஆராய உதவுகிறது. இது பதிவு செய்யப்பட்ட திட்டத் தகவலைக் காட்டி, உங்கள் பதில்களை வரைவு விதிகளுடன் ஒப்பிடுகிறது.',
      },
      government: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay அரசு இணையதளமா?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இல்லை. JanSahay ஒரு சுயேச்சை மாணவர் மினி-திட்டம். இது அரசு இணையதளம் அல்ல.',
      },
      matchMeaning: {
        // TODO: translate - draft translation, needs native review.
        question: 'பொருத்தம் என்பது எனக்கு நன்மை கிடைக்கும் என்று பொருளா?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இல்லை. பொருத்தம் என்பது உங்கள் பதில்கள் அந்தத் திட்டத்தின் பதிவு செய்யப்பட்ட வரைவு விதிகளுடன் பொருந்துகின்றன என்பதை மட்டுமே குறிக்கிறது. இது ஒப்பந்தம் அல்லது நன்மைக்கான உறுதி அல்ல. இறுதி முடிவு செயல்படுத்தும் அதிகாரத்திடம் உள்ளது.',
      },
      answerAll: {
        // TODO: translate - draft translation, needs native review.
        question: 'எல்லாக் கேள்விகளுக்கும் பதிலளிக்க வேண்டுமா?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இல்லை. ஒவ்வொரு கேள்வியும் விருப்பமானது. ஒரு கேள்வியைத் தவிர்த்தால், அதைச் சார்ந்த திட்டங்கள் பொருத்தத்திற்குப் பதிலாக "மேலும் தகவல் தேவை" எனக் காட்டும்.',
      },
      saved: {
        // TODO: translate - draft translation, needs native review.
        question: 'என் பதில்கள் சேமிக்கப்படுமா?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இல்லை. நீங்கள் பக்கத்தைப் பயன்படுத்தும் வரை உங்கள் பதில்கள் இந்த உலாவி தாவலில் மட்டுமே இருக்கும். வரைவு விதிகளுடன் ஒப்பிட அவை APIக்கு அனுப்பப்படும்; JanSahay அவற்றைக் கணக்கிலோ வேறெங்கும் சேமிக்காது.',
      },
      location: {
        // TODO: translate - draft translation, needs native review.
        question: 'வங்கி தேடலுக்கு என் இருப்பிடம் ஏன் தேவை?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'வங்கி தேடல் திட்டத்தின் அதிகாரப்பூர்வ பட்டியலில் உள்ள வங்கிகளின் அருகிலுள்ள கிளைகளை OpenStreetMapவில் தேட உங்கள் இருப்பிடத்தைப் பயன்படுத்துகிறது. நீங்கள் வங்கி தேடல் பொத்தானைத் தேர்ந்தெடுக்கும்போது உங்கள் உலாவி அனுமதி கேட்கும், உங்கள் ஆயக் குறியீடுகள் அந்தத் தேடலுக்காக மட்டுமே பின்தளம் மற்றும் OpenStreetMap Overpass சேவைக்கு அனுப்பப்படும். JanSahay அவற்றைச் சேமிக்காது.',
      },
      submitForm: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay வழியாக படிவத்தை நிரப்பலாமா?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இல்லை. JanSahay எந்தப் படிவச் சமர்ப்பிப்பையும் ஏற்காது, தொடர்புப் படிவத்தையும் வழங்காது. இது பதிவு செய்யப்பட்ட தகவலையும் அதிகாரப்பூர்வ ஆதாரங்களுக்கான இணைப்புகளையும் மட்டுமே காட்டுகிறது. தொடர திட்டப் பக்கத்தில் காட்டப்பட்ட அதிகாரப்பூர்வ ஆதாரத்தைப் பயன்படுத்தவும்.',
      },
      infoFinal: {
        // TODO: translate - draft translation, needs native review.
        question: 'திட்டத் தகவல் இறுதியானதா?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இல்லை. பதிவு செய்யப்பட்ட அனைத்து திட்டங்களும் வரைவு எனக் குறிக்கப்பட்டுள்ளன. விவரங்கள் முழுமையற்றதாகவோ பழையதாகவோ இருக்கலாம். எந்தத் தகவலையும் நம்புவதற்கு முன் திட்டப் பக்கத்தில் இணைக்கப்பட்ட அதிகாரப்பூர்வ ஆதாரத்தை எப்போதும் சரிபார்க்கவும்.',
      },
      languagesThemes: {
        // TODO: translate - draft translation, needs native review.
        question: 'எந்த மொழிகள் மற்றும் தோற்றங்கள் உள்ளன?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'இடைமுகம் ஆங்கிலம், இந்தி, கன்னடம், தமிழ் மற்றும் தெலுங்கில் கிடைக்கிறது. அமைப்புகளில் வெளிச்சம், மாலை அல்லது இருள் என்பதைத் தேர்ந்தெடுக்கலாம்.',
      },
    },
  },
  footer: {
    // TODO: translate - draft translation, needs native review.
    navLabel: 'அடிக்குறிப்பு',
    // TODO: translate - draft translation, needs native review.
    privacy: 'தனியுரிமைக் கொள்கை',
    // TODO: translate - draft translation, needs native review.
    terms: 'விதிமுறைகள் மற்றும் நிபந்தனைகள்',
    // TODO: translate - draft translation, needs native review.
    about: 'எங்களைப் பற்றி',
    // TODO: translate - draft translation, needs native review.
    contact: 'எங்களைத் தொடர்பு கொள்ள',
    disclaimer: 'Independent student project. Not a government website.',
  },
  schemeDetail: {
    officialSource: 'அதிகாரப்பூர்வ ஆதாரம்',
    officialSourceLabel:
      '{scheme} க்கான அதிகாரப்பூர்வ ஆதாரம் (புதிய தாவலில் திறக்கும்)',
    pdfPanelHeading: 'இந்தத் திட்டத்தை PDF ஆகச் சேமிக்கவும்',
    savePdf: 'PDF ஆகச் சேமிக்கவும்',
  },
  match: {
    title: 'எனக்கான திட்டங்களைத் தேடுங்கள்',
    listingIntro:
      'Answer a few optional questions to compare your answers with the recorded draft rules.',
    backToSchemes: '← திட்டங்களுக்குத் திரும்பு',
    loadingQuestions: 'கேள்விகள் ஏற்றப்படுகின்றன…',
    questionsErrorHeading: 'கேள்விகளை ஏற்ற முடியவில்லை.',
    retry: 'மீண்டும் முயலவும்',
    formIntro: 'Answer any questions you can. Every question is optional.',
    formNote: 'Your answers are not saved.',
    notAnsweredOption: 'பதில் அளிக்கவில்லை',
    questionOfTotal: 'மொத்தம் {total} இல் கேள்வி {current}',
    requiredHint: '* தேவை',
    placeholderMoney: 'எடுத்துக்காட்டாக, 250000',
    placeholderNumber: 'எண்கள் மட்டும்',
    submit: 'See recorded draft rules',
    submitting: 'சரிபார்க்கப்படுகிறது…',
    searchingMessage: 'உங்களுக்காக திட்டங்களைத் தேடுகிறோம்…',
    next: 'அடுத்து',
    back: 'பின்',
    changePage: 'மாற்று',
    seeResults: 'முடிவுகளைக் காண்க',
    commonQuestions: 'பொதுக் கேள்விகள்',
    categoryQuestions: 'வகைக் கேள்விகள்',
    reviewHeading: 'உங்கள் பதில்களை மதிப்பாய்வு செய்யுங்கள்',
    reviewNote:
      'முடிவுகளைப் பார்க்கும் முன் உங்கள் பதில்களைச் சரிபார்க்கவும். எதுவும் சேமிக்கப்படாது.',
    noQuestionsHere: 'இங்கு கேள்விகள் எதுவும் பதிவு செய்யப்படவில்லை.',
    filterUnavailable:
      'வகை வடிகட்டியைப் பயன்படுத்த முடியவில்லை, எனவே பதிவு செய்யப்பட்ட அனைத்து வரைவுத் திட்டங்களும் காட்டப்படுகின்றன.',
    resultsHeading: 'முடிவுகள்',
    unansweredHeading: 'தெளிவான முடிவுக்கு இவற்றுக்குப் பதிலளிக்கவும்',
    noResults: 'இன்னும் திட்டங்கள் எதுவும் பதிவு செய்யப்படவில்லை.',
    exploreScheme: 'திட்டத்தைப் பார்க்கவும்',
    // TODO: translate — draft translation, needs native review.
    explore: 'பார்க்கவும்',
    // TODO: translate — draft translation, needs native review.
    exploreMore: 'மேலும் பார்க்கவும்',
    // TODO: translate — draft translation, needs native review.
    viewSchemePage: 'முழு திட்டப் பக்கத்தைப் பார்க்கவும்',
    showNonMatching: 'பொருந்தாத திட்டங்களைப் பார்க்கவும்',
    hideNonMatching: 'பொருந்தாத திட்டங்களை மறைக்கவும்',
    rulesHeading: 'மதிப்பாய்வு செய்யப்பட்ட பதிவு வரைவு விதிகள்',
    readMore: 'மேலும் படிக்க',
    showLess: 'குறைவாகக் காட்டு',
    cardNote: 'மற்ற அதிகாரப்பூர்வ நிபந்தனைகள் இங்கு பார்க்கப்படுவதில்லை.',
    outcomeGroups: {
      matches: 'பதிவு செய்யப்பட்ட வரைவு விதிகளுடன் பொருந்தும் திட்டங்கள்',
      unknown: 'போதுமான தகவல் இல்லை',
      does_not_match: 'பதிவு செய்யப்பட்ட வரைவு விதிகளுடன் பொருந்தாத திட்டங்கள்',
    },
    status: {
      // TODO: translate — draft translation, needs native review.
      potentiallyEligible: 'தகுதியுடையவராக இருக்கலாம்',
      // TODO: translate — draft translation, needs native review.
      notEligible: 'தகுதி இல்லை',
      // TODO: translate — draft translation, needs native review.
      moreInformationNeeded: 'மேலும் தகவல் தேவை',
    },
    ruleStatus: {
      satisfied: 'நிபந்தனை நிறைவேறியது',
      not_satisfied: 'நிபந்தனை நிறைவேறவில்லை',
      needs_verification: 'மேலும் சரிபார்ப்பு தேவை',
      not_applicable: 'உங்கள் பதில்களுக்குத் தொடர்பில்லை',
      excluded: 'Excluded by this condition',
      clear: 'Condition passed',
    },
    tags: {
      mandatory: 'கட்டாயம்',
      exclusion: 'விலக்கு',
    },
    errors: {
      genderRequired: 'உங்கள் பாலினத்தைத் தேர்ந்தெடுக்கவும்.',
      ageRequired: 'உங்கள் வயதை உள்ளிடவும்.',
      numberFormat: 'எண்ணில் இலக்கங்களை மட்டும் உள்ளிடவும்.',
      numberTooLarge: 'சிறிய எண்ணை உள்ளிடவும்.',
      optionRequired: 'பட்டியலில் உள்ள விருப்பங்களில் ஒன்றைத் தேர்ந்தெடுக்கவும்.',
      genericField: 'இந்தப் பதிலைச் சரிபார்க்கவும்.',
      submitForm: 'உங்கள் பதில்களைச் சரிபார்க்கவும்.',
    },
  },
}

// Draft translation, needs native review.
const te: Dictionary = {
  intro: {
    line1: 'JanSahay',
    line2: 'మీ పరిస్థితికి సరిపోయే ప్రభుత్వ పథకాలను వెతకండి.',
  },
  gate: {
    title: 'మీ భాషను ఎంచుకోండి',
    hint: 'కొత్త సెషన్‌లో దీన్ని మళ్లీ ఎంచుకోవచ్చు.',
  },
  theme: {
    // TODO: translate - draft translation, needs native review.
    groupLabel: 'థీమ్',
    // TODO: translate - draft translation, needs native review.
    light: 'లేత',
    // TODO: translate - draft translation, needs native review.
    evening: 'సాయంత్రం',
    // TODO: translate - draft translation, needs native review.
    dark: 'గాఢ',
    // TODO: translate - draft translation, needs native review.
    nextLabel: 'థీమ్ {theme}కి మార్చండి',
    logo: {
      // TODO: translate - draft translation, needs native review.
      light: 'సూర్యుడు',
      // TODO: translate - draft translation, needs native review.
      evening: 'సూర్యాస్తమయం',
      // TODO: translate - draft translation, needs native review.
      dark: 'చంద్రుడు',
    },
  },
  menu: {
    menu: 'మెనూ',
    mainMenu: 'ప్రధాన మెనూ',
    home: 'హోమ్',
    allSchemes: 'అన్ని పథకాలు',
    findSchemes: 'నా కోసం పథకాలను వెతకండి',
    settings: 'సెట్టింగ్‌లు',
    language: 'భాష',
    close: 'మూసివేయి',
    // TODO: translate - draft translation, needs native review.
    faqs: 'తరచుగా అడిగే ప్రశ్నలు',
    // TODO: translate - draft translation, needs native review.
    contactUs: 'మమ్మల్ని సంప్రదించండి',
    // TODO: translate - draft translation, needs native review.
    helpTitle: 'సహాయం',
    // TODO: translate - draft translation, needs native review.
    helpStep1:
      'ఒక వర్గాన్ని ఎంచుకుని "నా కోసం పథకాలను వెతకండి" తెరవండి.',
    // TODO: translate - draft translation, needs native review.
    helpStep2: 'మీకు సౌకర్యమైన ఐచ్ఛిక ప్రశ్నలకు సమాధానం ఇవ్వండి.',
    // TODO: translate - draft translation, needs native review.
    helpStep3:
      'ఫలితాలను చూసి, కొనసాగించే ముందు అధికారిక మూలాన్ని తనిఖీ చేయండి.',
  },
  landing: {
    heading: 'మీరు ఏమి వెతకాలనుకుంటున్నారు?',
    schemesTitle: 'ప్రభుత్వ పథకాలు',
    schemesBody:
      'ఒక వర్గాన్ని ఎంచుకోండి, తర్వాత కొన్ని ఐచ్ఛిక ప్రశ్నలకు సమాధానం ఇవ్వండి.',
    categoryLabel: 'వర్గం',
    categoryPlaceholder: 'వర్గాన్ని ఎంచుకోండి',
    categories: {
      education: 'విద్య',
      agriculture: 'వ్యవసాయం',
      business: 'వ్యాపారం',
    },
    continueLabel: 'కొనసాగించండి',
    comingSoonBadge: 'త్వరలో',
    comingSoonTitle: 'పునర్వినియోగం మరియు పౌర సమస్యలు',
    comingSoonBody:
      'పునర్వినియోగ సహాయం, చెత్త కాల్చే ఫిర్యాదులు మరియు చెత్త వాహన సమాచారం ఇంకా అందుబాటులో లేదు.',
    englishNote:
      'పథకాల పేర్లు, నియమాలు మరియు మూలాలు నమోదు చేసినట్లు ఇంగ్లీషులో చూపబడతాయి. ప్రశ్నలు మరియు ఎంపికలు మీ భాషలో చూపబడతాయి.',
    categoryError: 'వర్గం లోడ్ కాలేదు. మళ్లీ ప్రయత్నించండి.',
    loading: 'వర్గాలు లోడ్ అవుతున్నాయి…',
    // TODO: translate - draft translation, needs native review.
    retryLabel: 'మళ్లీ ప్రయత్నించండి',
    // TODO: translate — draft translation, needs native review.
    typewriterPhrases: ['పథకాలు', 'విద్య', 'వ్యవసాయం', 'వ్యాపారం'],
    featured: {
      'pm-kisan': {
        label: 'PM-KISAN',
        alt: 'సూర్యోదయ సమయంలో కూరగాయల పొలానికి నీరు పోస్తున్న రైతు.',
      },
      'pm-mudra-yojana': {
        label: 'Pradhan Mantri MUDRA Yojana',
        alt: 'చిన్న వర్క్షాప్‌లో కుట్టు మిషన్ వద్ద పని చేస్తున్న దర్జీ.',
      },
      'pm-vidyalaxmi': {
        label: 'PM-Vidyalaxmi',
        alt: 'ప్రాంగణంలో పుస్తకాలు పట్టుకుని టోపీ మరియు గౌన్ ధరించిన విశ్వవిద్యాలయ పట్టభద్రుడు.',
      },
      'pm-svanidhi': {
        label: 'PM SVANidhi',
        alt: 'రోడ్డు పక్కన ఫుడ్ కార్ట్‌లో వంట చేస్తున్న వీధి వ్యాపారి.',
      },
      'pm-vishwakarma': {
        label: 'PM Vishwakarma',
        alt: 'తక్కువ ఎత్తు పని బల్లపై కలపను చెక్కుతున్న కళాకారుడు.',
      },
    },
    carousel: {
      restingHeading: 'మీరు వెతుకుతున్నది',
      eyebrow: 'ప్రజాదరణ పొందిన పథకాలు',
      heading: 'ప్రత్యేక పథకాలు',
    },
    faq: {
      // TODO: translate - draft translation, needs native review.
      heading: 'తరచుగా అడిగే ప్రశ్నలు',
      whatIs: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay అంటే ఏమిటి?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'JanSahay ఒక స్వతంత్ర విద్యార్థి మినీ-ప్రాజెక్ట్; ఇది మీ అవసరానికి తగిన ప్రభుత్వ ఆర్థిక సహాయ పథకాలను అన్వేషించడంలో సహాయపడుతుంది. ఇది నమోదు చేసిన పథక సమాచారాన్ని చూపుతుంది మరియు మీ సమాధానాలను డ్రాఫ్ట్ నియమాలతో పోలుస్తుంది.',
      },
      government: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay ప్రభుత్వ వెబ్‌సైటా?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'కాదు. JanSahay ఒక స్వతంత్ర విద్యార్థి మినీ-ప్రాజెక్ట్. ఇది ప్రభుత్వ వెబ్‌సైట్ కాదు.',
      },
      matchMeaning: {
        // TODO: translate - draft translation, needs native review.
        question: 'సరిపోలిక అంటే నాకు ప్రయోజనం లభిస్తుందని అర్థమా?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'కాదు. సరిపోలిక అంటే మీ సమాధానాలు ఆ పథకం నమోదు చేసిన డ్రాఫ్ట్ నియమాలకు సరిపోతాయి అని మాత్రమే. ఇది అంగీకారం లేదా ప్రయోజనాల హామీ కాదు. తుది నిర్ణయం అమలు చేసే అధికారం వద్దే ఉంటుంది.',
      },
      answerAll: {
        // TODO: translate - draft translation, needs native review.
        question: 'నేను ప్రతి ప్రశ్నకు సమాధానం ఇవ్వాలా?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'కాదు. ప్రతి ప్రశ్న ఐచ్ఛికమే. మీరు ఒక ప్రశ్నను దాటవేస్తే, దానిపై ఆధారపడిన పథకాలు సరిపోలికకు బదులుగా "మరింత సమాచారం అవసరం" అని చూపుతాయి.',
      },
      saved: {
        // TODO: translate - draft translation, needs native review.
        question: 'నా సమాధానాలు సేవ్ అవుతాయా?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'కాదు. మీరు పేజీని ఉపయోగించే వరకు మీ సమాధానాలు ఈ బ్రౌజర్ ట్యాబ్‌లో మాత్రమే ఉంటాయి. డ్రాఫ్ట్ నియమాలతో పోల్చడానికి అవి APIకి పంపబడతాయి; JanSahay వాటిని ఖాతాలో లేదా మరెక్కడా నిల్వ చేయదు.',
      },
      location: {
        // TODO: translate - draft translation, needs native review.
        question: 'బ్యాంక్ శోధనకు నా స్థానం ఎందుకు కావాలి?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'బ్యాంక్ శోధన పథకం అధికారిక జాబితాలోని బ్యాంకుల సమీప శాఖలను OpenStreetMapలో వెతకడానికి మీ స్థానాన్ని ఉపయోగిస్తుంది. మీరు బ్యాంక్ శోధన బటన్‌ను ఎంచుకున్నప్పుడు మీ బ్రౌజర్ అనుమతి అడుగుతుంది, మరియు మీ కోఆర్డినేట్‌లు ఆ శోధన కోసం మాత్రమే బ్యాకెండ్ మరియు OpenStreetMap Overpass సేవకు పంపబడతాయి. JanSahay వాటిని సేవ్ చేయదు.',
      },
      submitForm: {
        // TODO: translate - draft translation, needs native review.
        question: 'JanSahay ద్వారా నేను ఫారమ్ నింపవచ్చా?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'కాదు. JanSahay ఏ ఫారమ్ సమర్పణలను స్వీకరించదు, సంప్రదింపు ఫారమ్‌ను అందించదు. ఇది నమోదు చేసిన సమాచారాన్ని మరియు అధికారిక మూలాల లింక్‌లను మాత్రమే చూపుతుంది. కొనసాగించడానికి పథకం పేజీలో చూపిన అధికారిక మూలాన్ని ఉపయోగించండి.',
      },
      infoFinal: {
        // TODO: translate - draft translation, needs native review.
        question: 'పథక సమాచారం తుది సమాచారమా?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'కాదు. నమోదు చేసిన అన్ని పథకాలు డ్రాఫ్ట్‌గా గుర్తించబడ్డాయి. వివరాలు అసంపూర్ణంగా లేదా పాతవిగా ఉండవచ్చు. ఏదైనా సమాచారంపై ఆధారపడే ముందు పథకం పేజీలో లింక్ చేసిన అధికారిక మూలాన్ని ఎప్పుడూ తనిఖీ చేయండి.',
      },
      languagesThemes: {
        // TODO: translate - draft translation, needs native review.
        question: 'ఏ భాషలు మరియు థీమ్‌లు అందుబాటులో ఉన్నాయి?',
        // TODO: translate - draft translation, needs native review.
        answer:
          'ఇంటర్‌ఫేస్ ఇంగ్లీష్, హిందీ, కన్నడ, తమిళం మరియు తెలుగులో అందుబాటులో ఉంది. సెట్టింగ్‌లలో లేత, సాయంత్రం లేదా గాఢ థీమ్‌ను ఎంచుకోవచ్చు.',
      },
    },
  },
  footer: {
    // TODO: translate - draft translation, needs native review.
    navLabel: 'ఫూటర్',
    // TODO: translate - draft translation, needs native review.
    privacy: 'గోప్యతా విధానం',
    // TODO: translate - draft translation, needs native review.
    terms: 'నిబంధనలు మరియు షరతులు',
    // TODO: translate - draft translation, needs native review.
    about: 'మా గురించి',
    // TODO: translate - draft translation, needs native review.
    contact: 'మమ్మల్ని సంప్రదించండి',
    disclaimer: 'Independent student project. Not a government website.',
  },
  schemeDetail: {
    officialSource: 'అధికారిక మూలం',
    officialSourceLabel:
      '{scheme} కోసం అధికారిక మూలం (కొత్త ట్యాబ్‌లో తెరుచుకుంటుంది)',
    pdfPanelHeading: 'ఈ పథకాన్ని PDFగా సేవ్ చేయండి',
    savePdf: 'PDFగా సేవ్ చేయండి',
  },
  match: {
    title: 'నా కోసం పథకాలను వెతకండి',
    listingIntro:
      'Answer a few optional questions to compare your answers with the recorded draft rules.',
    backToSchemes: '← పథకాలకు తిరిగి వెళ్లండి',
    loadingQuestions: 'ప్రశ్నలు లోడ్ అవుతున్నాయి…',
    questionsErrorHeading: 'ప్రశ్నలను లోడ్ చేయలేకపోయాము.',
    retry: 'మళ్లీ ప్రయత్నించండి',
    formIntro: 'Answer any questions you can. Every question is optional.',
    formNote: 'Your answers are not saved.',
    notAnsweredOption: 'సమాధానం ఇవ్వలేదు',
    questionOfTotal: 'మొత్తం {total}లో ప్రశ్న {current}',
    requiredHint: '* అవసరం',
    placeholderMoney: 'ఉదాహరణకు, 250000',
    placeholderNumber: 'సంఖ్యలు మాత్రమే',
    submit: 'See recorded draft rules',
    submitting: 'తనిఖీ చేస్తోంది…',
    searchingMessage: 'మీ కోసం పథకాలను వెతుకుతున్నాము…',
    next: 'తదుపరి',
    back: 'వెనుక',
    changePage: 'మార్చండి',
    seeResults: 'ఫలితాలు చూడండి',
    commonQuestions: 'సాధారణ ప్రశ్నలు',
    categoryQuestions: 'వర్గ ప్రశ్నలు',
    reviewHeading: 'మీ సమాధానాలను సమీక్షించండి',
    reviewNote:
      'ఫలితాలను చూసే ముందు మీ సమాధానాలను తనిఖీ చేయండి. ఏదీ సేవ్ చేయబడదు.',
    noQuestionsHere: 'ఇక్కడ ఏ ప్రశ్నలు నమోదు చేయబడలేదు.',
    filterUnavailable:
      'వర్గ ఫిల్టర్ వర్తించలేకపోయింది, కాబట్టి నమోదు చేసిన అన్ని డ్రాఫ్ట్ కార్యక్రమాలు చూపబడుతున్నాయి.',
    resultsHeading: 'ఫలితాలు',
    unansweredHeading: 'స్పష్టమైన ఫలితం కోసం వీటికి సమాధానం ఇవ్వండి',
    noResults: 'ఇంకా ఏ కార్యక్రమాలు నమోదు చేయబడలేదు.',
    exploreScheme: 'పథకాన్ని చూడండి',
    // TODO: translate — draft translation, needs native review.
    explore: 'చూడండి',
    // TODO: translate — draft translation, needs native review.
    exploreMore: 'మరింత చూడండి',
    // TODO: translate — draft translation, needs native review.
    viewSchemePage: 'పూర్తి పథకం పేజీని చూడండి',
    showNonMatching: 'సరిపోలని పథకాలను చూడండి',
    hideNonMatching: 'సరిపోలని పథకాలను దాచండి',
    rulesHeading: 'తనిఖీ చేసిన నమోదు డ్రాఫ్ట్ నియమాలు',
    readMore: 'మరింత చదవండి',
    showLess: 'తక్కువ చూపించండి',
    cardNote: 'ఇతర అధికారిక షరతులు ఇక్కడ తనిఖీ చేయబడవు.',
    outcomeGroups: {
      matches: 'నమోదు చేసిన డ్రాఫ్ట్ నియమాలతో సరిపోలే కార్యక్రమాలు',
      unknown: 'సరిపడా సమాచారం లేదు',
      does_not_match: 'నమోదు చేసిన డ్రాఫ్ట్ నియమాలతో సరిపోలని కార్యక్రమాలు',
    },
    status: {
      // TODO: translate — draft translation, needs native review.
      potentiallyEligible: 'అర్హత ఉండవచ్చు',
      // TODO: translate — draft translation, needs native review.
      notEligible: 'అర్హత లేదు',
      // TODO: translate — draft translation, needs native review.
      moreInformationNeeded: 'మరింత సమాచారం అవసరం',
    },
    ruleStatus: {
      satisfied: 'షరతు నెరవేరింది',
      not_satisfied: 'షరతు నెరవేరలేదు',
      needs_verification: 'మరింత ధృవీకరణ అవసరం',
      not_applicable: 'మీ సమాధానాలకు సంబంధం లేదు',
      excluded: 'Excluded by this condition',
      clear: 'Condition passed',
    },
    tags: {
      mandatory: 'తప్పనిసరి',
      exclusion: 'మినహాయింపు',
    },
    errors: {
      genderRequired: 'దయచేసి మీ లింగాన్ని ఎంచుకోండి.',
      ageRequired: 'దయచేసి మీ వయస్సును నమోదు చేయండి.',
      numberFormat: 'సంఖ్యలో అంకెలు మాత్రమే నమోదు చేయండి.',
      numberTooLarge: 'చిన్న సంఖ్యను నమోదు చేయండి.',
      optionRequired: 'జాబితాలోని ఎంపికలలో ఒకటి ఎంచుకోండి.',
      genericField: 'దయచేసి ఈ సమాధానాన్ని తనిఖీ చేయండి.',
      submitForm: 'దయచేసి మీ సమాధానాలను తనిఖీ చేయండి.',
    },
  },
}

export const DICTIONARIES: Record<LanguageCode, Dictionary> = {
  en,
  hi,
  kn,
  ta,
  te,
}
