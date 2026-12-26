/**
 * Draft translations for the API's question content.
 *
 * GET /api/v1/questions returns English text. This module is the frontend-only
 * map used to display that content in the chosen language. English stays the
 * fallback for every field independently, so an incomplete entry never blanks
 * a question.
 *
 * Keys are the API's stable field_key values; option labels are keyed by the
 * original option value. Only display text comes from here: field_key values,
 * option values, answer types and everything sent to POST /match stay as the
 * API supplied them.
 */

import type { Question, QuestionOption } from '../api/types'

import type { LanguageCode } from './types'

export type TranslatedLanguage = Exclude<LanguageCode, 'en'>

export interface QuestionTextTranslation {
  label?: string
  why_we_ask?: string
  /** Optional today; the API may supply help text later. */
  help_text?: string
  /** Option value -> translated label. */
  options?: Record<string, string>
}

/**
 * Option text shared by more than one question. A question's own options entry
 * takes precedence, so a future question can word the same value differently.
 */
const COMMON_OPTION_TRANSLATIONS: Record<
  TranslatedLanguage,
  Record<string, string>
> = {
  hi: {
    yes: 'हाँ',
    no: 'नहीं',
  },
  kn: {
    yes: 'ಹೌದು',
    no: 'ಇಲ್ಲ',
  },
  ta: {
    yes: 'ஆம்',
    no: 'இல்லை',
  },
  te: {
    yes: 'అవును',
    no: 'కాదు',
  },
}

const STATE_OPTION_VALUES = [
  'AN',
  'AP',
  'AR',
  'AS',
  'BR',
  'CH',
  'CG',
  'DH',
  'DL',
  'GA',
  'GJ',
  'HR',
  'HP',
  'JK',
  'JH',
  'KA',
  'KL',
  'LA',
  'LD',
  'MP',
  'MH',
  'MN',
  'ML',
  'MZ',
  'NL',
  'OD',
  'PY',
  'PB',
  'RJ',
  'SK',
  'TN',
  'TS',
  'TR',
  'UP',
  'UK',
  'WB',
] as const

