import { LanguageCode } from '../types';

export interface LocalizedCopy {
  code: LanguageCode;
  shortBadge: string;
  nativeName: string;
  speechLang: string;
  // Brand & Welcome
  tagline: string;
  demoDataBadge: string;
  voiceGuide: string;
  greeting: string;
  welcomeTitle: string;
  welcomeSub: string;
  chooseLang: string;
  listen: string;
  continueAs: string;
  workerTitle: string;
  workerSub: string;
  empTitle: string;
  empSub: string;
  voiceCta: string;
  preview: string;
  // Navigation
  navHome: string;
  navOverview: string;
  navAgreements: string;
  navRecords: string;
  navReviews: string;
  navPayments: string;
  navProfile: string;
  // Shared Dashboard / Financial
  talkTitle: string;
  talkSub: string;
  stillOwed: string;
  earnedToDate: string;
  totalEarned: string;
  received: string;
  breakdown: string;
  activeAgreement: string;
  activeStatus: string;
  recentActivity: string;
  iWorkedToday: string;
  recordedToday: string;
  viewAgreement: string;
  seeAll: string;
  daysRecorded: string;
  daysLabel: string;
  dayLabel: string;
  perDay: string;
  agreedWorkingDays: string;
  workRecorded: string;
  todayLabel: string;
  employerConfirmed: string;
  awaitingConfirmation: string;
  paymentRecorded: string;
  advanceReceived: string;
  agreementConfirmed: string;
  // Employer Dashboard
  goodMorningSuresh: string;
  switchRole: string;
  pendingReview: string;
  activeWorkers: string;
  agreementsCountLabel: string;
  paidOut: string;
  createAgreement: string;
  recordPayment: string;
  confirmedStatus: string;
  pendingStatus: string;
  confirmDay: string;
  dayConfirmed: string;
  reviewAction: string;
  daysConfirmed: string;
  // Daily Work Records
  workRecordsTitle: string;
  voiceLog: string;
  confirmPendingWork: string;
  recordedForTodayAwaiting: string;
  orSayWorkedToday: string;
  recordedLabel: string;
  confirmedLabel: string;
  pendingLabel: string;
  attendanceHistory: string;
  statusWorkerReported: string;
  statusEmployerConfirmed: string;
  // Payments
  wagesAndLedger: string;
  paymentsAndOwed: string;
  askApnaHaq: string;
  howMuchOwedQuestion: string;
  confirmedDaysLabel: string;
  pendingVerification: string;
  contractTotal: string;
  paymentsReceivedLabel: string;
  advancesLabel: string;
  owedNotePrefix: string;
  owedNoteSuffix: string;
  recordAdvance: string;
  paymentHistory: string;
  // Mutual Agreement
  agreementsHeader: string;
  mutualRecord: string;
  agreedLabel: string;
  compareLabel: string;
  agreementAcknowledged: string;
  wageDifferenceDetected: string;
  wageDifferenceBody: string;
  workerReportedLabel: string;
  employerReportedLabel: string;
  agreeLabel: string;
  digitalWorkAgreement: string;
  readAloud: string;
  readingAloud: string;
  dailyWageLabel: string;
  agreedDaysLabel: string;
  expectedEarningsLabel: string;
  paymentScheduleLabel: string;
  conditionsLabel: string;
  editTerms: string;
  independentAcknowledgements: string;
  workerRoleLabel: string;
  employerRoleLabel: string;
  shareRecord: string;
  employerView: string;
  legalDisclaimer: string;
  // Voice Experience
  simulatedVoiceBadge: string;
  voiceTabListening: string;
  voiceTabProcessing: string;
  voiceTabConfirm: string;
  voiceTabClarify: string;
  voiceTabErrors: string;
  listeningTitle: string;
  listeningSub: string;
  liveTranscription: string;
  tapPhraseToSpeak: string;
  understandingWords: string;
  checkingWageAndDays: string;
  viewResult: string;
  youSaid: string;
  apnaHaqUnderstood: string;
  yesCorrect: string;
  changeDetails: string;
  clarificationNeeded: string;
  clarificationQuestion: string;
  clarificationHint: string;
  confirmAmount: string;
  repeatAmount: string;
  enterDetailsManually: string;
  cancelLabel: string;
  typeManually: string;
  // Modals
  amountRupees: string;
  paidByNoteOptional: string;
  savePayment: string;
  saveAdvance: string;
  speakInstead: string;
  updateAgreementTerms: string;
  saveMutualTerms: string;
  shareMutualRecord: string;
  copyRecordSummary: string;
  // Desktop Shell
  resetDemo: string;
  recordedDaysShort: string;
  activePerspective: string;
  languageScript: string;
  allSevenScreens: string;
}

export const LANGUAGE_ORDER: LanguageCode[] = ['en', 'hi', 'kn', 'bn', 'ne'];

