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

import type { LanguageCode } from './types'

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
    dark: string
    system: string
  }
  landing: LandingCopy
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
    line1: 'JanSahay 2.0',
    line2: 'Find government schemes that may fit your situation.',
  },
  gate: {
    title: 'Choose your language',
    hint: 'You can choose again in a new session.',
  },
  theme: {
    groupLabel: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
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
      'Scheme names, rules and sources are shown in English as recorded.',
    categoryError: 'That category could not be loaded. Please try again.',
    loading: 'Loading categories…',
  },
}

// Draft translation, needs native review.
const hi: Dictionary = {
  intro: {
    line1: 'JanSahay 2.0',
    line2: 'सरकारी योजनाएँ खोजें जो आपकी स्थिति से मेल खा सकती हैं।',
  },
  gate: {
    title: 'अपनी भाषा चुनें',
    hint: 'आप नए सत्र में फिर से चुन सकते हैं।',
  },
  theme: {
    groupLabel: 'थीम',
    light: 'हल्का',
    dark: 'गहरा',
    system: 'सिस्टम',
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
      'योजनाओं के नाम, नियम और स्रोत जैसा दर्ज है वैसे अंग्रेज़ी में दिखाए जाते हैं।',
    categoryError: 'श्रेणी लोड नहीं हो सकी। फिर से कोशिश करें।',
    loading: 'श्रेणियाँ लोड हो रही हैं…',
  },
}

// Draft translation, needs native review.
const kn: Dictionary = {
  intro: {
    line1: 'JanSahay 2.0',
    line2: 'ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಗೆ ಹೊಂದಬಹುದಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ.',
  },
  gate: {
    title: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    hint: 'ಹೊಸ ಸೆಷನ್‌ನಲ್ಲಿ ಇದನ್ನು ಮತ್ತೆ ಆಯ್ಕೆಮಾಡಬಹುದು.',
  },
  theme: {
    groupLabel: 'ಥೀಮ್',
    light: 'ತಿಳಿ',
    dark: 'ಗಾಢ',
    system: 'ಸಿಸ್ಟಂ',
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
      'ಯೋಜನೆಗಳ ಹೆಸರುಗಳು, ನಿಯಮಗಳು ಮತ್ತು ಮೂಲಗಳನ್ನು ದಾಖಲಾದಂತೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.',
    categoryError: 'ವರ್ಗವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    loading: 'ವರ್ಗಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…',
  },
}

// Draft translation, needs native review.
const ta: Dictionary = {
  intro: {
    line1: 'JanSahay 2.0',
    line2: 'உங்கள் நிலைமைக்கு பொருந்தக்கூடிய அரசு திட்டங்களைத் தேடுங்கள்.',
  },
  gate: {
    title: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    hint: 'புதிய அமர்வில் இதை மீண்டும் தேர்ந்தெடுக்கலாம்.',
  },
  theme: {
    groupLabel: 'தோற்றம்',
    light: 'வெளிச்சம்',
    dark: 'இருள்',
    system: 'கணினி இயல்பு',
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
      'திட்டப் பெயர்கள், விதிகள் மற்றும் ஆதாரங்கள் பதிவு செய்தபடி ஆங்கிலத்தில் காட்டப்படும்.',
    categoryError: 'வகையை ஏற்ற முடியவில்லை. மீண்டும் முயலவும்.',
    loading: 'வகைகள் ஏற்றப்படுகின்றன…',
  },
}

// Draft translation, needs native review.
const te: Dictionary = {
  intro: {
    line1: 'JanSahay 2.0',
    line2: 'మీ పరిస్థితికి సరిపోయే ప్రభుత్వ పథకాలను వెతకండి.',
  },
  gate: {
    title: 'మీ భాషను ఎంచుకోండి',
    hint: 'కొత్త సెషన్‌లో దీన్ని మళ్లీ ఎంచుకోవచ్చు.',
  },
  theme: {
    groupLabel: 'థీమ్',
    light: 'లేత',
    dark: 'గాఢ',
    system: 'సిస్టమ్',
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
      'పథకాల పేర్లు, నియమాలు మరియు మూలాలు నమోదు చేసినట్లు ఇంగ్లీషులో చూపబడతాయి.',
    categoryError: 'వర్గం లోడ్ కాలేదు. మళ్లీ ప్రయత్నించండి.',
    loading: 'వర్గాలు లోడ్ అవుతున్నాయి…',
  },
}

export const DICTIONARIES: Record<LanguageCode, Dictionary> = {
  en,
  hi,
  kn,
  ta,
  te,
}