const STATE_LABELS: Record<TranslatedLanguage, Record<string, string>> = {
  hi: {
    AN: 'अंडमान और निकोबार द्वीपसमूह',
    AP: 'आंध्र प्रदेश',
    AR: 'अरुणाचल प्रदेश',
    AS: 'असम',
    BR: 'बिहार',
    CH: 'चंडीगढ़',
    CG: 'छत्तीसगढ़',
    DH: 'दादरा और नगर हवेली तथा दमन और दीव',
    DL: 'दिल्ली',
    GA: 'गोवा',
    GJ: 'गुजरात',
    HR: 'हरियाणा',
    HP: 'हिमाचल प्रदेश',
    JK: 'जम्मू और कश्मीर',
    JH: 'झारखंड',
    KA: 'कर्नाटक',
    KL: 'केरल',
    LA: 'लद्दाख',
    LD: 'लक्षद्वीप',
    MP: 'मध्य प्रदेश',
    MH: 'महाराष्ट्र',
    MN: 'मणिपुर',
    ML: 'मेघालय',
    MZ: 'मिज़ोरम',
    NL: 'नागालैंड',
    OD: 'ओडिशा',
    PY: 'पुडुचेरी',
    PB: 'पंजाब',
    RJ: 'राजस्थान',
    SK: 'सिक्किम',
    TN: 'तमिलनाडु',
    TS: 'तेलंगाना',
    TR: 'त्रिपुरा',
    UP: 'उत्तर प्रदेश',
    UK: 'उत्तराखंड',
    WB: 'पश्चिम बंगाल',
  },
  kn: {
    AN: 'ಅಂಡಮಾನ್ ಮತ್ತು ನಿಕೋಬಾರ್ ದ್ವೀಪಗಳು',
    AP: 'ಆಂಧ್ರ ಪ್ರದೇಶ',
    AR: 'ಅರುಣಾಚಲ ಪ್ರದೇಶ',
    AS: 'ಅಸ್ಸಾಂ',
    BR: 'ಬಿಹಾರ',
    CH: 'ಚಂಡೀಗಢ',
    CG: 'ಛತ್ತೀಸ್‌ಗಢ',
    DH: 'ದಾದ್ರಾ ಮತ್ತು ನಗರ್ ಹವೇಲಿ ಹಾಗೂ ದಮನ್ ಮತ್ತು ದಿಯು',
    DL: 'ದೆಹಲಿ',
    GA: 'ಗೋವಾ',
    GJ: 'ಗುಜರಾತ್',
    HR: 'ಹರಿಯಾಣ',
    HP: 'ಹಿಮಾಚಲ ಪ್ರದೇಶ',
    JK: 'ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರ',
    JH: 'ಜಾರ್ಖಂಡ್',
    KA: 'ಕರ್ನಾಟಕ',
    KL: 'ಕೇರಳ',
    LA: 'ಲಡಾಖ್',
    LD: 'ಲಕ್ಷದ್ವೀಪ',
    MP: 'ಮಧ್ಯ ಪ್ರದೇಶ',
    MH: 'ಮಹಾರಾಷ್ಟ್ರ',
    MN: 'ಮಣಿಪುರ',
    ML: 'ಮೇಘಾಲಯ',
    MZ: 'ಮಿಜೋರಾಂ',
    NL: 'ನಾಗಾಲ್ಯಾಂಡ್',
    OD: 'ಒಡಿಶಾ',
    PY: 'ಪುದುಚೇರಿ',
    PB: 'ಪಂಜಾಬ್',
    RJ: 'ರಾಜಸ್ಥಾನ',
    SK: 'ಸಿಕ್ಕಿಂ',
    TN: 'ತಮಿಳುನಾಡು',
    TS: 'ತೆಲಂಗಾಣ',
    TR: 'ತ್ರಿಪುರ',
    UP: 'ಉತ್ತರ ಪ್ರದೇಶ',
    UK: 'ಉತ್ತರಾಖಂಡ',
    WB: 'ಪಶ್ಚಿಮ ಬಂಗಾಳ',
  },
  ta: {
    AN: 'அந்தமான் மற்றும் நிக்கோபார் தீவுகள்',
    AP: 'ஆந்திரப் பிரதேசம்',
    AR: 'அருணாச்சலப் பிரதேசம்',
    AS: 'அசாம்',
    BR: 'பீகார்',
    CH: 'சண்டிகர்',
    CG: 'சத்தீஸ்கர்',
    DH: 'தாத்ரா மற்றும் நகர் ஹவேலி மற்றும் தமன் மற்றும் தீவு',
    DL: 'டெல்லி',
    GA: 'கோவா',
    GJ: 'குஜராத்',
    HR: 'ஹரியானா',
    HP: 'இமாச்சலப் பிரதேசம்',
    JK: 'ஜம்மு மற்றும் காஷ்மீர்',
    JH: 'ஜார்கண்ட்',
    KA: 'கர்நாடகா',
    KL: 'கேரளா',
    LA: 'லடாக்',
    LD: 'லட்சத்தீவு',
    MP: 'மத்தியப் பிரதேசம்',
    MH: 'மகாராஷ்டிரா',
    MN: 'மணிப்பூர்',
    ML: 'மேகாலயா',
    MZ: 'மிசோரம்',
    NL: 'நாகாலாந்து',
    OD: 'ஒடிசா',
    PY: 'புதுச்சேரி',
    PB: 'பஞ்சாப்',
    RJ: 'ராஜஸ்தான்',
    SK: 'சிக்கிம்',
    TN: 'தமிழ்நாடு',
    TS: 'தெலுங்கானா',
    TR: 'திரிபுரா',
    UP: 'உத்தரப் பிரதேசம்',
    UK: 'உத்தரகண்ட்',
    WB: 'மேற்கு வங்காளம்',
  },
  te: {
    AN: 'అండమాన్ మరియు నికోబార్ దీవులు',
    AP: 'ఆంధ్రప్రదేశ్',
    AR: 'అరుణాచల్ ప్రదేశ్',
    AS: 'అస్సాం',
    BR: 'బీహార్',
    CH: 'చండీగఢ్',
    CG: 'ఛత్తీస్‌గఢ్',
    DH: 'దాద్రా మరియు నగర్ హవేలీ మరియు దమన్ మరియు దీవి',
    DL: 'ఢిల్లీ',
    GA: 'గోవా',
    GJ: 'గుజరాత్',
    HR: 'హర్యానా',
    HP: 'హిమాచల్ ప్రదేశ్',
    JK: 'జమ్మూ మరియు కాశ్మీర్',
    JH: 'జార్ఖండ్',
    KA: 'కర్ణాటక',
    KL: 'కేరళ',
    LA: 'లడఖ్',
    LD: 'లక్షద్వీప్',
    MP: 'మధ్యప్రదేశ్',
    MH: 'మహారాష్ట్ర',
    MN: 'మణిపూర్',
    ML: 'మేఘాలయ',
    MZ: 'మిజోరం',
    NL: 'నాగాలాండ్',
    OD: 'ఒడిశా',
    PY: 'పుదుచ్చేరి',
    PB: 'పంజాబ్',
    RJ: 'రాజస్థాన్',
    SK: 'సిక్కిం',
    TN: 'తమిళనాడు',
    TS: 'తెలంగాణ',
    TR: 'త్రిపుర',
    UP: 'ఉత్తర ప్రదేశ్',
    UK: 'ఉత్తరాఖండ్',
    WB: 'పశ్చిమ బెంగాల్',
  },
}