export const COPY_BY_LANG: Record<LanguageCode, LocalizedCopy> = {
  en: {
    code: 'en',
    shortBadge: 'EN',
    nativeName: 'English',
    speechLang: 'en-IN',
    tagline: 'Your Work. Your Voice. Your Right.',
    demoDataBadge: 'DEMO DATA',
    voiceGuide: 'Voice Guide',
    greeting: 'Namaste',
    welcomeTitle: 'Your work matters. Make every day count.',
    welcomeSub:
      'Keep a clear, mutually agreed record of your daily work, wages, and payments—just by speaking.',
    chooseLang: 'Choose your language',
    listen: 'Listen',
    continueAs: 'Continue as',
    workerTitle: 'I am a Worker',
    workerSub: 'Track days, wages & owed balance',
    empTitle: 'I am an Employer / Contractor',
    empSub: 'Confirm work days & record payments',
    voiceCta: 'Start with Voice Onboarding',
    preview: 'Playing English welcome...',
    navHome: 'Home',
    navOverview: 'Overview',
    navAgreements: 'Agreements',
    navRecords: 'Records',
    navReviews: 'Reviews',
    navPayments: 'Payments',
    navProfile: 'Profile',
    talkTitle: 'Talk to Apna Haq',
    talkSub: 'Ask about your work, payments or wages.',
    stillOwed: 'Still Owed',
    earnedToDate: 'Earned to Date',
    totalEarned: 'Earned to Date',
    received: 'Received',
    breakdown: 'Breakdown',
    activeAgreement: 'Active Agreement',
    activeStatus: 'Active',
    recentActivity: 'Recent Activity',
    iWorkedToday: 'I Worked Today',
    recordedToday: 'Recorded Today',
    viewAgreement: 'View Agreement',
    seeAll: 'See all',
    daysRecorded: 'days recorded',
    daysLabel: 'days',
    dayLabel: 'Day',
    perDay: '/ day',
    agreedWorkingDays: 'agreed working days',
    workRecorded: 'Work recorded',
    todayLabel: 'Today',
    employerConfirmed: 'Employer confirmed',
    awaitingConfirmation: 'Awaiting confirmation',
    paymentRecorded: 'Payment recorded',
    advanceReceived: 'Advance received',
    agreementConfirmed: 'Agreement confirmed',
    goodMorningSuresh: 'Good morning, Suresh',
    switchRole: 'Switch',
    pendingReview: 'Pending Review',
    activeWorkers: 'Active Workers',
    agreementsCountLabel: 'Agreements',
    paidOut: 'Paid Out',
    createAgreement: 'Create Agreement',
    recordPayment: 'Record Payment',
    confirmedStatus: 'Confirmed',
    pendingStatus: 'Pending',
    confirmDay: 'Confirm Day',
    dayConfirmed: 'Confirmed',
    reviewAction: 'Review',
    daysConfirmed: 'days confirmed',
    workRecordsTitle: 'Work Records',
    voiceLog: 'Voice Log',
    confirmPendingWork: 'Confirm Pending Work',
    recordedForTodayAwaiting: 'Recorded for Today • Awaiting Employer',
    orSayWorkedToday: 'Or say: “I worked today.”',
    recordedLabel: 'Recorded',
    confirmedLabel: 'Confirmed',
    pendingLabel: 'Pending',
    attendanceHistory: 'Attendance History',
    statusWorkerReported: 'Worker Reported',
    statusEmployerConfirmed: 'Employer Confirmed',
    wagesAndLedger: 'Wages & Ledger',
    paymentsAndOwed: 'Payments & Owed',
    askApnaHaq: 'Ask Apna Haq',
    howMuchOwedQuestion: 'How much money is still owed to me?',
    confirmedDaysLabel: 'confirmed days',
    pendingVerification: 'Pending Verification',
    contractTotal: 'Contract Total',
    paymentsReceivedLabel: 'Payments Received',
    advancesLabel: 'Advances',
    owedNotePrefix: 'Based on your verified work days and recorded payments,',
    owedNoteSuffix: 'is outstanding.',
    recordAdvance: 'Record Advance',
    paymentHistory: 'Payment History',
    agreementsHeader: 'Agreements',
    mutualRecord: 'Mutual Record',
    agreedLabel: 'Agreed',
    compareLabel: 'Compare',
    agreementAcknowledged: 'Agreement successfully acknowledged.',
    wageDifferenceDetected: 'Wage difference detected',
    wageDifferenceBody:
      'Both parties must agree on the same daily wage before this becomes mutually acknowledged.',
    workerReportedLabel: 'Worker Reported',
    employerReportedLabel: 'Employer Reported',
    agreeLabel: 'Agree',
    digitalWorkAgreement: 'Digital Work Agreement',
    readAloud: 'Read',
    readingAloud: 'Reading...',
    dailyWageLabel: 'Daily Wage',
    agreedDaysLabel: 'Agreed Days',
    expectedEarningsLabel: 'Expected Earnings',
    paymentScheduleLabel: 'Payment Schedule',
    conditionsLabel: 'Conditions',
    editTerms: 'Edit terms',
    independentAcknowledgements: 'Independent Acknowledgements',
    workerRoleLabel: 'Worker',
    employerRoleLabel: 'Employer',
    shareRecord: 'Share Record',
    employerView: 'Employer View',
    legalDisclaimer:
      'Note: This is a digital acknowledgement between parties, not verified government identity or guaranteed payment.',
    simulatedVoiceBadge: 'SIMULATED VOICE • DEMO DATA',
    voiceTabListening: 'Listening',
    voiceTabProcessing: 'Processing',
    voiceTabConfirm: 'Confirm',
    voiceTabClarify: 'Clarify',
    voiceTabErrors: 'Errors',
    listeningTitle: 'Listening...',
    listeningSub: 'Tell me about your work.',
    liveTranscription: 'Live Transcription',
    tapPhraseToSpeak: 'Tap a phrase to speak',
    understandingWords: 'Understanding your words...',
    checkingWageAndDays: 'Checking daily wage and working days',
    viewResult: 'View Result',
    youSaid: 'You said',
    apnaHaqUnderstood: 'Apna Haq Understood',
    yesCorrect: "Yes, that's correct",
    changeDetails: 'Change details',
    clarificationNeeded: 'Clarification Needed',
    clarificationQuestion: "I couldn't hear the amount clearly. Could you repeat it?",
    clarificationHint:
      'Uncertain speech is never saved automatically. Tap the mic to say the daily wage again, or type it below.',
    confirmAmount: 'Confirm Amount',
    repeatAmount: 'Repeat Amount',
    enterDetailsManually: 'Enter Details Manually',
    cancelLabel: 'Cancel',
    typeManually: 'Type Manually',
    amountRupees: 'Amount (₹)',
    paidByNoteOptional: 'Paid by / Note (Optional)',
    savePayment: 'Save Payment',
    saveAdvance: 'Save Advance',
    speakInstead: 'Speak Instead (Talk to Apna Haq)',
    updateAgreementTerms: 'Update Agreement Terms',
    saveMutualTerms: 'Save Mutual Terms',
    shareMutualRecord: 'Share Mutual Record',
    copyRecordSummary: 'Copy Record Summary',
    resetDemo: 'Reset Demo',
    recordedDaysShort: 'Recorded Days',
    activePerspective: 'Active Perspective',
    languageScript: 'Language Script',
    allSevenScreens: 'All 7 Interactive Screens',
  },
  hi: {
    code: 'hi',
    shortBadge: 'हि',
    nativeName: 'हिन्दी',
    speechLang: 'hi-IN',
    tagline: 'आपका काम। आपकी आवाज़। आपका हक।',
    demoDataBadge: 'डेमो डेटा',
    voiceGuide: 'आवाज़ गाइड',
    greeting: 'नमस्ते',
    welcomeTitle: 'आपका काम मायने रखता है। हर दिन का हिसाब रखें।',
    welcomeSub:
      'बस बोलकर अपने काम, मजदूरी और भुगतान का साफ और आपसी सहमति वाला रिकॉर्ड रखें।',
    chooseLang: 'अपनी भाषा चुनें',
    listen: 'सुनें',
    continueAs: 'आगे बढ़ें',
    workerTitle: 'मैं एक कामगार हूँ',
    workerSub: 'काम के दिन, मजदूरी और बकाया देखें',
    empTitle: 'मैं एक नियोक्ता / ठेकेदार हूँ',
    empSub: 'काम की पुष्टि करें और भुगतान दर्ज करें',
    voiceCta: 'आवाज़ से शुरुआत करें',
    preview: 'हिन्दी परिचय चल रहा है...',
    navHome: 'होम',
    navOverview: 'सारांश',
    navAgreements: 'समझौते',
    navRecords: 'रिकॉर्ड',
    navReviews: 'समीक्षा',
    navPayments: 'भुगतान',
    navProfile: 'प्रोफ़ाइल',
    talkTitle: 'अपना हक से बात करें',
    talkSub: 'अपने काम, भुगतान या मजदूरी के बारे में पूछें।',
    stillOwed: 'बकाया राशि',
    earnedToDate: 'अब तक की कमाई',
    totalEarned: 'अब तक की कमाई',
    received: 'प्राप्त राशि',
    breakdown: 'विवरण',
    activeAgreement: 'सक्रिय समझौता',
    activeStatus: 'सक्रिय',
    recentActivity: 'हाल की गतिविधि',
    iWorkedToday: 'मैंने आज काम किया',
    recordedToday: 'आज दर्ज हो गया',
    viewAgreement: 'समझौता देखें',
    seeAll: 'सभी देखें',
    daysRecorded: 'दिन दर्ज',
    daysLabel: 'दिन',
    dayLabel: 'दिन',
    perDay: '/ दिन',
    agreedWorkingDays: 'तय कार्य दिवस',
    workRecorded: 'काम दर्ज हुआ',
    todayLabel: 'आज',
    employerConfirmed: 'ठेकेदार ने पुष्टि की',
    awaitingConfirmation: 'पुष्टि की प्रतीक्षा',
    paymentRecorded: 'भुगतान दर्ज हुआ',
    advanceReceived: 'अग्रिम राशि मिली',
    agreementConfirmed: 'समझौता पक्का हुआ',
    goodMorningSuresh: 'सुप्रभात, सुरेश',
    switchRole: 'बदलें',
    pendingReview: 'लंबित समीक्षा',
    activeWorkers: 'सक्रिय कामगार',
    agreementsCountLabel: 'समझौते',
    paidOut: 'कुल भुगतान',
    createAgreement: 'समझौता बनाएं',
    recordPayment: 'भुगतान दर्ज करें',
    confirmedStatus: 'पुष्ट',
    pendingStatus: 'लंबित',
    confirmDay: 'दिन की पुष्टि करें',
    dayConfirmed: 'पुष्ट हुआ',
    reviewAction: 'देखें',
    daysConfirmed: 'दिन पुष्ट',
    workRecordsTitle: 'काम का रिकॉर्ड',
    voiceLog: 'आवाज़ से दर्ज',
    confirmPendingWork: 'लंबित काम की पुष्टि करें',
    recordedForTodayAwaiting: 'आज के लिए दर्ज • ठेकेदार की पुष्टि बाकी',
    orSayWorkedToday: 'या बोलें: “मैंने आज काम किया।”',
    recordedLabel: 'दर्ज',
    confirmedLabel: 'पुष्ट',
    pendingLabel: 'लंबित',
    attendanceHistory: 'हाजिरी का इतिहास',
    statusWorkerReported: 'कामगार द्वारा दर्ज',
    statusEmployerConfirmed: 'ठेकेदार द्वारा पुष्ट',
    wagesAndLedger: 'मजदूरी और खाता',
    paymentsAndOwed: 'भुगतान और बकाया',
    askApnaHaq: 'अपना हक से पूछें',
    howMuchOwedQuestion: 'मेरा कितना पैसा अभी बकाया है?',
    confirmedDaysLabel: 'पुष्ट दिन',
    pendingVerification: 'पुष्टि के लिए लंबित',
    contractTotal: 'कुल समझौता राशि',
    paymentsReceivedLabel: 'प्राप्त भुगतान',
    advancesLabel: 'अग्रिम राशि',
    owedNotePrefix: 'आपके पुष्ट कार्य दिवसों और दर्ज भुगतानों के आधार पर,',
    owedNoteSuffix: 'बकाया है।',
    recordAdvance: 'अग्रिम दर्ज करें',
    paymentHistory: 'भुगतान इतिहास',
    agreementsHeader: 'समझौते',
    mutualRecord: 'आपसी रिकॉर्ड',
    agreedLabel: 'सहमत',
    compareLabel: 'तुलना करें',
    agreementAcknowledged: 'समझौता सफलतापूर्वक स्वीकार किया गया।',
    wageDifferenceDetected: 'मजदूरी में अंतर मिला',
    wageDifferenceBody:
      'आपसी सहमति बनने से पहले दोनों पक्षों को एक ही दैनिक मजदूरी पर सहमत होना होगा।',
    workerReportedLabel: 'कामगार द्वारा बताया गया',
    employerReportedLabel: 'ठेकेदार द्वारा बताया गया',
    agreeLabel: 'सहमत हों',
    digitalWorkAgreement: 'डिजिटल कार्य समझौता',
    readAloud: 'पढ़कर सुनें',
    readingAloud: 'पढ़ रहा है...',
    dailyWageLabel: 'दैनिक मजदूरी',
    agreedDaysLabel: 'तय दिन',
    expectedEarningsLabel: 'अनुमानित कमाई',
    paymentScheduleLabel: 'भुगतान समय',
    conditionsLabel: 'शर्तें',
    editTerms: 'शर्तें बदलें',
    independentAcknowledgements: 'स्वतंत्र पुष्टि',
    workerRoleLabel: 'कामगार',
    employerRoleLabel: 'नियोक्ता',
    shareRecord: 'रिकॉर्ड साझा करें',
    employerView: 'ठेकेदार दृश्य',
    legalDisclaimer:
      'नोट: यह दोनों पक्षों के बीच एक डिजिटल सहमति रिकॉर्ड है, सरकारी पहचान पत्र या भुगतान की गारंटी नहीं।',
    simulatedVoiceBadge: 'सिम्युलेटेड आवाज़ • डेमो डेटा',
    voiceTabListening: 'सुनना',
    voiceTabProcessing: 'प्रोसेसिंग',
    voiceTabConfirm: 'पुष्टि',
    voiceTabClarify: 'स्पष्ट करें',
    voiceTabErrors: 'त्रुटियाँ',
    listeningTitle: 'सुन रहा हूँ...',
    listeningSub: 'अपने काम के बारे में बताएं।',
    liveTranscription: 'लाइव ट्रांसक्रिप्शन',
    tapPhraseToSpeak: 'बोलने के लिए वाक्य चुनें',
    understandingWords: 'आपकी बात समझी जा रही है...',
    checkingWageAndDays: 'दैनिक मजदूरी और काम के दिन जांचे जा रहे हैं',
    viewResult: 'परिणाम देखें',
    youSaid: 'आपने कहा',
    apnaHaqUnderstood: 'अपना हक ने समझा',
    yesCorrect: 'हाँ, यह सही है',
    changeDetails: 'विवरण बदलें',
    clarificationNeeded: 'स्पष्टीकरण आवश्यक',
    clarificationQuestion: 'मुझे राशि साफ सुनाई नहीं दी। क्या आप दोहरा सकते हैं?',
    clarificationHint:
      'अस्पष्ट बात अपने आप सेव नहीं होती। माइक दबाकर फिर से बोलें या नीचे लिखें।',
    confirmAmount: 'राशि पक्की करें',
    repeatAmount: 'राशि दोहराएं',
    enterDetailsManually: 'विवरण खुद लिखें',
    cancelLabel: 'रद्द करें',
    typeManually: 'हाथ से लिखें',
    amountRupees: 'राशि (₹)',
    paidByNoteOptional: 'भुगतानकर्ता / नोट (वैकल्पिक)',
    savePayment: 'भुगतान सेव करें',
    saveAdvance: 'अग्रिम सेव करें',
    speakInstead: 'बोलकर दर्ज करें (अपना हक)',
    updateAgreementTerms: 'समझौते की शर्तें बदलें',
    saveMutualTerms: 'आपसी शर्तें सेव करें',
    shareMutualRecord: 'आपसी रिकॉर्ड साझा करें',
    copyRecordSummary: 'रिकॉर्ड सारांश कॉपी करें',
    resetDemo: 'डेमो रीसेट करें',
    recordedDaysShort: 'दर्ज दिन',
    activePerspective: 'सक्रिय भूमिका',
    languageScript: 'भाषा चुनें',
    allSevenScreens: 'सभी 7 इंटरैक्टिव स्क्रीन',
  },
  kn: {
    code: 'kn',
    shortBadge: 'ಕ',
    nativeName: 'ಕನ್ನಡ',
    speechLang: 'kn-IN',
    tagline: 'ನಿಮ್ಮ ಕೆಲಸ. ನಿಮ್ಮ ಧ್ವನಿ. ನಿಮ್ಮ ಹಕ್ಕು.',
    demoDataBadge: 'ಡೆಮೋ ಡೇಟಾ',
    voiceGuide: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿ',
    greeting: 'ನಮಸ್ಕಾರ',
    welcomeTitle: 'ನಿಮ್ಮ ಕೆಲಸ ಮುಖ್ಯ. ಪ್ರತಿ ದಿನದ ಲೆಕ್ಕ ಇಡಿ.',
    welcomeSub:
      'ಮಾತನಾಡುವ ಮೂಲಕವೇ ನಿಮ್ಮ ಕೆಲಸ, ಕೂಲಿ ಮತ್ತು ಪಾವತಿಗಳ ಸ್ಪಷ್ಟ ದಾಖಲೆ ಇರಿಸಿ.',
    chooseLang: 'ನಿಮ್ಮ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    listen: 'ಕೇಳಿ',
    continueAs: 'ಮುಂದುವರಿಸಿ',
    workerTitle: 'ನಾನು ಕಾರ್ಮಿಕ',
    workerSub: 'ಕೆಲಸದ ದಿನಗಳು ಮತ್ತು ಬಾಕಿ ಹಣ ನೋಡಿ',
    empTitle: 'ನಾನು ಗುತ್ತಿಗೆದಾರ / ಮಾಲೀಕ',
    empSub: 'ಕೆಲಸ ದೃಢೀಕರಿಸಿ ಮತ್ತು ಪಾವತಿ ದಾಖಲಿಸಿ',
    voiceCta: 'ಧ್ವನಿಯ ಮೂಲಕ ಪ್ರಾರಂಭಿಸಿ',
    preview: 'ಕನ್ನಡ ಪರಿಚಯ ಕೇಳುತ್ತಿದೆ...',
    navHome: 'ಮುಖಪುಟ',
    navOverview: 'ಸಾರಾಂಶ',
    navAgreements: 'ಒಪ್ಪಂದಗಳು',
    navRecords: 'ದಾಖಲೆಗಳು',
    navReviews: 'ಪರಿಶೀಲನೆ',
    navPayments: 'ಪಾವತಿಗಳು',
    navProfile: 'ಪ್ರೊಫೈಲ್',
    talkTitle: 'ಅಪ್ನಾ ಹಕ್ ಜೊತೆ ಮಾತನಾಡಿ',
    talkSub: 'ನಿಮ್ಮ ಕೆಲಸ ಅಥವಾ ಕೂಲಿಯ ಬಗ್ಗೆ ಕೇಳಿ.',
    stillOwed: 'ಬಾಕಿ ಹಣ',
    earnedToDate: 'ಇಂದಿನವರೆಗಿನ ಗಳಿಕೆ',
    totalEarned: 'ಇಂದಿನವರೆಗಿನ ಗಳಿಕೆ',
    received: 'ಪಡೆದ ಹಣ',
    breakdown: 'ವಿವರ',
    activeAgreement: 'ಸಕ್ರಿಯ ಒಪ್ಪಂದ',
    activeStatus: 'ಸಕ್ರಿಯ',
    recentActivity: 'ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ',
    iWorkedToday: 'ನಾನು ಇಂದು ಕೆಲಸ ಮಾಡಿದ್ದೇನೆ',
    recordedToday: 'ಇಂದು ದಾಖಲಾಗಿದೆ',
    viewAgreement: 'ಒಪ್ಪಂದ ನೋಡಿ',
    seeAll: 'ಎಲ್ಲಾ ನೋಡಿ',
    daysRecorded: 'ದಿನಗಳು ದಾಖಲಾಗಿವೆ',
    daysLabel: 'ದಿನಗಳು',
    dayLabel: 'ದಿನ',
    perDay: '/ ದಿನಕ್ಕೆ',
    agreedWorkingDays: 'ಒಪ್ಪಿದ ಕೆಲಸದ ದಿನಗಳು',
    workRecorded: 'ಕೆಲಸ ದಾಖಲಾಗಿದೆ',
    todayLabel: 'ಇಂದು',
    employerConfirmed: 'ಮಾಲೀಕರು ದೃಢೀಕರಿಸಿದ್ದಾರೆ',
    awaitingConfirmation: 'ದೃಢೀಕರಣ ಬಾಕಿ ಇದೆ',
    paymentRecorded: 'ಪಾವತಿ ದಾಖಲಾಗಿದೆ',
    advanceReceived: 'ಮುಂಗಡ ಹಣ ಪಡೆಯಲಾಗಿದೆ',
    agreementConfirmed: 'ಒಪ್ಪಂದ ದೃಢಪಟ್ಟಿದೆ',
    goodMorningSuresh: 'ಶುಭೋದಯ, ಸುರೇಶ್',
    switchRole: 'ಬದಲಿಸಿ',
    pendingReview: 'ಪರಿಶೀಲನೆ ಬಾಕಿ',
    activeWorkers: 'ಸಕ್ರಿಯ ಕಾರ್ಮಿಕರು',
    agreementsCountLabel: 'ಒಪ್ಪಂದಗಳು',
    paidOut: 'ಪಾವತಿಸಿದ ಹಣ',
    createAgreement: 'ಒಪ್ಪಂದ ರಚಿಸಿ',
    recordPayment: 'ಪಾವತಿ ದಾಖಲಿಸಿ',
    confirmedStatus: 'ದೃಢೀಕೃತ',
    pendingStatus: 'ಬಾಕಿ ಇದೆ',
    confirmDay: 'ದಿನ ದೃಢೀಕರಿಸಿ',
    dayConfirmed: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ',
    reviewAction: 'ಪರಿಶೀಲಿಸಿ',
    daysConfirmed: 'ದಿನಗಳು ದೃಢೀಕೃತ',
    workRecordsTitle: 'ಕೆಲಸದ ದಾಖಲೆಗಳು',
    voiceLog: 'ಧ್ವನಿ ದಾಖಲೆ',
    confirmPendingWork: 'ಬಾಕಿ ಕೆಲಸ ದೃಢೀಕರಿಸಿ',
    recordedForTodayAwaiting: 'ಇಂದಿಗೆ ದಾಖಲಾಗಿದೆ • ಮಾಲೀಕರ ದೃಢೀಕರಣ ಬಾಕಿ',
    orSayWorkedToday: 'ಅಥವಾ ಹೇಳಿ: “ನಾನು ಇಂದು ಕೆಲಸ ಮಾಡಿದ್ದೇನೆ.”',
    recordedLabel: 'ದಾಖಲಾಗಿದೆ',
    confirmedLabel: 'ದೃಢೀಕೃತ',
    pendingLabel: 'ಬಾಕಿ',
    attendanceHistory: 'ಹಾಜರಾತಿ ಇತಿಹಾಸ',
    statusWorkerReported: 'ಕಾರ್ಮಿಕರು ವರದಿ ಮಾಡಿದ್ದಾರೆ',
    statusEmployerConfirmed: 'ಮಾಲೀಕರು ದೃಢೀಕರಿಸಿದ್ದಾರೆ',
    wagesAndLedger: 'ಕೂಲಿ ಮತ್ತು ಖಾತೆ',
    paymentsAndOwed: 'ಪಾವತಿ ಮತ್ತು ಬಾಕಿ',
    askApnaHaq: 'ಅಪ್ನಾ ಹಕ್ ಕೇಳಿ',
    howMuchOwedQuestion: 'ನನಗೆ ಇನ್ನೂ ಎಷ್ಟು ಹಣ ಬಾಕಿ ಇದೆ?',
    confirmedDaysLabel: 'ದೃಢೀಕೃತ ದಿನಗಳು',
    pendingVerification: 'ಪರಿಶೀಲನೆ ಬಾಕಿ',
    contractTotal: 'ಒಪ್ಪಂದದ ಒಟ್ಟು ಮೊತ್ತ',
    paymentsReceivedLabel: 'ಪಡೆದ ಪಾವತಿಗಳು',
    advancesLabel: 'ಮುಂಗಡಗಳು',
    owedNotePrefix: 'ನಿಮ್ಮ ದೃಢೀಕೃತ ಕೆಲಸದ ದಿನಗಳು ಮತ್ತು ಪಾವತಿಗಳ ಆಧಾರದ ಮೇಲೆ,',
    owedNoteSuffix: 'ಬಾಕಿ ಇದೆ.',
    recordAdvance: 'ಮುಂಗಡ ದಾಖಲಿಸಿ',
    paymentHistory: 'ಪಾವತಿ ಇತಿಹಾಸ',
    agreementsHeader: 'ಒಪ್ಪಂದಗಳು',
    mutualRecord: 'ಪರಸ್ಪರ ದಾಖಲೆ',
    agreedLabel: 'ಒಪ್ಪಲಾಗಿದೆ',
    compareLabel: 'ಹೋಲಿಸಿ',
    agreementAcknowledged: 'ಒಪ್ಪಂದ ಯಶಸ್ವಿಯಾಗಿ ದೃಢೀಕರಿಸಲ್ಪಟ್ಟಿದೆ.',
    wageDifferenceDetected: 'ಕೂಲಿ ವ್ಯತ್ಯಾಸ ಕಂಡುಬಂದಿದೆ',
    wageDifferenceBody:
      'ಇದು ಪರಸ್ಪರ ಒಪ್ಪಂದವಾಗುವ ಮೊದಲು ಇಬ್ಬರೂ ಒಂದೇ ದಿನಗೂಲಿಗೆ ಒಪ್ಪಿಕೊಳ್ಳಬೇಕು.',
    workerReportedLabel: 'ಕಾರ್ಮಿಕರು ತಿಳಿಸಿದ ಕೂಲಿ',
    employerReportedLabel: 'ಮಾಲೀಕರು ತಿಳಿಸಿದ ಕೂಲಿ',
    agreeLabel: 'ಒಪ್ಪಿಕೊಳ್ಳಿ',
    digitalWorkAgreement: 'ಡಿಜಿಟಲ್ ಕೆಲಸದ ಒಪ್ಪಂದ',
    readAloud: 'ಓದಿ ಕೇಳಿ',
    readingAloud: 'ಓದುತ್ತಿದೆ...',
    dailyWageLabel: 'ದಿನಗೂಲಿ',
    agreedDaysLabel: 'ಒಪ್ಪಿದ ದಿನಗಳು',
    expectedEarningsLabel: 'ನಿರೀಕ್ಷಿತ ಗಳಿಕೆ',
    paymentScheduleLabel: 'ಪಾವತಿ ಸಮಯ',
    conditionsLabel: 'ಷರತ್ತುಗಳು',
    editTerms: 'ಷರತ್ತು ಬದಲಿಸಿ',
    independentAcknowledgements: 'ಸ್ವತಂತ್ರ ದೃಢೀಕರಣಗಳು',
    workerRoleLabel: 'ಕಾರ್ಮಿಕ',
    employerRoleLabel: 'ಮಾಲೀಕ',
    shareRecord: 'ದಾಖಲೆ ಹಂಚಿಕೊಳ್ಳಿ',
    employerView: 'ಮಾಲೀಕರ ನೋಟ',
    legalDisclaimer:
      'ಗಮನಿಸಿ: ಇದು ಪಕ್ಷಗಳ ನಡುವಿನ ಡಿಜಿಟಲ್ ಒಪ್ಪಿಗೆಯಾಗಿದೆ, ಸರ್ಕಾರಿ ಗುರುತಿನ ಚೀಟಿ ಅಥವಾ ಖಚಿತ ಪಾವತಿಯಲ್ಲ.',
    simulatedVoiceBadge: 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಧ್ವನಿ • ಡೆಮೋ ಡೇಟಾ',
    voiceTabListening: 'ಕೇಳುತ್ತಿದೆ',
    voiceTabProcessing: 'ಪ್ರಕ್ರಿಯೆ',
    voiceTabConfirm: 'ದೃಢೀಕರಿಸಿ',
    voiceTabClarify: 'ಸ್ಪಷ್ಟಪಡಿಸಿ',
    voiceTabErrors: 'ದೋಷಗಳು',
    listeningTitle: 'ಕೇಳುತ್ತಿದ್ದೇನೆ...',
    listeningSub: 'ನಿಮ್ಮ ಕೆಲಸದ ಬಗ್ಗೆ ಹೇಳಿ.',
    liveTranscription: 'ನೇರ ಲಿಪ್ಯಂತರ',
    tapPhraseToSpeak: 'ಮಾತನಾಡಲು ವಾಕ್ಯ ಆಯ್ಕೆಮಾಡಿ',
    understandingWords: 'ನಿಮ್ಮ ಮಾತುಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದೆ...',
    checkingWageAndDays: 'ದಿನಗೂಲಿ ಮತ್ತು ಕೆಲಸದ ದಿನಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ',
    viewResult: 'ಫಲಿತಾಂಶ ನೋಡಿ',
    youSaid: 'ನೀವು ಹೇಳಿದ್ದು',
    apnaHaqUnderstood: 'ಅಪ್ನಾ ಹಕ್ ಅರ್ಥಮಾಡಿಕೊಂಡಿದೆ',
    yesCorrect: 'ಹೌದು, ಅದು ಸರಿ',
    changeDetails: 'ವಿವರಗಳನ್ನು ಬದಲಿಸಿ',
    clarificationNeeded: 'ಸ್ಪಷ್ಟನೆ ಅಗತ್ಯವಿದೆ',
    clarificationQuestion: 'ಮೊತ್ತ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ?',
    clarificationHint:
      'ಅಸ್ಪಷ್ಟ ಮಾತು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಸಲ್ಪಡುವುದಿಲ್ಲ. ಮೈಕ್ ಒತ್ತಿ ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    confirmAmount: 'ಮೊತ್ತ ದೃಢೀಕರಿಸಿ',
    repeatAmount: 'ಮತ್ತೆ ಹೇಳಿ',
    enterDetailsManually: 'ವಿವರಗಳನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ',
    cancelLabel: 'ರದ್ದುಮಾಡಿ',
    typeManually: 'ಕೈಯಾರೆ ಟೈಪ್ ಮಾಡಿ',
    amountRupees: 'ಮೊತ್ತ (₹)',
    paidByNoteOptional: 'ಪಾವತಿಸಿದವರು / ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)',
    savePayment: 'ಪಾವತಿ ಉಳಿಸಿ',
    saveAdvance: 'ಮುಂಗಡ ಉಳಿಸಿ',
    speakInstead: 'ಬದಲಿಗೆ ಮಾತನಾಡಿ (ಅಪ್ನಾ ಹಕ್)',
    updateAgreementTerms: 'ಒಪ್ಪಂದದ ಷರತ್ತುಗಳನ್ನು ನವೀಕರಿಸಿ',
    saveMutualTerms: 'ಪರಸ್ಪರ ಷರತ್ತುಗಳನ್ನು ಉಳಿಸಿ',
    shareMutualRecord: 'ಪರಸ್ಪರ ದಾಖಲೆ ಹಂಚಿಕೊಳ್ಳಿ',
    copyRecordSummary: 'ದಾಖಲೆ ಸಾರಾಂಶ ನಕಲಿಸಿ',
    resetDemo: 'ಡೆಮೋ ಮರುಹೊಂದಿಸಿ',
    recordedDaysShort: 'ದಾಖಲಾದ ದಿನಗಳು',
    activePerspective: 'ಸಕ್ರಿಯ ಪಾತ್ರ',
    languageScript: 'ಭಾಷೆ ಆಯ್ಕೆ',
    allSevenScreens: 'ಎಲ್ಲಾ 7 ಪರದೆಗಳು',
  },
  bn: {
    code: 'bn',
    shortBadge: 'বা',
    nativeName: 'বাংলা',
    speechLang: 'bn-IN',
    tagline: 'আপনার কাজ। আপনার কণ্ঠ। আপনার অধিকার।',
    demoDataBadge: 'ডেমো ডেটা',
    voiceGuide: 'ভয়েস গাইড',
    greeting: 'নমস্কার',
    welcomeTitle: 'আপনার কাজ গুরুত্বপূর্ণ। প্রতিটি দিনের হিসাব রাখুন।',
    welcomeSub:
      'কথা বলেই আপনার কাজ, মজুরি ও পাওনা টাকার স্বচ্ছ ও সম্মত হিসাব রাখুন।',
    chooseLang: 'আপনার ভাষা বেছে নিন',
    listen: 'শুনুন',
    continueAs: 'এগিয়ে যান',
    workerTitle: 'আমি একজন কর্মী',
    workerSub: 'কাজের দিন, মজুরি ও বকেয়া দেখুন',
    empTitle: 'আমি একজন ঠিকাদার / নিয়োগকর্তা',
    empSub: 'কাজ নিশ্চিত করুন ও পেমেন্ট লিখুন',
    voiceCta: 'কণ্ঠস্বর দিয়ে শুরু করুন',
    preview: 'বাংলা পরিচিতি চলছে...',
    navHome: 'হোম',
    navOverview: 'সারসংক্ষেপ',
    navAgreements: 'চুক্তি',
    navRecords: 'রেকর্ড',
    navReviews: 'পর্যালোচনা',
    navPayments: 'পেমেন্ট',
    navProfile: 'প্রোফাইল',
    talkTitle: 'আপনা হকের সাথে কথা বলুন',
    talkSub: 'আপনার কাজ, মজুরি বা পেমেন্ট সম্পর্কে জানুন।',
    stillOwed: 'বকেয়া পাওনা',
    earnedToDate: 'এ পর্যন্ত আয়',
    totalEarned: 'এ পর্যন্ত আয়',
    received: 'প্রাপ্ত টাকা',
    breakdown: 'বিবরণ',
    activeAgreement: 'সক্রিয় চুক্তি',
    activeStatus: 'সক্রিয়',
    recentActivity: 'সাম্প্রতিক কাজকর্ম',
    iWorkedToday: 'আমি আজ কাজ করেছি',
    recordedToday: 'আজ রেকর্ড হয়েছে',
    viewAgreement: 'চুক্তি দেখুন',
    seeAll: 'সব দেখুন',
    daysRecorded: 'দিন রেকর্ড হয়েছে',
    daysLabel: 'দিন',
    dayLabel: 'দিন',
    perDay: '/ দিন',
    agreedWorkingDays: 'সম্মত কাজের দিন',
    workRecorded: 'কাজ রেকর্ড হয়েছে',
    todayLabel: 'আজ',
    employerConfirmed: 'ঠিকাদার নিশ্চিত করেছেন',
    awaitingConfirmation: 'নিশ্চিতকরণের অপেক্ষায়',
    paymentRecorded: 'পেমেন্ট রেকর্ড হয়েছে',
    advanceReceived: 'অগ্রিম নেওয়া হয়েছে',
    agreementConfirmed: 'চুক্তি নিশ্চিত হয়েছে',
    goodMorningSuresh: 'সুপ্রভাত, সুরেশ',
    switchRole: 'বদলান',
    pendingReview: 'অপেক্ষমান পর্যালোচনা',
    activeWorkers: 'সক্রিয় কর্মী',
    agreementsCountLabel: 'চুক্তি',
    paidOut: 'মোট প্রদান',
    createAgreement: 'চুক্তি তৈরি করুন',
    recordPayment: 'পেমেন্ট লিখুন',
    confirmedStatus: 'নিশ্চিত',
    pendingStatus: 'অপেক্ষমান',
    confirmDay: 'দিন নিশ্চিত করুন',
    dayConfirmed: 'নিশ্চিত হয়েছে',
    reviewAction: 'দেখুন',
    daysConfirmed: 'দিন নিশ্চিত',
    workRecordsTitle: 'কাজের রেকর্ড',
    voiceLog: 'ভয়েস লগ',
    confirmPendingWork: 'অপেক্ষমান কাজ নিশ্চিত করুন',
    recordedForTodayAwaiting: 'আজকের জন্য রেকর্ড হয়েছে • ঠিকাদারের নিশ্চিতকরণ বাকি',
    orSayWorkedToday: 'অথবা বলুন: “আমি আজ কাজ করেছি।”',
    recordedLabel: 'রেকর্ডকৃত',
    confirmedLabel: 'নিশ্চিত',
    pendingLabel: 'অপেক্ষমান',
    attendanceHistory: 'হাজিরার ইতিহাস',
    statusWorkerReported: 'কর্মী রিপোর্ট করেছেন',
    statusEmployerConfirmed: 'ঠিকাদার নিশ্চিত করেছেন',
    wagesAndLedger: 'মজুরি ও খাতা',
    paymentsAndOwed: 'পেমেন্ট ও বকেয়া',
    askApnaHaq: 'আপনা হককে জিজ্ঞাসা করুন',
    howMuchOwedQuestion: 'আমার আর কত টাকা পাওনা আছে?',
    confirmedDaysLabel: 'নিশ্চিত দিন',
    pendingVerification: 'যাচাইয়ের অপেক্ষায়',
    contractTotal: 'চুক্তির মোট টাকা',
    paymentsReceivedLabel: 'প্রাপ্ত পেমেন্ট',
    advancesLabel: 'অগ্রিম',
    owedNotePrefix: 'আপনার নিশ্চিত কাজের দিন এবং পেমেন্টের ভিত্তিতে,',
    owedNoteSuffix: 'বকেয়া রয়েছে।',
    recordAdvance: 'অগ্রিম লিখুন',
    paymentHistory: 'পেমেন্ট ইতিহাস',
    agreementsHeader: 'চুক্তি',
    mutualRecord: 'যৌথ রেকর্ড',
    agreedLabel: 'সম্মত',
    compareLabel: 'তুলনা করুন',
    agreementAcknowledged: 'চুক্তি সফলভাবে স্বীকৃত হয়েছে।',
    wageDifferenceDetected: 'মজুরিতে পার্থক্য পাওয়া গেছে',
    wageDifferenceBody:
      'যৌথ স্বীকৃতির আগে উভয় পক্ষকে একই দৈনিক মজুরিতে সম্মত হতে হবে।',
    workerReportedLabel: 'কর্মী জানিয়েছেন',
    employerReportedLabel: 'ঠিকাদার জানিয়েছেন',
    agreeLabel: 'সম্মত হন',
    digitalWorkAgreement: 'ডিজিটাল কাজের চুক্তি',
    readAloud: 'পড়ে শুনুন',
    readingAloud: 'পড়া হচ্ছে...',
    dailyWageLabel: 'দৈনিক মজুরি',
    agreedDaysLabel: 'সম্মত দিন',
    expectedEarningsLabel: 'প্রত্যাশিত আয়',
    paymentScheduleLabel: 'পেমেন্টের সময়সূচী',
    conditionsLabel: 'শর্তাবলী',
    editTerms: 'শর্ত বদলান',
    independentAcknowledgements: 'স্বতন্ত্র স্বীকৃতি',
    workerRoleLabel: 'কর্মী',
    employerRoleLabel: 'নিয়োগকর্তা',
    shareRecord: 'রেকর্ড শেয়ার করুন',
    employerView: 'ঠিকাদার ভিউ',
    legalDisclaimer:
      'দ্রষ্টব্য: এটি উভয় পক্ষের মধ্যে একটি ডিজিটাল স্বীকৃতি, সরকারি পরিচয়পত্র বা নিশ্চিত পেমেন্ট নয়।',
    simulatedVoiceBadge: 'সিমুলেটেড ভয়েস • ডেমো ডেটা',
    voiceTabListening: 'শুনছে',
    voiceTabProcessing: 'প্রসেসিং',
    voiceTabConfirm: 'নিশ্চিত',
    voiceTabClarify: 'স্পষ্ট করুন',
    voiceTabErrors: 'ত্রুটি',
    listeningTitle: 'শুনছি...',
    listeningSub: 'আপনার কাজ সম্পর্কে বলুন।',
    liveTranscription: 'লাইভ ট্রান্সক্রিপশন',
    tapPhraseToSpeak: 'বলতে একটি বাক্য ট্যাপ করুন',
    understandingWords: 'আপনার কথা বোঝা হচ্ছে...',
    checkingWageAndDays: 'দৈনিক মজুরি এবং কাজের দিন যাচাই হচ্ছে',
    viewResult: 'ফলাফল দেখুন',
    youSaid: 'আপনি বলেছেন',
    apnaHaqUnderstood: 'আপনা হক বুঝেছে',
    yesCorrect: 'হ্যাঁ, এটি সঠিক',
    changeDetails: 'বিস্তারিত বদলান',
    clarificationNeeded: 'স্পষ্টীকরণ প্রয়োজন',
    clarificationQuestion: 'টাকার পরিমাণ স্পষ্ট শুনতে পাইনি। আবার বলবেন?',
    clarificationHint:
      'অস্পষ্ট কথা স্বয়ংক্রিয়ভাবে সেভ হয় না। মাইকে ট্যাপ করে আবার বলুন বা নিচে লিখুন।',
    confirmAmount: 'টাকা নিশ্চিত করুন',
    repeatAmount: 'আবার বলুন',
    enterDetailsManually: 'নিজে বিস্তারিত লিখুন',
    cancelLabel: 'বাতিল করুন',
    typeManually: 'হাতে লিখুন',
    amountRupees: 'পরিমাণ (₹)',
    paidByNoteOptional: 'প্রদানকারী / নোট (ঐচ্ছিক)',
    savePayment: 'পেমেন্ট সেভ করুন',
    saveAdvance: 'অগ্রিম সেভ করুন',
    speakInstead: 'বলে রেকর্ড করুন (আপনা হক)',
    updateAgreementTerms: 'চুক্তির শর্ত আপডেট করুন',
    saveMutualTerms: 'যৌথ শর্ত সেভ করুন',
    shareMutualRecord: 'যৌথ রেকর্ড শেয়ার করুন',
    copyRecordSummary: 'রেকর্ড সারাংশ কপি করুন',
    resetDemo: 'ডেমো রিসেট করুন',
    recordedDaysShort: 'রেকর্ডকৃত দিন',
    activePerspective: 'সক্রিয় ভূমিকা',
    languageScript: 'ভাষা নির্বাচন',
    allSevenScreens: 'সব ৭টি ইন্টারঅ্যাক্টিভ স্ক্রিন',
  },
  ne: {
    code: 'ne',
    shortBadge: 'ने',
    nativeName: 'नेपाली',
    speechLang: 'ne-NP',
    tagline: 'तपाईंको काम। तपाईंको आवाज। तपाईंको हक।',
    demoDataBadge: 'डेमो डेटा',
    voiceGuide: 'आवाज गाइड',
    greeting: 'नमस्ते',
    welcomeTitle: 'तपाईंको काम महत्वपूर्ण छ। हरेक दिनको हिसाब राख्नुहोस्।',
    welcomeSub:
      'बोलेरै आफ्नो काम, ज्याला र भुक्तानीको स्पष्ट र आपसी सहमतिको रेकर्ड राख्नुहोस्।',
    chooseLang: 'आफ्नो भाषा छान्नुहोस्',
    listen: 'सुन्नुहोस्',
    continueAs: 'अगाडि बढ्नुहोस्',
    workerTitle: 'म एक कामदार हुँ',
    workerSub: 'कामका दिन, ज्याला र बाँकी रकम हेर्नुहोस्',
    empTitle: 'म एक ठेकेदार / रोजगारदाता हुँ',
    empSub: 'काम पुष्टि गर्नुहोस् र भुक्तानी राख्नुहोस्',
    voiceCta: 'आवाजबाट सुरु गर्नुहोस्',
    preview: 'नेपाली परिचय बज्दैछ...',
    navHome: 'होम',
    navOverview: 'सारांश',
    navAgreements: 'सम्झौता',
    navRecords: 'रेकर्ड',
    navReviews: 'समीक्षा',
    navPayments: 'भुक्तानी',
    navProfile: 'प्रोफाइल',
    talkTitle: 'अप्ना हकसँग कुरा गर्नुहोस्',
    talkSub: 'आफ्नो काम, ज्याला वा भुक्तानीबारे सोध्नुहोस्।',
    stillOwed: 'बाँकी रकम',
    earnedToDate: 'अहिलेसम्मको कमाइ',
    totalEarned: 'अहिलेसम्मको कमाइ',
    received: 'प्राप्त रकम',
    breakdown: 'विवरण',
    activeAgreement: 'सक्रिय सम्झौता',
    activeStatus: 'सक्रिय',
    recentActivity: 'हालको गतिविधि',
    iWorkedToday: 'मैले आज काम गरें',
    recordedToday: 'आज दर्ता भयो',
    viewAgreement: 'सम्झौता हेर्नुहोस्',
    seeAll: 'सबै हेर्नुहोस्',
    daysRecorded: 'दिन दर्ता भयो',
    daysLabel: 'दिन',
    dayLabel: 'दिन',
    perDay: '/ दिन',
    agreedWorkingDays: 'तय कामका दिन',
    workRecorded: 'काम दर्ता भयो',
    todayLabel: 'आज',
    employerConfirmed: 'ठेकेदारले पुष्टि गर्यो',
    awaitingConfirmation: 'पुष्टिको पर्खाइमा',
    paymentRecorded: 'भुक्तानी दर्ता भयो',
    advanceReceived: 'पेश्की प्राप्त भयो',
    agreementConfirmed: 'सम्झौता पक्का भयो',
    goodMorningSuresh: 'शुभप्रभात, सुरेश',
    switchRole: 'बदल्नुहोस्',
    pendingReview: 'बाँकी समीक्षा',
    activeWorkers: 'सक्रिय कामदार',
    agreementsCountLabel: 'सम्झौताहरू',
    paidOut: 'जम्मा भुक्तानी',
    createAgreement: 'सम्झौता बनाउनुहोस्',
    recordPayment: 'भुक्तानी दर्ता गर्नुहोस्',
    confirmedStatus: 'पुष्ट',
    pendingStatus: 'बाँकी',
    confirmDay: 'दिन पुष्टि गर्नुहोस्',
    dayConfirmed: 'पुष्ट भयो',
    reviewAction: 'हेर्नुहोस्',
    daysConfirmed: 'दिन पुष्ट',
    workRecordsTitle: 'कामको रेकर्ड',
    voiceLog: 'आवाज रेकर्ड',
    confirmPendingWork: 'बाँकी काम पुष्टि गर्नुहोस्',
    recordedForTodayAwaiting: 'आजको लागि दर्ता • ठेकेदारको पुष्टि बाँकी',
    orSayWorkedToday: 'वा भन्नुहोस्: “मैले आज काम गरें।”',
    recordedLabel: 'दर्ता',
    confirmedLabel: 'पुष्ट',
    pendingLabel: 'बाँकी',
    attendanceHistory: 'हाजिरी इतिहास',
    statusWorkerReported: 'कामदारले दर्ता गरेको',
    statusEmployerConfirmed: 'ठेकेदारले पुष्टि गरेको',
    wagesAndLedger: 'ज्याला र खाता',
    paymentsAndOwed: 'भुक्तानी र बाँकी',
    askApnaHaq: 'अप्ना हकलाई सोध्नुहोस्',
    howMuchOwedQuestion: 'मलाई अझै कति पैसा आउन बाँकी छ?',
    confirmedDaysLabel: 'पुष्ट दिनहरू',
    pendingVerification: 'पुष्टिको पर्खाइमा',
    contractTotal: 'सम्झौताको जम्मा रकम',
    paymentsReceivedLabel: 'प्राप्त भुक्तानी',
    advancesLabel: 'पेश्की',
    owedNotePrefix: 'तपाईंको पुष्ट कामका दिन र दर्ता भुक्तानीको आधारमा,',
    owedNoteSuffix: 'बाँकी छ।',
    recordAdvance: 'पेश्की दर्ता गर्नुहोस्',
    paymentHistory: 'भुक्तानी इतिहास',
    agreementsHeader: 'सम्झौताहरू',
    mutualRecord: 'आपसी रेकर्ड',
    agreedLabel: 'सहमत',
    compareLabel: 'तुलना गर्नुहोस्',
    agreementAcknowledged: 'सम्झौता सफलतापूर्वक स्वीकार गरियो।',
    wageDifferenceDetected: 'ज्यालामा फरक भेटियो',
    wageDifferenceBody:
      'आपसी सहमति हुनु अघि दुवै पक्ष एउटै दैनिक ज्यालामा सहमत हुनुपर्छ।',
    workerReportedLabel: 'कामदारले बताएको',
    employerReportedLabel: 'ठेकेदारले बताएको',
    agreeLabel: 'सहमत हुनुहोस्',
    digitalWorkAgreement: 'डिजिटल कार्य सम्झौता',
    readAloud: 'पढेर सुन्नुहोस्',
    readingAloud: 'पढ्दैछ...',
    dailyWageLabel: 'दैनिक ज्याला',
    agreedDaysLabel: 'तय दिनहरू',
    expectedEarningsLabel: 'अनुमानित कमाइ',
    paymentScheduleLabel: 'भुक्तानी तालिका',
    conditionsLabel: 'शर्तहरू',
    editTerms: 'शर्त बदल्नुहोस्',
    independentAcknowledgements: 'स्वतन्त्र पुष्टि',
    workerRoleLabel: 'कामदार',
    employerRoleLabel: 'रोजगारदाता',
    shareRecord: 'रेकर्ड शेयर गर्नुहोस्',
    employerView: 'ठेकेदार दृश्य',
    legalDisclaimer:
      'नोट: यो दुई पक्ष बीचको डिजिटल सहमति हो, सरकारी परिचयपत्र वा भुक्तानीको ग्यारेन्टी होइन।',
    simulatedVoiceBadge: 'सिम्युलेटेड आवाज • डेमो डेटा',
    voiceTabListening: 'सुन्दै',
    voiceTabProcessing: 'प्रोसेसिङ',
    voiceTabConfirm: 'पुष्टि',
    voiceTabClarify: 'स्पष्ट',
    voiceTabErrors: 'त्रुटि',
    listeningTitle: 'सुन्दैछु...',
    listeningSub: 'आफ्नो कामबारे भन्नुहोस्।',
    liveTranscription: 'लाइभ ट्रान्सक्रिप्शन',
    tapPhraseToSpeak: 'बोल्न वाक्य छान्नुहोस्',
    understandingWords: 'तपाईंको कुरा बुझिँदैछ...',
    checkingWageAndDays: 'दैनिक ज्याला र कामका दिन जाँच हुँदैछ',
    viewResult: 'नतिजा हेर्नुहोस्',
    youSaid: 'तपाईंले भन्नुभयो',
    apnaHaqUnderstood: 'अप्ना हकले बुझ्यो',
    yesCorrect: 'हो, त्यो ठीक छ',
    changeDetails: 'विवरण बदल्नुहोस्',
    clarificationNeeded: 'स्पष्टीकरण आवश्यक',
    clarificationQuestion: 'रकम स्पष्ट सुनिएन। कृपया फेरि भन्नुहोस्?',
    clarificationHint:
      'अस्पष्ट कुरा आफैं सेभ हुँदैन। माइक थिचेर फेरि भन्नुहोस् वा तल लेख्नुहोस्।',
    confirmAmount: 'रकम पुष्टि गर्नुहोस्',
    repeatAmount: 'फेरि भन्नुहोस्',
    enterDetailsManually: 'विवरण आफैं लेख्नुहोस्',
    cancelLabel: 'रद्द गर्नुहोस्',
    typeManually: 'हातले लेख्नुहोस्',
    amountRupees: 'रकम (₹)',
    paidByNoteOptional: 'भुक्तानीकर्ता / नोट (ऐच्छिक)',
    savePayment: 'भुक्तानी सेभ गर्नुहोस्',
    saveAdvance: 'पेश्की सेभ गर्नुहोस्',
    speakInstead: 'बोलेर दर्ता गर्नुहोस् (अप्ना हक)',
    updateAgreementTerms: 'सम्झौताका शर्त बदल्नुहोस्',
    saveMutualTerms: 'आपसी शर्त सेभ गर्नुहोस्',
    shareMutualRecord: 'आपसी रेकर्ड शेयर गर्नुहोस्',
    copyRecordSummary: 'रेकर्ड सारांश कपी गर्नुहोस्',
    resetDemo: 'डेमो रिसेट गर्नुहोस्',
    recordedDaysShort: 'दर्ता दिनहरू',
    activePerspective: 'सक्रिय भूमिका',
    languageScript: 'भाषा छान्नुहोस्',
    allSevenScreens: 'सबै ७ अन्तरक्रियात्मक स्क्रिन',
  },
};

export function speakPhrase(text: string, langCode: LanguageCode) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = COPY_BY_LANG[langCode].speechLang;
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful no-op in restricted browser contexts
  }
}