export const QUESTION_TRANSLATIONS: Record<
  TranslatedLanguage,
  Record<string, QuestionTextTranslation>
> = {
  hi: {
    gender: {
      label: 'आपका लिंग क्या है?',
      why_we_ask: 'हम इसे लिंग से जुड़े किसी भी दर्ज नियम से मिलाते हैं।',
      options: {
        male: 'पुरुष',
        female: 'महिला',
        other: 'अन्य',
      },
    },
    age: {
      label: 'आपकी आयु क्या है?',
      why_we_ask: 'कई योजनाओं में न्यूनतम और अधिकतम आयु होती है।',
    },
    annual_family_income: {
      label: 'आपकी परिवार की कुल वार्षिक आय (रुपयों में) कितनी है?',
      why_we_ask: 'कई योजनाएँ केवल आय सीमा से नीचे वाले परिवारों के लिए हैं।',
    },
    state: {
      label: 'आप किस राज्य या केंद्र शासित प्रदेश में रहते हैं?',
      why_we_ask: 'कुछ योजनाएँ केवल कुछ राज्यों में उपलब्ध हैं।',
      options: STATE_LABELS.hi,
    },
    business_sector: {
      label: 'आप किस प्रकार का व्यवसाय करते हैं या करना चाहते हैं?',
      why_we_ask: 'कुछ योजनाएँ केवल कुछ प्रकार की गतिविधियों को कवर करती हैं।',
      options: {
        manufacturing: 'विनिर्माण',
        trading: 'व्यापार',
        services: 'सेवाएँ',
        agri_allied: 'कृषि से जुड़ा (डेयरी, पोल्ट्री, मधुमक्खी पालन)',
        street_vending: 'सड़क विक्रय',
      },
    },
    loan_amount_needed: {
      label: 'आपको कितने ऋण की आवश्यकता है (रुपयों में)?',
      why_we_ask: 'योजनाओं की ऋण सीमाएँ अलग-अलग हैं।',
    },
    social_category: {
      label: 'आप किस सामाजिक वर्ग से हैं?',
      why_we_ask:
        'वैकल्पिक। केवल विशेष समुदायों के लिए बनी योजनाओं से मिलान के लिए उपयोग किया जाता है।',
      options: {
        sc: 'अनुसूचित जाति (SC)',
        st: 'अनुसूचित जनजाति (ST)',
        obc: 'अन्य पिछड़ा वर्ग (OBC)',
        general: 'सामान्य',
        prefer_not_to_say: 'बताना नहीं चाहते',
      },
    },
    owns_agricultural_land: {
      label:
        'क्या आपके परिवार के पास भूमि अभिलेखों के अनुसार कृषि योग्य भूमि है?',
      why_we_ask:
        'कुछ किसान योजनाएँ केवल उन परिवारों के लिए हैं जिनके पास कृषि भूमि है।',
      options: {
        yes: 'हाँ',
        no: 'नहीं',
      },
    },
    farming_status: {
      label: 'आपकी खेती का सबसे सटीक वर्णन कौन-सा है?',
      why_we_ask:
        'फसल बीमा उन किसानों के लिए है जो फसल उगाते हैं, चाहे भूमि उनकी हो या वे उसे किराये या बटाई पर जोतते हों।',
      options: {
        owner_cultivator: 'मैं भूमि का मालिक हूँ और खेती करता हूँ',
        tenant_or_sharecropper: 'मैं किराये या बटाई पर भूमि जोतता हूँ',
        not_farming: 'मैं खेती नहीं करता',
      },
    },
    admitted_to_quality_institution: {
      label:
        'क्या आपको PM-Vidyalaxmi की गुणवत्तापूर्ण उच्च शिक्षण संस्थानों की सूची में शामिल संस्थान के किसी पाठ्यक्रम में प्रवेश मिला है?',
      why_we_ask:
        'PM-Vidyalaxmi शिक्षा ऋण उन छात्रों के लिए है जिन्हें सूचीबद्ध गुणवत्तापूर्ण संस्थानों में प्रवेश मिला है।',
      options: {
        yes: 'हाँ',
        no: 'नहीं',
      },
    },
  },
  kn: {
    gender: {
      label: 'ನಿಮ್ಮ ಲಿಂಗ ಯಾವುದು?',
      why_we_ask:
        'ಲಿಂಗದ ಬಗ್ಗೆ ದಾಖಲಾದ ಯಾವುದೇ ನಿಯಮದೊಂದಿಗೆ ನಾವು ಇದನ್ನು ಹೋಲಿಸುತ್ತೇವೆ.',
      options: {
        male: 'ಪುರುಷ',
        female: 'ಮಹಿಳೆ',
        other: 'ಇತರ',
      },
    },
    age: {
      label: 'ನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು?',
      why_we_ask: 'ಹಲವು ಯೋಜನೆಗಳಲ್ಲಿ ಕನಿಷ್ಠ ಮತ್ತು ಗರಿಷ್ಠ ವಯಸ್ಸು ಇರುತ್ತದೆ.',
    },
    annual_family_income: {
      label: 'ನಿಮ್ಮ ಕುಟುಂಬದ ಒಟ್ಟು ವಾರ್ಷಿಕ ಆದಾಯ (ರೂಪಾಯಿಗಳಲ್ಲಿ) ಎಷ್ಟು?',
      why_we_ask:
        'ಹಲವು ಯೋಜನೆಗಳು ಆದಾಯ ಮಿತಿಗಿಂತ ಕಡಿಮೆ ಇರುವ ಕುಟುಂಬಗಳಿಗೆ ಮಾತ್ರ.',
    },
    state: {
      label: 'ನೀವು ಯಾವ ರಾಜ್ಯ ಅಥವಾ ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶದಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ?',
      why_we_ask: 'ಕೆಲವು ಯೋಜನೆಗಳು ಕೆಲವು ರಾಜ್ಯಗಳಲ್ಲಿ ಮಾತ್ರ ಲಭ್ಯವಿವೆ.',
      options: STATE_LABELS.kn,
    },
    business_sector: {
      label:
        'ನೀವು ಯಾವ ರೀತಿಯ ವ್ಯಾಪಾರ ಮಾಡುತ್ತೀರಿ ಅಥವಾ ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?',
      why_we_ask:
        'ಕೆಲವು ಯೋಜನೆಗಳು ಕೆಲವು ರೀತಿಯ ಚಟುವಟಿಕೆಗಳನ್ನು ಮಾತ್ರ ಒಳಗೊಳ್ಳುತ್ತವೆ.',
      options: {
        manufacturing: 'ತಯಾರಿಕೆ',
        trading: 'ವ್ಯಾಪಾರ',
        services: 'ಸೇವೆಗಳು',
        agri_allied: 'ಕೃಷಿ ಸಂಬಂಧಿತ (ಹಾಲು, ಕೋಳಿ, ಜೇನು ಸಾಕಣೆ)',
        street_vending: 'ಬೀದಿ ವ್ಯಾಪಾರ',
      },
    },
    loan_amount_needed: {
      label: 'ನಿಮಗೆ ಎಷ್ಟು ಸಾಲ ಬೇಕು (ರೂಪಾಯಿಗಳಲ್ಲಿ)?',
      why_we_ask: 'ಯೋಜನೆಗಳ ಸಾಲ ಮಿತಿಗಳು ಬೇರೆ ಬೇರೆ.',
    },
    social_category: {
      label: 'ನೀವು ಯಾವ ಸಾಮಾಜಿಕ ವರ್ಗಕ್ಕೆ ಸೇರಿದವರು?',
      why_we_ask:
        'ಐಚ್ಛಿಕ. ನಿರ್ದಿಷ್ಟ ಸಮುದಾಯಗಳಿಗೆ ಉದ್ದೇಶಿಸಿದ ಯೋಜನೆಗಳಿಗೆ ಹೊಂದಿಸಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.',
      options: {
        sc: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ (SC)',
        st: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ (ST)',
        obc: 'ಇತರ ಹಿಂದುಳಿದ ವರ್ಗಗಳು (OBC)',
        general: 'ಸಾಮಾನ್ಯ',
        prefer_not_to_say: 'ಹೇಳಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ',
      },
    },
    owns_agricultural_land: {
      label:
        'ಭೂ ದಾಖಲೆಗಳ ಪ್ರಕಾರ ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಇದೆಯೇ?',
      why_we_ask:
        'ಕೆಲವು ರೈತ ಯೋಜನೆಗಳು ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಕುಟುಂಬಗಳಿಗೆ ಮಾತ್ರ.',
      options: {
        yes: 'ಹೌದು',
        no: 'ಇಲ್ಲ',
      },
    },
    farming_status: {
      label: 'ನಿಮ್ಮ ಕೃಷಿಯನ್ನು ಯಾವುದು ಉತ್ತಮವಾಗಿ ವಿವರಿಸುತ್ತದೆ?',
      why_we_ask:
        'ಬೆಳೆ ವಿಮೆ ಬೆಳೆ ಬೆಳೆಯುವ ರೈತರಿಗೆ, ಭೂಮಿ ಅವರದ್ದಾಗಿರಲಿ ಅಥವಾ ಗುತ್ತಿಗೆ ಅಥವಾ ಪಾಲುಗಾರಿಕೆಯಲ್ಲಿ ಬೆಳೆಯಲಿ.',
      options: {
        owner_cultivator: 'ನಾನು ಭೂಮಿಯ ಮಾಲೀಕ ಮತ್ತು ಕೃಷಿ ಮಾಡುತ್ತೇನೆ',
        tenant_or_sharecropper:
          'ನಾನು ಗುತ್ತಿಗೆ ಅಥವಾ ಪಾಲುಗಾರಿಕೆಯಲ್ಲಿ ಭೂಮಿ ಬೆಳೆಯುತ್ತೇನೆ',
        not_farming: 'ನಾನು ಕೃಷಿ ಮಾಡುವುದಿಲ್ಲ',
      },
    },
    admitted_to_quality_institution: {
      label:
        'PM-Vidyalaxmi ಗುಣಮಟ್ಟದ ಉನ್ನತ ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಗಳ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಸಂಸ್ಥೆಯಲ್ಲಿ ನೀವು ಯಾವುದೇ ಕೋರ್ಸ್‌ಗೆ ಪ್ರವೇಶ ಪಡೆದಿದ್ದೀರಾ?',
      why_we_ask:
        'PM-Vidyalaxmi ಶಿಕ್ಷಣ ಸಾಲವು ಪಟ್ಟಿಯಲ್ಲಿರುವ ಗುಣಮಟ್ಟದ ಸಂಸ್ಥೆಗಳಿಗೆ ಪ್ರವೇಶ ಪಡೆದ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ.',
      options: {
        yes: 'ಹೌದು',
        no: 'ಇಲ್ಲ',
      },
    },
  },
  ta: {
    gender: {
      label: 'உங்கள் பாலினம் என்ன?',
      why_we_ask:
        'பாலினம் பற்றிய பதிவுசெய்யப்பட்ட ஏதேனும் விதியுடன் இதை ஒப்பிடுகிறோம்.',
      options: {
        male: 'ஆண்',
        female: 'பெண்',
        other: 'மற்றவை',
      },
    },
    age: {
      label: 'உங்கள் வயது என்ன?',
      why_we_ask: 'பல திட்டங்களில் குறைந்தபட்ச மற்றும் அதிகபட்ச வயது உள்ளது.',
    },
    annual_family_income: {
      label:
        'உங்கள் குடும்பத்தின் மொத்த ஆண்டு வருமானம் (ரூபாயில்) எவ்வளவு?',
      why_we_ask:
        'பல திட்டங்கள் வருமான வரம்புக்குக் கீழ் உள்ள குடும்பங்களுக்கு மட்டுமே.',
    },
    state: {
      label:
        'நீங்கள் எந்த மாநிலம் அல்லது ஒன்றியப் பகுதியில் வசிக்கிறீர்கள்?',
      why_we_ask: 'சில திட்டங்கள் சில மாநிலங்களில் மட்டுமே கிடைக்கின்றன.',
      options: STATE_LABELS.ta,
    },
    business_sector: {
      label:
        'நீங்கள் எந்த வகையான வணிகம் செய்கிறீர்கள் அல்லது செய்ய விரும்புகிறீர்கள்?',
      why_we_ask:
        'சில திட்டங்கள் சில வகை செயல்பாடுகளை மட்டுமே உள்ளடக்குகின்றன.',
      options: {
        manufacturing: 'உற்பத்தி',
        trading: 'வணிகம்',
        services: 'சேவைகள்',
        agri_allied: 'வேளாண்மை சார்ந்தது (பால், கோழி, தேனீ வளர்ப்பு)',
        street_vending: 'தெரு விற்பனை',
      },
    },
    loan_amount_needed: {
      label: 'உங்களுக்கு எவ்வளவு கடன் தேவை (ரூபாயில்)?',
      why_we_ask: 'திட்டங்களின் கடன் வரம்புகள் வேறுபடுகின்றன.',
    },
    social_category: {
      label: 'நீங்கள் எந்த சமூகப் பிரிவைச் சேர்ந்தவர்?',
      why_we_ask:
        'விருப்பத்தேர்வு. குறிப்பிட்ட சமூகங்களுக்கான திட்டங்களுடன் பொருத்த மட்டுமே பயன்படுத்தப்படுகிறது.',
      options: {
        sc: 'அட்டவணைப்பட்ட சாதி (SC)',
        st: 'அட்டவணைப்பட்ட பழங்குடியினர் (ST)',
        obc: 'பிற பிற்படுத்தப்பட்ட வகுப்பினர் (OBC)',
        general: 'பொது',
        prefer_not_to_say: 'சொல்ல விருப்பமில்லை',
      },
    },
    owns_agricultural_land: {
      label:
        'நில ஆவணங்களின்படி உங்கள் குடும்பத்திற்கு விவசாயத்திற்கு ஏற்ற நிலம் உள்ளதா?',
      why_we_ask:
        'சில விவசாயி திட்டங்கள் விவசாய நிலம் உள்ள குடும்பங்களுக்கு மட்டுமே.',
      options: {
        yes: 'ஆம்',
        no: 'இல்லை',
      },
    },
    farming_status: {
      label: 'உங்கள் விவசாயத்தை சிறப்பாக விவரிப்பது எது?',
      why_we_ask:
        'பயிர் காப்பீடு பயிர் பயிரிடும் விவசாயிகளுக்கு, நிலம் அவர்களுக்குச் சொந்தமாக இருந்தாலும் குத்தகை அல்லது பங்கு அடிப்படையில் இருந்தாலும்.',
      options: {
        owner_cultivator: 'நான் நிலத்தைச் சொந்தமாக்கி விவசாயம் செய்கிறேன்',
        tenant_or_sharecropper:
          'நான் குத்தகை அல்லது பங்கு அடிப்படையில் நிலம் பயிரிடுகிறேன்',
        not_farming: 'நான் விவசாயம் செய்வதில்லை',
      },
    },
    admitted_to_quality_institution: {
      label:
        'PM-Vidyalaxmi தரமான உயர்கல்வி நிறுவனங்களின் பட்டியலில் உள்ள நிறுவனத்தில் ஏதேனும் பாடத்தில் உங்களுக்கு சேர்க்கை கிடைத்துள்ளதா?',
      why_we_ask:
        'PM-Vidyalaxmi கல்விக் கடன் பட்டியலிடப்பட்ட தரமான நிறுவனங்களில் சேர்க்கை பெற்ற மாணவர்களுக்கு.',
      options: {
        yes: 'ஆம்',
        no: 'இல்லை',
      },
    },
  },
  te: {
    gender: {
      label: 'మీ లింగం ఏమిటి?',
      why_we_ask:
        'లింగానికి సంబంధించిన నమోదు చేసిన ఏ నియమంతోనైనా మేము దీన్ని పోలుస్తాము.',
      options: {
        male: 'పురుషుడు',
        female: 'స్త్రీ',
        other: 'ఇతర',
      },
    },
    age: {
      label: 'మీ వయస్సు ఎంత?',
      why_we_ask:
        'అనేక పథకాలలో కనీస మరియు గరిష్ట వయస్సు ఉంటుంది.',
    },
    annual_family_income: {
      label:
        'మీ కుటుంబం యొక్క మొత్తం వార్షిక ఆదాయం (రూపాయలలో) ఎంత?',
      why_we_ask:
        'అనేక పథకాలు ఆదాయ పరిమితి కంటే తక్కువ ఉన్న కుటుంబాలకు మాత్రమే.',
    },
    state: {
      label:
        'మీరు ఏ రాష్ట్రం లేదా కేంద్ర పాలిత ప్రాంతంలో నివసిస్తున్నారు?',
      why_we_ask:
        'కొన్ని పథకాలు కొన్ని రాష్ట్రాలలో మాత్రమే అందుబాటులో ఉంటాయి.',
      options: STATE_LABELS.te,
    },
    business_sector: {
      label:
        'మీరు ఏ రకమైన వ్యాపారం చేస్తున్నారు లేదా చేయాలనుకుంటున్నారు?',
      why_we_ask:
        'కొన్ని పథకాలు కొన్ని రకాల కార్యకలాపాలను మాత్రమే కవర్ చేస్తాయి.',
      options: {
        manufacturing: 'తయారీ',
        trading: 'వాణిజ్యం',
        services: 'సేవలు',
        agri_allied: 'వ్యవసాయ అనుబంధం (పాడి, కోళ్లు, తేనెటీగల పెంపకం)',
        street_vending: 'వీధి విక్రయం',
      },
    },
    loan_amount_needed: {
      label: 'మీకు ఎంత రుణం కావాలి (రూపాయలలో)?',
      why_we_ask: 'పథకాల రుణ పరిమితులు వేర్వేరు.',
    },
    social_category: {
      label: 'మీరు ఏ సామాజిక వర్గానికి చెందినవారు?',
      why_we_ask:
        'ఐచ్ఛికం. నిర్దిష్ట సమాజాల కోసం ఉన్న పథకాలతో సరిపోల్చడానికి మాత్రమే ఉపయోగిస్తారు.',
      options: {
        sc: 'షెడ్యూల్డ్ కులాలు (SC)',
        st: 'షెడ్యూల్డ్ తెగలు (ST)',
        obc: 'ఇతర వెనుకబడిన వర్గాలు (OBC)',
        general: 'సాధారణ',
        prefer_not_to_say: 'చెప్పడానికి ఇష్టపడను',
      },
    },
    owns_agricultural_land: {
      label:
        'భూమి పత్రాల ప్రకారం మీ కుటుంబానికి వ్యవసాయ యోగ్యమైన భూమి ఉందా?',
      why_we_ask:
        'కొన్ని రైతు పథకాలు వ్యవసాయ భూమి ఉన్న కుటుంబాలకు మాత్రమే.',
      options: {
        yes: 'అవును',
        no: 'కాదు',
      },
    },
    farming_status: {
      label: 'మీ వ్యవసాయాన్ని ఏది ఉత్తమంగా వివరిస్తుంది?',
      why_we_ask:
        'పంట బీమా పంటలు పండించే రైతులకు, భూమి వారి సొంతమైనా లేదా కౌలు లేదా పాలివ్యవసాయంలోనైనా.',
      options: {
        owner_cultivator: 'నేను భూమి యజమానిని మరియు వ్యవసాయం చేస్తాను',
        tenant_or_sharecropper:
          'నేను కౌలు లేదా పాలివ్యవసాయంలో భూమి సాగు చేస్తాను',
        not_farming: 'నేను వ్యవసాయం చేయను',
      },
    },
    admitted_to_quality_institution: {
      label:
        'PM-Vidyalaxmi నాణ్యమైన ఉన్నత విద్యా సంస్థల జాబితాలోని సంస్థలో ఏదైనా కోర్సులో మీకు ప్రవేశం లభించిందా?',
      why_we_ask:
        'PM-Vidyalaxmi విద్యా రుణం జాబితాలోని నాణ్యమైన సంస్థల్లో ప్రవేశం పొందిన విద్యార్థులకు.',
      options: {
        yes: 'అవును',
        no: 'కాదు',
      },
    },
  },
}

export interface LocalizedQuestionText {
  label: string
  why_we_ask: string | null
  help_text: string | null
  options_json: QuestionOption[] | null
}

function translationFor(
  fieldKey: string,
  language: LanguageCode,
): QuestionTextTranslation | undefined {
  if (language === 'en') {
    return undefined
  }
  return QUESTION_TRANSLATIONS[language][fieldKey]
}

function localizedOptionLabel(
  question: Question,
  value: string,
  language: LanguageCode,
): string | null {
  const option = (question.options_json ?? []).find(
    (entry) => entry.value === value,
  )
  if (option === undefined) {
    return null
  }
  if (language === 'en') {
    return option.label
  }
  return (
    translationFor(question.field_key, language)?.options?.[value] ??
    COMMON_OPTION_TRANSLATIONS[language][value] ??
    option.label
  )
}

/**
 * The display form of a question. Only text changes; ids, field_key, answer
 * type, option values and dependency fields stay exactly as the API sent them.
 */
export function localizeQuestion(
  question: Question,
  language: LanguageCode,
): LocalizedQuestionText {
  const translation = translationFor(question.field_key, language)

  const options =
    question.options_json === null
      ? null
      : question.options_json.map((option) => ({
          value: option.value,
          label:
            localizedOptionLabel(question, option.value, language) ??
            option.label,
        }))

  return {
    label: translation?.label ?? question.label,
    why_we_ask:
      question.why_we_ask === null
        ? null
        : translation?.why_we_ask ?? question.why_we_ask,
    help_text:
      question.help_text === null
        ? null
        : translation?.help_text ?? question.help_text,
    options_json: options,
  }
}

/** For tests and completeness checks: the option values the map covers. */
export const TRANSLATED_STATE_VALUES: readonly string[] = STATE_OPTION_VALUES
