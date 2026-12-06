// GVLC WhatsApp Co-Pilot v5.0 — 7-Language Script Library
// Languages: Hindi (hi), English (en), Bengali (bn), Bhojpuri (bho), Kannada (kn), Tamil (ta), Telugu (te)

const SUPPORTED_LANGUAGES = [
  { code: "hi", label: "हिंदी (Hindi)", short: "हिंदी" },
  { code: "en", label: "English", short: "EN" },
  { code: "bn", label: "বাংলা (Bengali)", short: "বাংলা" },
  { code: "bho", label: "भोजपुरी (Bhojpuri)", short: "भोजपुरी" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)", short: "ಕನ್ನಡ" },
  { code: "ta", label: "தமிழ் (Tamil)", short: "தமிழ்" },
  { code: "te", label: "తెలుగు (Telugu)", short: "తెలుగు" }
];

const DEFAULT_BRAND_PROFILE = {
  creatorName: "Akshay Shringi",
  cityBadge: "Designed in Ahmedabad",
  subtitle: "Godrej Vishesh Labh Club"
};

const GVLC_SCRIPTS = {
  "kyc": {
    "shortcut": "/kyc",
    "title": "KYC Verification Sent",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "Keyword: \"KYC\" / \"केवाईसी\"",
    "groupTemplate": "Kindly verify the KYC - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nआपके KYC वेरिफिकेशन की रिक्वेस्ट कंपनी में शेयर कर दी गई है। हमारी आईटी टीम जल्द ही आपके अकाउंट को वेरिफाई करेगी।\n\nधन्यवाद।",
      "en": "Dear Carpenter,\n\nYour KYC verification request has been shared with the company. Our IT team will verify your account soon.\n\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\n\nআপনার KYC ভেরিফিকেশনের অনুরোধ কোম্পানিতে পাঠানো হয়েছে। আমাদের আইটি টিম শীঘ্রই আপনার অ্যাকাউন্ট ভেরিফাই করবে।\n\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n\nराउर KYC वेरिफिकेशन के रिक्वेस्ट कंपनी में भेज दिहल गइल बा। हमार आईटी टीम जल्दीए राउर अकाउंट वेरिफाई कर दी।\n\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nನಿಮ್ಮ KYC ಪರಿಶೀಲನೆ ವಿನಂತಿಯನ್ನು ಕಂಪನಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ನಮ್ಮ ಐಟಿ ತಂಡ ಶೀಘ್ರದಲ್ಲೇ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.\n\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n\nஉங்கள் KYC சரிபார்ப்பு கோரிக்கை நிறுவனத்திற்கு அனுப்பப்பட்டுள்ளது. எங்கள் ஐடி குழு விரைவில் உங்கள் கணக்கை சரிபார்க்கும்.\n\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nమీ KYC వెరిఫికేషన్ అభ్యర్థన కంపెనీకి పంపబడింది. మా ఐటీ బృందం త్వరలోనే మీ ఖాతాను వెరిఫై చేస్తుంది.\n\nధన్యవాదాలు."
    }
  },
  "kyc_steps": {
    "shortcut": "/kycsteps",
    "title": "How to Complete Aadhaar KYC in App",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "New user / eKYC not submitted",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nआप सभी से अनुरोध है कि कृपया अपने GVLC (Godrej Vishesh Labh Club) ऐप में आधार कार्ड की KYC प्रक्रिया जल्द से जल्द पूरी करें।\n\nKYC अपडेट करने के लिए नीचे दिए गए आसान स्टेप्स फॉलो करें:\n\n1. सबसे पहले GVLC ऐप खोलें।\n2. ऊपर बाईं तरफ दिए गए Menu (☰) बटन पर क्लिक करें।\n3. My Profile ऑप्शन पर क्लिक करें।\n4. इसके बाद KYC Details पर क्लिक करें।\n5. अपना आधार कार्ड नंबर दर्ज करें।\n6. आधार कार्ड के Front Side और Back Side की साफ फोटो अपलोड करें।\n7. अंत में Submit बटन पर क्लिक करें।\n\n✅ KYC सबमिट करने के बाद आपके आधार कार्ड की जानकारी का सत्यापन (Verification) एक सप्ताह के भीतर पूरा कर दिया जाएगा।\n\nधन्यवाद!\nटीम Godrej GVLC",
      "en": "Dear Carpenter,\n\nPlease complete your Aadhaar Card KYC in the GVLC (Godrej Vishesh Labh Club) app at the earliest.\n\nFollow these simple steps to update your KYC:\n\n1. Open the GVLC app.\n2. Tap the Menu (☰) button at the top left.\n3. Select \"My Profile\".\n4. Tap \"KYC Details\".\n5. Enter your Aadhaar Card number.\n6. Upload clear photos of both the Front Side and Back Side of your Aadhaar Card.\n7. Tap \"Submit\".\n\n✅ Once submitted, your Aadhaar verification will be completed within one week.\n\nThank you!\nTeam Godrej GVLC",
      "bn": "প্রিয় কার্পেন্টার,\n\nঅনুগ্রহ করে যত তাড়াতাড়ি সম্ভব আপনার GVLC (Godrej Vishesh Labh Club) অ্যাপে আধার কার্ডের KYC সম্পূর্ণ করুন।\n\nKYC আপডেট করতে নিচের সহজ ধাপগুলি অনুসরণ করুন:\n\n1. প্রথমে GVLC অ্যাপ খুলুন।\n2. উপরে বামদিকে Menu (☰) বাটনে ক্লিক করুন।\n3. My Profile অপশনে ক্লিক করুন।\n4. এরপর KYC Details-এ ক্লিক করুন।\n5. আপনার আধার কার্ড নম্বর লিখুন।\n6. আধার কার্ডের সামনের এবং পিছনের পরিষ্কার ছবি আপলোড করুন।\n7. শেষে Submit বাটনে ক্লিক করুন।\n\n✅ সাবমিট করার এক সপ্তাহের মধ্যে আপনার আধার ভেরিফিকেশন সম্পন্ন হবে।\n\nধন্যবাদ!\nটিম Godrej GVLC",
      "bho": "प्रिय कारपेंटर जी,\n\nरउआ से निवेदन बा कि कृपया अपना GVLC (Godrej Vishesh Labh Club) ऐप में आधार कार्ड के KYC जल्दी से जल्दी पूरा करीं।\n\nKYC अपडेट करे खातिर ई आसान स्टेप फॉलो करीं:\n\n1. सबसे पहिले GVLC ऐप खोलीं।\n2. ऊपर बायां तरफ के Menu (☰) बटन पर क्लिक करीं।\n3. My Profile ऑप्शन पर क्लिक करीं।\n4. एकरा बाद KYC Details पर क्लिक करीं।\n5. आपन आधार कार्ड नंबर डालीं।\n6. आधार कार्ड के आगे आ पीछे के साफ फोटो अपलोड करीं।\n7. अंत में Submit बटन पर क्लिक करीं।\n\n✅ सबमिट कइला के बाद एक हफ्ता के भीतर राउर आधार वेरिफिकेशन पूरा हो जाई।\n\nधन्यवाद!\nटीम Godrej GVLC",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nದಯವಿಟ್ಟು ಆದಷ್ಟು ಬೇಗ ನಿಮ್ಮ GVLC (Godrej Vishesh Labh Club) ಆ್ಯಪ್‌ನಲ್ಲಿ ಆಧಾರ್ ಕಾರ್ಡ್ KYC ಪೂರ್ಣಗೊಳಿಸಿ.\n\nKYC ಅಪ್‌ಡೇಟ್ ಮಾಡಲು ಈ ಸುಲಭ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ:\n\n1. ಮೊದಲು GVLC ಆ್ಯಪ್ ತೆರೆಯಿರಿ.\n2. ಮೇಲಿನ ಎಡಭಾಗದಲ್ಲಿರುವ Menu (☰) ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.\n3. My Profile ಆಯ್ಕೆ ಮಾಡಿ.\n4. ನಂತರ KYC Details ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.\n5. ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.\n6. ಆಧಾರ್ ಕಾರ್ಡ್‌ನ ಮುಂಭಾಗ ಮತ್ತು ಹಿಂಭಾಗದ ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.\n7. ಕೊನೆಗೆ Submit ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.\n\n✅ ಸಲ್ಲಿಸಿದ ಒಂದು ವಾರದೊಳಗೆ ನಿಮ್ಮ ಆಧಾರ್ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.\n\nಧನ್ಯವಾದಗಳು!\nತಂಡ Godrej GVLC",
      "ta": "அன்புள்ள தச்சர்,\n\nதயவுசெய்து உங்கள் GVLC (Godrej Vishesh Labh Club) செயலியில் ஆதார் அட்டை KYC-ஐ விரைவில் முடிக்கவும்.\n\nKYC புதுப்பிக்க கீழே உள்ள எளிய படிகளைப் பின்பற்றவும்:\n\n1. முதலில் GVLC செயலியைத் திறக்கவும்.\n2. மேல் இடதுபுறத்தில் உள்ள Menu (☰) பட்டனைக் கிளிக் செய்யவும்.\n3. My Profile என்பதைத் தேர்ந்தெடுக்கவும்.\n4. பின்னர் KYC Details என்பதைக் கிளிக் செய்யவும்.\n5. உங்கள் ஆதார் அட்டை எண்ணை உள்ளிடவும்.\n6. ஆதார் அட்டையின் முன் மற்றும் பின் பக்கங்களின் தெளிவான புகைப்படத்தைப் பதிவேற்றவும்.\n7. இறுதியில் Submit பட்டனைக் கிளிக் செய்யவும்.\n\n✅ சமர்ப்பித்த ஒரு வாரத்திற்குள் உங்கள் ஆதார் சரிபார்ப்பு நிறைவடையும்.\n\nநன்றி!\nகுழு Godrej GVLC",
      "te": "ప్రియమైన కార్పెంటర్,\n\nదయచేసి వీలైనంత త్వరగా మీ GVLC (Godrej Vishesh Labh Club) యాప్‌లో ఆధార్ కార్డ్ KYC పూర్తి చేయండి.\n\nKYC అప్‌డేట్ చేయడానికి ఈ సులభమైన దశలను అనుసరించండి:\n\n1. ముందుగా GVLC యాప్ తెరవండి.\n2. పై ఎడమవైపు ఉన్న Menu (☰) బటన్‌పై క్లిక్ చేయండి.\n3. My Profile ఆప్షన్ ఎంచుకోండి.\n4. ఆ తర్వాత KYC Details పై క్లిక్ చేయండి.\n5. మీ ఆధార్ కార్డ్ నంబర్ నమోదు చేయండి.\n6. ఆధార్ కార్డ్ ముందు మరియు వెనుక భాగాల స్పష్టమైన ఫోటోలను అప్‌లోడ్ చేయండి.\n7. చివరగా Submit బటన్‌పై క్లిక్ చేయండి.\n\n✅ సబ్మిట్ చేసిన ఒక వారంలోపు మీ ఆధార్ వెరిఫికేషన్ పూర్తవుతుంది.\n\nధన్యవాదాలు!\nటీమ్ Godrej GVLC"
    }
  },
  "kyc_rejected": {
    "shortcut": "/kycrej",
    "title": "KYC Rejected (Re-upload Aadhaar Guide)",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "KYC Rejected in Detailed Sales Report",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nआपका आधार कार्ड eKYC किसी कारणवश अस्वीकृत (Rejected) हो गया है। कृपया नीचे दिए गए स्टेप्स फॉलो करके अपना आधार कार्ड दोबारा साफ फोटो के साथ अपलोड करें:\n\n1. GVLC ऐप खोलें → Menu (☰) → My Profile → KYC Details पर जाएं।\n2. अपना सही आधार कार्ड नंबर दर्ज करें।\n3. आधार कार्ड के Front और Back Side की साफ़ फोटो अपलोड करके Submit करें।\n\n✅ दोबारा सबमिट करने के बाद कृपया मुझे WhatsApp पर बताएं ताकि मैं आपका KYC जल्दी वेरिफाई करवा सकूँ।\n\nधन्यवाद!\nटीम Godrej GVLC",
      "en": "Dear Carpenter,\n\nYour Aadhaar Card eKYC has been rejected. Please re-upload your Aadhaar details clearly by following these steps:\n\n1. Open GVLC app → Menu (☰) → My Profile → KYC Details.\n2. Enter your correct Aadhaar Card number.\n3. Upload clear photos of both Front and Back sides of your Aadhaar Card and tap Submit.\n\n✅ Once resubmitted, please inform me on WhatsApp so I can get your KYC verified quickly.\n\nThank you!\nTeam Godrej GVLC",
      "bn": "প্রিয় কার্পেন্টার,\n\nআপনার আধার কার্ড eKYC বাতিল (Rejected) হয়েছে। অনুগ্রহ করে নিচের ধাপগুলি অনুসরণ করে আবার পরিষ্কার ছবি আপলোড করুন:\n\n1. GVLC অ্যাপ খুলুন → Menu (☰) → My Profile → KYC Details-এ যান।\n2. আপনার সঠিক আধার নম্বর লিখুন।\n3. আধার কার্ডের সামনের এবং পিছনের পরিষ্কার ছবি আপলোড করে Submit করুন।\n\n✅ পুনরায় সাবমিট করার পর আমাকে WhatsApp-এ জানান যাতে দ্রুত ভেরিফিকেশন করা যায়।\n\nধন্যবাদ!\nটিম Godrej GVLC",
      "bho": "प्रिय कारपेंटर जी,\n\nराउर आधार कार्ड eKYC रिजेक्ट हो गइल बा। कृपया नीचे दिहल स्टेप फॉलो करके आपन आधार कार्ड दोबारा साफ फोटो के साथ अपलोड करीं:\n\n1. GVLC ऐप खोलीं → Menu (☰) → My Profile → KYC Details में जाईं।\n2. आपन सही आधार नंबर डालीं।\n3. आधार के आगे आ पीछे के साफ फोटो अपलोड करके Submit करीं।\n\n✅ दोबारा सबमिट कइला के बाद हमरा WhatsApp पर बताईं ताकि हम जल्दी वेरिफाई करवा सकीं।\n\nधन्यवाद!\nटीम Godrej GVLC",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್ eKYC ತಿರಸ್ಕರಿಸಲ್ಪಟ್ಟಿದೆ (Rejected). ದಯವಿಟ್ಟು ಈ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ ಮತ್ತೊಮ್ಮೆ ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ:\n\n1. GVLC ಆ್ಯಪ್ ತೆರೆಯಿರಿ → Menu (☰) → My Profile → KYC Details ಗೆ ಹೋಗಿ.\n2. ನಿಮ್ಮ ಸರಿಯಾದ ಆಧಾರ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.\n3. ಆಧಾರ್ ಕಾರ್ಡ್‌ನ ಮುಂಭಾಗ ಮತ್ತು ಹಿಂಭಾಗದ ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ Submit ಒತ್ತಿ.\n\n✅ ಮರುಸಲ್ಲಿಸಿದ ನಂತರ ದಯವಿಟ್ಟು WhatsApp ನಲ್ಲಿ ತಿಳಿಸಿ.\n\nಧನ್ಯವಾದಗಳು!\nತಂಡ Godrej GVLC",
      "ta": "அன்புள்ள தச்சர்,\n\nஉங்கள் ஆதார் அட்டை eKYC நிராகரிக்கப்பட்டுள்ளது (Rejected). கீழே உள்ள படிகளைப் பின்பற்றி மீண்டும் தெளிவான புகைப்படத்தைப் பதிவேற்றவும்:\n\n1. GVLC செயலியைத் திறந்து Menu (☰) → My Profile → KYC Details செல்லவும்.\n2. சரியான ஆதார் எண்ணை உள்ளிடவும்.\n3. ஆதார் அட்டையின் முன் மற்றும் பின் பக்கங்களின் தெளிவான புகைப்படத்தைப் பதிவேற்றி Submit செய்யவும்.\n\n✅ மீண்டும் சமர்ப்பித்த பிறகு WhatsApp-இல் தெரிவிக்கவும்.\n\nநன்றி!\nகுழு Godrej GVLC",
      "te": "ప్రియమైన కార్పెంటర్,\n\nమీ ఆధార్ కార్డ్ eKYC తిరస్కరించబడింది (Rejected). దయచేసి ఈ దశలను అనుసరించి మళ్ళీ స్పష్టమైన ఫోటోను అప్‌లోడ్ చేయండి:\n\n1. GVLC యాప్ తెరిచి Menu (☰) → My Profile → KYC Details కి వెళ్ళండి.\n2. మీ సరైన ఆధార్ నంబర్ నమోదు చేయండి.\n3. ఆధార్ కార్డ్ ముందు మరియు వెనుక భాగాల స్పష్టమైన ఫోటోలు అప్‌లోడ్ చేసి Submit నొక్కండి.\n\n✅ మళ్ళీ సబ్మిట్ చేసిన తర్వాత నాకు WhatsApp లో తెలియజేయండి.\n\nధన్యవాదాలు!\nటీమ్ Godrej GVLC"
    }
  },
  "resubmit_kyc": {
    "shortcut": "/resubmitkyc",
    "title": "Resubmit KYC (Aadhaar Re-uploaded)",
    "category": "Conditions (Excel)",
    "keywordsHint": "Aadhaar re-uploaded",
    "groupTemplate": "The carpenter has resubmitted the Aadhaar details - Kindly clear KYC - [ID_OR_MOBILE]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nआपके दोबारा सबमिट किए गए KYC वेरिफिकेशन की रिक्वेस्ट कंपनी में शेयर कर दी गई है। हमारी आईटी टीम जल्द ही आपके अकाउंट को वेरिफाई करेगी।\n\nधन्यवाद।",
      "en": "Dear Carpenter,\n\nYour resubmitted KYC verification request has been shared with the company. Our IT team will verify your account soon.\n\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\n\nআপনার পুনরায় জমা দেওয়া KYC ভেরিফিকেশনের অনুরোধ কোম্পানিতে পাঠানো হয়েছে। আমাদের আইটি টিম শীঘ্রই আপনার অ্যাকাউন্ট ভেরিফাই করবে।\n\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n\nराउर दोबारा सबमिट कइल KYC वेरिफिकेशन के रिक्वेस्ट कंपनी में भेज दिहल गइल बा। हमार आईटी टीम जल्दीए राउर अकाउंट वेरिफाई कर दी।\n\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nನೀವು ಮರುಸಲ್ಲಿಸಿದ KYC ಪರಿಶೀಲನೆ ವಿನಂತಿಯನ್ನು ಕಂಪನಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ನಮ್ಮ ಐಟಿ ತಂಡ ಶೀಘ್ರದಲ್ಲೇ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.\n\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n\nநீங்கள் மீண்டும் சமர்ப்பித்த KYC சரிபார்ப்பு கோரிக்கை நிறுவனத்திற்கு அனுப்பப்பட்டுள்ளது. எங்கள் ஐடி குழு விரைவில் சரிபார்க்கும்.\n\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nమీరు మళ్ళీ సబ్మిట్ చేసిన KYC వెరిఫికేషన్ అభ్యర్థన కంపెనీకి పంపబడింది. మా ఐటీ బృందం త్వరలోనే వెరిఫై చేస్తుంది.\n\nధన్యవాదాలు."
    }
  },
  "cc_verification": {
    "shortcut": "/cc",
    "title": "CC Verification (Pending Admin)",
    "category": "Verification Cases",
    "keywordsHint": "Account verification → CC",
    "groupTemplate": "Kindly clear the CC Verification - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर/कॉन्ट्रैक्टर जी,\n\nआपके *Customer Care Verification* का अनुरोध कंपनी को भेज दिया गया है। जल्द ही आपको कंपनी के *टोल-फ्री नंबर* से कॉल प्राप्त होगी।\n\nकृपया कॉल अवश्य रिसीव करें तथा अपने आवश्यक विवरण सही-सही बताकर अपना *Customer Care Verification* पूरा करें।\n\nधन्यवाद।\n\n*टीम, Godrej Vishesh Labh Club*",
      "en": "Dear Carpenter/Contractor,\n\nYour *Customer Care Verification* request has been sent to the company. You will soon receive a call from the company's *toll-free number*.\n\nPlease answer the call and share your required details accurately to complete your *Customer Care Verification*.\n\nThank you.\n\n*Team, Godrej Vishesh Labh Club*",
      "bn": "প্রিয় কার্পেন্টার/কন্ট্রাক্টর,\n\nআপনার *Customer Care Verification*-এর অনুরোধ কোম্পানিতে পাঠানো হয়েছে। শীঘ্রই কোম্পানির *টোল-ফ্রি নম্বর* থেকে আপনার কাছে কল আসবে।\n\nঅনুগ্রহ করে কলটি রিসিভ করুন এবং সঠিক তথ্য দিয়ে আপনার *Customer Care Verification* সম্পূর্ণ করুন।\n\nধন্যবাদ।\n\n*টিম, Godrej Vishesh Labh Club*",
      "bho": "प्रिय कारपेंटर/कॉन्ट्रैक्टर जी,\n\nराउर *Customer Care Verification* के रिक्वेस्ट कंपनी में भेज दिहल गइल बा। जल्दीए रउआ के कंपनी के *टोल-फ्री नंबर* से कॉल आई।\n\nकृपया कॉल जरूर उठाईं आ सही जानकारी बता के आपन *Customer Care Verification* पूरा करीं।\n\nधन्यवाद।\n\n*टीम, Godrej Vishesh Labh Club*",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್/ಕಾಂಟ್ರಾಕ್ಟರ್,\n\nನಿಮ್ಮ *Customer Care Verification* ವಿನಂತಿಯನ್ನು ಕಂಪನಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ಶೀಘ್ರದಲ್ಲೇ ಕಂಪನಿಯ *ಟೋಲ್-ಫ್ರೀ ಸಂಖ್ಯೆ*ಯಿಂದ ನಿಮಗೆ ಕರೆ ಬರುತ್ತದೆ.\n\nದಯವಿಟ್ಟು ಕರೆಯನ್ನು ಸ್ವೀಕರಿಸಿ ಮತ್ತು ಸರಿಯಾದ ವಿವರಗಳನ್ನು ನೀಡಿ ನಿಮ್ಮ ಪರಿಶೀಲನೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.\n\nಧನ್ಯವಾದಗಳು.\n\n*ತಂಡ, Godrej Vishesh Labh Club*",
      "ta": "அன்புள்ள தச்சர்/ஒப்பந்ததாரர்,\n\nஉங்கள் *Customer Care Verification* கோரிக்கை நிறுவனத்திற்கு அனுப்பப்பட்டுள்ளது. விரைவில் நிறுவனத்தின் *கட்டணமில்லா எண்ணில் (Toll-Free)* இருந்து அழைப்பு வரும்.\n\nதயவுசெய்து அழைப்பை ஏற்று சரியான விவரங்களைக் கூறி உங்கள் சரிபார்ப்பை முடிக்கவும்.\n\nநன்றி.\n\n*குழு, Godrej Vishesh Labh Club*",
      "te": "ప్రియమైన కార్పెంటర్/కాంట్రాక్టర్,\n\nమీ *Customer Care Verification* అభ్యర్థన కంపెనీకి పంపబడింది. త్వరలోనే కంపెనీ *టోల్-ఫ్రీ నంబర్* నుండి మీకు కాల్ వస్తుంది.\n\nదయచేసి కాల్ లిఫ్ట్ చేసి సరైన వివరాలను తెలియజేసి మీ వెరిఫికేషన్ పూర్తి చేయండి.\n\nధన్యవాదాలు.\n\n*టీమ్, Godrej Vishesh Labh Club*"
    }
  },
  "cc_and_bde_verification": {
    "shortcut": "/ccbde",
    "title": "CC + BDE Both Pending (BDE Cleared, CC Sent)",
    "category": "Verification Cases",
    "keywordsHint": "Both CC=NO & BDE=NO in Detailed Sales Report",
    "groupTemplate": "Kindly clear the CC Verification - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर/कॉन्ट्रैक्टर जी,\n\nमैंने अपनी तरफ से आपका *BDE वेरिफिकेशन* क्लियर कर दिया है और आपके *Customer Care (CC) Verification* का अनुरोध कंपनी को भेज दिया है।\n\nजल्द ही आपको कंपनी के *टोल-फ्री नंबर* से कॉल प्राप्त होगी। कृपया कॉल अवश्य रिसीव करें तथा अपने आवश्यक विवरण सही-सही बताकर अपना *Customer Care Verification* पूरा करें।\n\nधन्यवाद।\n\n*टीम, Godrej Vishesh Labh Club*",
      "en": "Dear Carpenter/Contractor,\n\nI have cleared your *BDE Verification* from my side and have sent your request for *Customer Care (CC) Verification* to the company.\n\nYou will soon receive a call from the company's *toll-free number*. Please answer the call and share your required details accurately to complete your *Customer Care Verification*.\n\nThank you.\n\n*Team, Godrej Vishesh Labh Club*",
      "bn": "প্রিয় কার্পেন্টার/কন্ট্রাক্টর,\n\nআমি আমার পক্ষ থেকে আপনার *BDE Verification* ক্লিয়ার করে দিয়েছি এবং আপনার *Customer Care (CC) Verification*-এর অনুরোধ কোম্পানিতে পাঠিয়ে দিয়েছি।\n\nশীঘ্রই কোম্পানির *টোল-ফ্রি নম্বর* থেকে কল আসবে। অনুগ্রহ করে কলটি রিসিভ করে সঠিক তথ্য দিন।\n\nধন্যবাদ।\n\n*টিম, Godrej Vishesh Labh Club*",
      "bho": "प्रिय कारपेंटर/कॉन्ट्रैक्टर जी,\n\nहम अपना तरफ से राउर *BDE वेरिफिकेशन* क्लियर कर देले बानी आ राउर *Customer Care (CC) Verification* के रिक्वेस्ट कंपनी में भेज देले बानी।\n\nजल्दीए कंपनी के *टोल-फ्री नंबर* से कॉल आई। कृपया कॉल जरूर उठाईं आ सही जानकारी बता के वेरिफिकेशन पूरा करीं।\n\nधन्यवाद।\n\n*टीम, Godrej Vishesh Labh Club*",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್/ಕಾಂಟ್ರಾಕ್ಟರ್,\n\nನನ್ನ ಕಡೆಯಿಂದ ನಿಮ್ಮ *BDE ಪರಿಶೀಲನೆ*ಯನ್ನು ಕ್ಲಿಯರ್ ಮಾಡಿದ್ದೇನೆ ಮತ್ತು ನಿಮ್ಮ *Customer Care (CC) Verification* ವಿನಂತಿಯನ್ನು ಕಂಪನಿಗೆ ಕಳುಹಿಸಿದ್ದೇನೆ.\n\nಶೀಘ್ರದಲ್ಲೇ ಕಂಪನಿಯ *ಟೋಲ್-ಫ್ರೀ ಸಂಖ್ಯೆ*ಯಿಂದ ಕರೆ ಬರುತ್ತದೆ. ದಯವಿಟ್ಟು ಕರೆ ಸ್ವೀಕರಿಸಿ ಸರಿಯಾದ ವಿವರ ನೀಡಿ.\n\nಧನ್ಯವಾದಗಳು.\n\n*ತಂಡ, Godrej Vishesh Labh Club*",
      "ta": "அன்புள்ள தச்சர்/ஒப்பந்ததாரர்,\n\nஎன் தரப்பிலிருந்து உங்கள் *BDE சரிபார்ப்பை* முடித்துவிட்டேன், மேலும் உங்கள் *Customer Care (CC) Verification* கோரிக்கையை நிறுவனத்திற்கு அனுப்பியுள்ளேன்.\n\nவிரைவில் நிறுவனத்தின் *கட்டணமில்லா எண்ணில்* இருந்து அழைப்பு வரும். தயவுசெய்து அழைப்பை ஏற்று விவரங்களை வழங்கவும்.\n\nநன்றி.\n\n*குழு, Godrej Vishesh Labh Club*",
      "te": "ప్రియమైన కార్పెంటర్/కాంట్రాక్టర్,\n\nనా వైపు నుండి మీ *BDE వెరిఫికేషన్* క్లియర్ చేశాను మరియు మీ *Customer Care (CC) Verification* అభ్యర్థనను కంపెనీకి పంపాను.\n\nత్వరలోనే కంపెనీ *టోల్-ఫ్రీ నంబర్* నుండి కాల్ వస్తుంది. దయచేసి కాల్ లిఫ్ట్ చేసి సరైన వివరాలు తెలియజేయండి.\n\nధన్యవాదాలు.\n\n*టీమ్, Godrej Vishesh Labh Club*"
    }
  },
  "bde_verification": {
    "shortcut": "/bde",
    "title": "BDE Verification Cleared (No Group Msg)",
    "category": "Verification Cases",
    "keywordsHint": "Account verification → BDE",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nमैंने आपका BDE वेरिफिकेशन क्लियर कर दिया है। अब आप अपने पॉइंट्स रिडीम कर सकते हैं।\n\nधन्यवाद।",
      "en": "I have cleared the BDE verification. You can redeem your points now.",
      "bn": "প্রিয় কার্পেন্টার,\n\nআমি আপনার BDE ভেরিফিকেশন ক্লিয়ার করে দিয়েছি। এখন আপনি আপনার পয়েন্ট রিডিম করতে পারবেন।\n\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n\nहम राउर BDE वेरिफिकेशन क्लियर कर देले बानी। अब रउआ आपन पॉइंट्स रिडीम कर सकेनी।\n\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nನಿಮ್ಮ BDE ಪರಿಶೀಲನೆಯನ್ನು ನಾನು ಕ್ಲಿಯರ್ ಮಾಡಿದ್ದೇನೆ. ಈಗ ನೀವು ನಿಮ್ಮ ಪಾಯಿಂಟ್‌ಗಳನ್ನು ರಿಡೀಮ್ ಮಾಡಬಹುದು.\n\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n\nஉங்கள் BDE சரிபார்ப்பை நான் முடித்துவிட்டேன். இப்போது நீங்கள் உங்கள் புள்ளிகளை (Points) ரிடீம் செய்யலாம்.\n\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nనేను మీ BDE వెరిఫికేషన్ క్లియర్ చేశాను. ఇప్పుడు మీరు మీ పాయింట్లను రిడీమ్ చేసుకోవచ్చు.\n\nధన్యవాదాలు."
    }
  },
  "personal_meet": {
    "shortcut": "/personalmeet",
    "title": "Personal Meet Verification (Company Officer)",
    "category": "Verification Cases",
    "keywordsHint": "Keyword: \"Company officer\" / \"Personal meet\"",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nस्क्रीनशॉट शेयर करने के लिए धन्यवाद। मैं जल्द ही आपको कॉल करूँगा।",
      "en": "I will call you soon.",
      "bn": "প্রিয় কার্পেন্টার,\n\nস্ক্রিনশট শেয়ার করার জন্য ধন্যবাদ। আমি শীঘ্রই আপনাকে কল করব।",
      "bho": "प्रिय कारपेंटर जी,\n\nस्क्रीनशॉट भेजे खातिर धन्यवाद। हम जल्दीए रउआ के कॉल करब।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಹಂಚಿಕೊಂಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ನಾನು ಶೀಘ್ರದಲ್ಲೇ ನಿಮಗೆ ಕರೆ ಮಾಡುತ್ತೇನೆ.",
      "ta": "அன்புள்ள தச்சர்,\n\nஸ்கிரீன்ஷாட் பகிர்ந்தமைக்கு நன்றி. நான் விரைவில் உங்களை அழைக்கிறேன்.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nస్క్రీన్‌షాట్ షేర్ చేసినందుకు ధన్యవాదాలు. నేను త్వరలోనే మీకు కాల్ చేస్తాను."
    }
  },
  "bank_verification": {
    "shortcut": "/bank",
    "title": "Bank Verification Pending",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "\"IFSC\"+\"Pending\" or \"Bank Account\"+\"Not Verified\"",
    "groupTemplate": "Kindly verify the Bank Details - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nआपके बैंक विवरण प्रमाणीकरण के लिए प्रस्तुत कर दिए गए हैं। इसकी पुष्टि हो जाने के बाद आप प्वाइंट्स को रिडीम कर सकेंगे।\n\nजब आप पहली बार बैंक ट्रांसफर के लिए प्वाइंट्स रिडीम करेंगे, तो कंपनी आपके खाते में ₹1 भेजेगी, उस पर आपकी पुष्टि लेगी, फिर बची हुई राशि स्थानांतरित करेगी।\n\nधन्यवाद।",
      "en": "Dear Carpenter,\n\nYour bank details have been submitted for verification. Once verified, you will be able to redeem your points.\n\nWhen you redeem points via bank transfer for the first time, the company will send ₹1 to your account, take your confirmation on it, and then transfer the remaining amount.\n\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\n\nআপনার ব্যাংক বিবরণ ভেরিফিকেশনের জন্য পাঠানো হয়েছে। এটি যাচাই হওয়ার পর আপনি পয়েন্ট রিডিম করতে পারবেন।\n\nপ্রথমবার ব্যাংক ট্রান্সফারের সময় কোম্পানি আপনার অ্যাকাউন্টে ₹১ পাঠাবে, আপনার নিশ্চিতকরণ নেওয়ার পর বাকি টাকা ট্রান্সফার করা হবে।\n\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n\nराउर बैंक के जानकारी वेरिफिकेशन खातिर भेज दिहल गइल बा। वेरिफाई होखला के बाद रउआ पॉइंट्स रिडीम कर सकेनी।\n\nपहिला बेर बैंक ट्रांसफर कइला पर कंपनी राउर खाता में ₹1 भेजी, राउर कन्फर्मेशन लेवे के बाद बाकी पइसा भेज दी।\n\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nನಿಮ್ಮ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಪರಿಶೀಲನೆಗಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡ ನಂತರ ನೀವು ಪಾಯಿಂಟ್‌ಗಳನ್ನು ರಿಡೀಮ್ ಮಾಡಬಹುದು.\n\nಮೊದಲ ಬಾರಿ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮಾಡುವಾಗ ಕಂಪನಿ ನಿಮ್ಮ ಖಾತೆಗೆ ₹1 ಕಳುಹಿಸುತ್ತದೆ, ನಿಮ್ಮ ದೃಢೀಕರಣದ ನಂತರ ಉಳಿದ ಮೊತ್ತವನ್ನು ವರ್ಗಾಯಿಸಲಾಗುತ್ತದೆ.\n\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n\nஉங்கள் வங்கி விவரங்கள் சரிபார்ப்பிற்காக சமர்ப்பிக்கப்பட்டுள்ளன. சரிபார்ப்பு முடிந்ததும் புள்ளிகளை ரிடீம் செய்யலாம்.\n\nமுதல் முறை வங்கி பரிமாற்றத்தின் போது நிறுவனம் உங்கள் கணக்கிற்கு ₹1 அனுப்பும், உங்கள் உறுதிப்படுத்தலுக்குப் பிறகு மீதமுள்ள தொகை அனுப்பப்படும்.\n\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nమీ బ్యాంక్ వివరాలు వెరిఫికేషన్ కోసం పంపబడ్డాయి. వెరిఫై అయిన తర్వాత మీరు పాయింట్లను రిడీమ్ చేసుకోవచ్చు.\n\nమొదటిసారి బ్యాంక్ ట్రాన్స్‌ఫర్ చేసినప్పుడు కంపెనీ మీ ఖాతాకు ₹1 పంపుతుంది, మీ నిర్ధారణ తర్వాత మిగిలిన మొత్తం జమ అవుతుంది.\n\nధన్యవాదాలు."
    }
  },
  "bank_rejection": {
    "shortcut": "/bankrej",
    "title": "Bank Details Rejected (9-Step Guide)",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "Keyword: \"Rejected\" / \"अस्वीकृत\"",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nGVLC ऐप में अपने बैंक की जानकारी सही तरीके से अपडेट करने के लिए नीचे दिए गए स्टेप्स फॉलो करें:\n1. Godrej Vishesh Labh ऐप खोलें।\n2. ऊपर बाईं तरफ Menu (☰) → My Profile → Bank Details पर जाएं।\n3. Account Holder Name पासबुक के पहले पेज के अनुसार बिल्कुल सही स्पेलिंग से भरें।\n4. सही Account Number, पूरा Bank Name और सही IFSC Code भरें।\n5. पासबुक के पहले पेज (या कैंसल चेक) की साफ़ फोटो अपलोड करके Submit करें।\n\nधन्यवाद!",
      "en": "Dear Carpenter,\n\nPlease follow these steps to update your Bank Details correctly in the GVLC app:\n1. Open the Godrej Vishesh Labh app.\n2. Tap Menu (☰) → My Profile → Bank Details.\n3. Enter Account Holder Name with the exact spelling printed on your passbook.\n4. Enter your correct Account Number, full Bank Name, and IFSC Code.\n5. Upload a clear photo of the first page of your passbook (or a Cancelled Cheque) and tap Submit.\n\nThank you!",
      "bn": "প্রিয় কার্পেন্টার,\n\nGVLC অ্যাপে আপনার ব্যাংক তথ্য সঠিকভাবে আপডেট করতে নিচের ধাপগুলি অনুসরণ করুন:\n1. Godrej Vishesh Labh অ্যাপ খুলুন।\n2. Menu (☰) → My Profile → Bank Details-এ যান।\n3. পাসবুকের প্রথম পাতার বানান অনুযায়ী Account Holder Name লিখুন।\n4. সঠিক Account Number, সম্পূর্ণ Bank Name এবং IFSC Code লিখুন।\n5. পাসবুকের প্রথম পাতা বা ক্যানসেল চেকের পরিষ্কার ছবি আপলোড করে Submit করুন।\n\nধন্যবাদ!",
      "bho": "प्रिय कारपेंटर जी,\n\nGVLC ऐप में आपन बैंक के जानकारी सही से अपडेट करे खातिर ई स्टेप फॉलो करीं:\n1. Godrej Vishesh Labh ऐप खोलीं।\n2. Menu (☰) → My Profile → Bank Details में जाईं।\n3. पासबुक के पहिला पेज के हिसाब से Account Holder Name सही स्पेलिंग में भरीं।\n4. सही Account Number, पूरा Bank Name आ IFSC Code भरीं।\n5. पासबुक के पहिला पेज चाहे कैंसल चेक के साफ फोटो अपलोड करके Submit करीं।\n\nधन्यवाद!",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nGVLC ಆ್ಯಪ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಸರಿಯಾಗಿ ಅಪ್‌ಡೇಟ್ ಮಾಡಲು ಈ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ:\n1. Godrej Vishesh Labh ಆ್ಯಪ್ ತೆರೆಯಿರಿ.\n2. Menu (☰) → My Profile → Bank Details ಗೆ ಹೋಗಿ.\n3. ಪಾಸ್‌ಬುಕ್ ಮೊದಲ ಪುಟದಲ್ಲಿರುವಂತೆ Account Holder Name ಸರಿಯಾಗಿ ನಮೂದಿಸಿ.\n4. ಸರಿಯಾದ Account Number, ಪೂರ್ಣ Bank Name ಮತ್ತು IFSC Code ನಮೂದಿಸಿ.\n5. ಪಾಸ್‌ಬುಕ್ ಮೊದಲ ಪುಟ ಅಥವಾ ಕ್ಯಾನ್ಸಲ್ ಚೆಕ್‌ನ ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ Submit ಒತ್ತಿ.\n\nಧನ್ಯವಾದಗಳು!",
      "ta": "அன்புள்ள தச்சர்,\n\nGVLC செயலியில் உங்கள் வங்கி விவரங்களைச் சரியாகப் புதுப்பிக்க இந்தப் படிகளைப் பின்பற்றவும்:\n1. Godrej Vishesh Labh செயலியைத் திறக்கவும்.\n2. Menu (☰) → My Profile → Bank Details செல்லவும்.\n3. பாஸ்புக்கின் முதல் பக்கத்தில் உள்ளவாறு Account Holder Name-ஐ சரியாக உள்ளிடவும்.\n4. சரியான Account Number, முழு Bank Name மற்றும் IFSC Code உள்ளிடவும்.\n5. பாஸ்புக்கின் முதல் பக்கம் அல்லது Cancel Cheque-இன் தெளிவான புகைப்படத்தைப் பதிவேற்றி Submit செய்யவும்.\n\nநன்றி!",
      "te": "ప్రియమైన కార్పెంటర్,\n\nGVLC యాప్‌లో మీ బ్యాంక్ వివరాలను సరిగ్గా అప్‌డేట్ చేయడానికి ఈ దశలను అనుసరించండి:\n1. Godrej Vishesh Labh యాప్ తెరవండి.\n2. Menu (☰) → My Profile → Bank Details కి వెళ్ళండి.\n3. పాస్‌బుక్ మొదటి పేజీలో ఉన్నట్లే Account Holder Name సరిగ్గా నమోదు చేయండి.\n4. సరైన Account Number, పూర్తి Bank Name మరియు IFSC Code నమోదు చేయండి.\n5. పాస్‌బుక్ మొదటి పేజీ లేదా క్యాన్సిల్ చెక్ స్పష్టమైన ఫోటో అప్‌లోడ్ చేసి Submit నొక్కండి.\n\nధన్యవాదాలు!"
    }
  },
  "bank_below_5000": {
    "shortcut": "/low5000",
    "title": "Bank Verification Condition (Min 5,000 Points)",
    "category": "Conditions (Excel)",
    "keywordsHint": "Points below 5,000",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "*नमस्कार कारपेंटर जी,*\n\nकंपनी की पॉलिसी के अनुसार, आप बैंक ट्रांसफर से न्यूनतम ₹1,000 और अधिकतम ₹10,000 प्रति माह प्राप्त कर सकते हैं।\n\n💰 *₹1,000 बैंक ट्रांसफर के लिए न्यूनतम 5,000 पॉइंट्स* होना आवश्यक है। 5,000 पॉइंट्स पूरे होने पर ही आपके बैंक वेरिफिकेशन की रिक्वेस्ट आगे भेजी जा सकेगी।\n\nधन्यवाद।\n*Team Godrej Vishesh Labh Club*",
      "en": "*Hello Carpenter,*\n\nAs per company policy, you can redeem a minimum of ₹1,000 and a maximum of ₹10,000 per month via bank transfer.\n\n💰 A minimum of *5,000 points* is required for a ₹1,000 bank transfer. Your bank verification request can be forwarded once you reach *5,000 points*.\n\nThank you.\n*Team Godrej Vishesh Labh Club*",
      "bn": "*নমস্কার কার্পেন্টার,*\n\nকোম্পানির নিয়ম অনুযায়ী ব্যাংক ট্রান্সফারের মাধ্যমে মাসে ন্যূনতম ₹১,০০০ এবং সর্বোচ্চ ₹১০,০০০ তুলতে পারবেন।\n\n💰 *₹১,০০০ ব্যাংক ট্রান্সফারের জন্য ন্যূনতম ৫,০০০ পয়েন্ট* থাকা আবশ্যক। ৫,০০০ পয়েন্ট পূর্ণ হলেই আপনার ব্যাংক ভেরিফিকেশনের অনুরোধ পাঠানো যাবে।\n\nধন্যবাদ।\n*Team Godrej Vishesh Labh Club*",
      "bho": "*नमस्कार कारपेंटर जी,*\n\nकंपनी के नियम के हिसाब से बैंक ट्रांसफर से महीना में कम से कम ₹1,000 आ ज्यादा से ज्यादा ₹10,000 निकाल सकेनी।\n\n💰 *₹1,000 बैंक ट्रांसफर खातिर कम से कम 5,000 पॉइंट्स* होखल जरूरी बा। 5,000 पॉइंट्स पूरा होखला पर ही राउर बैंक वेरिफिकेशन आगे भेजल जाई।\n\nधन्यवाद।\n*Team Godrej Vishesh Labh Club*",
      "kn": "*ನಮಸ್ಕಾರ ಕಾರ್ಪೆಂಟರ್,*\n\nಕಂಪನಿ ನಿಯಮದಂತೆ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಯ ಮೂಲಕ ತಿಂಗಳಿಗೆ ಕನಿಷ್ಠ ₹1,000 ಮತ್ತು ಗರಿಷ್ಠ ₹10,000 ಪಡೆಯಬಹುದು.\n\n💰 *₹1,000 ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಗೆ ಕನಿಷ್ಠ 5,000 ಪಾಯಿಂಟ್‌ಗಳು* ಅಗತ್ಯವಿದೆ. 5,000 ಪಾಯಿಂಟ್‌ಗಳು ಪೂರ್ಣಗೊಂಡ ನಂತರವೇ ಬ್ಯಾಂಕ್ ಪರಿಶೀಲನೆ ವಿನಂತಿ ಕಳುಹಿಸಬಹುದು.\n\nಧನ್ಯವಾದಗಳು.\n*Team Godrej Vishesh Labh Club*",
      "ta": "*வணக்கம் தச்சர்,*\n\nநிறுவன விதிகளின்படி வங்கி பரிமாற்றம் மூலம் மாதம் குறைந்தபட்சம் ₹1,000 முதல் அதிகபட்சம் ₹10,000 வரை பெறலாம்.\n\n💰 *₹1,000 வங்கி பரிமாற்றத்திற்கு குறைந்தபட்சம் 5,000 புள்ளிகள்* அவசியம். 5,000 புள்ளிகள் சேர்ந்த பிறகே வங்கி சரிபார்ப்பு கோரிக்கை அனுப்பப்படும்.\n\nநன்றி.\n*Team Godrej Vishesh Labh Club*",
      "te": "*నమస్కారం కార్పెంటర్,*\n\nకంపెనీ నిబంధనల ప్రకారం బ్యాంక్ ట్రాన్స్‌ఫర్ ద్వారా నెలకు కనీసం ₹1,000 మరియు గరిష్టంగా ₹10,000 పొందవచ్చు.\n\n💰 *₹1,000 బ్యాంక్ ట్రాన్స్‌ఫర్ కోసం కనీసం 5,000 పాయింట్లు* ఉండాలి. 5,000 పాయింట్లు పూర్తయిన తర్వాతే బ్యాంక్ వెరిఫికేషన్ అభ్యర్థన పంపబడుతుంది.\n\nధన్యవాదాలు.\n*Team Godrej Vishesh Labh Club*"
    }
  },
  "penny_drop_confirmed": {
    "shortcut": "/pennyok",
    "title": "Penny Drop Confirmed (CASHFREE)",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "Keyword: \"CASHFREE\"",
    "groupTemplate": "The carpenter has given the penny drop confirmation - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nआपके बैंक खाते में ₹1 प्राप्त होने की पुष्टि देने के लिए धन्यवाद। मैंने आपकी पुष्टि कंपनी के साथ साझा कर दी है, जिससे आपकी बाकी की राशि 1-2 सप्ताह में आपके खाते में जमा हो जाएगी।\n\nकृपया ध्यान दें: पेनी ड्रॉप की पुष्टि केवल पहले लेन-देन के लिए होती है। आगे से धनराशि 7 दिनों के भीतर आपके खाते में जमा हो जाएगी।\n\nधन्यवाद।",
      "en": "Dear Carpenter,\n\nThank you for confirming receipt of ₹1 in your bank account. I have shared your confirmation with the company, and your remaining payment will be credited within 1–2 weeks.\n\nPlease note: Penny drop confirmation is required only for the first transaction. Going forward, your redemptions will be credited within 7 working days.\n\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\n\nআপনার ব্যাংক অ্যাকাউন্টে ₹১ পাওয়ার বিষয়টি নিশ্চিত করার জন্য ধন্যবাদ। আমি আপনার নিশ্চিতকরণ কোম্পানিতে পাঠিয়েছি, বাকি টাকা ১-২ সপ্তাহের মধ্যে জমা হয়ে যাবে।\n\nমনে রাখবেন: পেনি ড্রপ নিশ্চিতকরণ শুধুমাত্র প্রথম লেনদেনের জন্য। এরপর থেকে ৭ কর্মদিবসের মধ্যে টাকা জমা হবে।\n\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n\nराउर बैंक खाता में ₹1 आवे के पुष्टि देवे खातिर धन्यवाद। हम राउर कन्फर्मेशन कंपनी में भेज देले बानी, बाकी पइसा 1-2 हफ्ता में राउर खाता में आ जाई।\n\nध्यान दीं: पेनी ड्रॉप के पुष्टि खाली पहिला लेन-देन खातिर होखेला। आगे से पइसा 7 दिन के भीतर आ जाई।\n\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ₹1 ಬಂದಿರುವುದನ್ನು ದೃಢಪಡಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ದೃಢೀಕರಣವನ್ನು ಕಂಪನಿಗೆ ಕಳುಹಿಸಿದ್ದೇನೆ, ಉಳಿದ ಮೊತ್ತ 1-2 ವಾರಗಳಲ್ಲಿ ಜಮೆಯಾಗುತ್ತದೆ.\n\nಗಮನಿಸಿ: ಪೆನ್ನಿ ಡ್ರಾಪ್ ದೃಢೀಕರಣ ಮೊದಲ ವಹಿವಾಟಿಗೆ ಮಾತ್ರ. ಮುಂದೆ 7 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ಹಣ ಜಮೆಯಾಗುತ್ತದೆ.\n\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n\nஉங்கள் வங்கி கணக்கில் ₹1 வந்ததை உறுதிப்படுத்தியமைக்கு நன்றி. உங்கள் உறுதிப்படுத்தலை நிறுவனத்திற்கு அனுப்பியுள்ளேன், மீதமுள்ள தொகை 1-2 வாரங்களில் கணக்கில் வரவு வைக்கப்படும்.\n\nகுறிப்பு: பென்னி டிராப் உறுதிப்படுத்தல் முதல் பரிவர்த்தனைக்கு மட்டுமே. இனி 7 வேலை நாட்களில் தொகை வரவு வைக்கப்படும்.\n\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nమీ బ్యాంక్ ఖాతాలో ₹1 వచ్చినట్లు నిర్ధారించినందుకు ధన్యవాదాలు. మీ నిర్ధారణను కంపెనీకి పంపాను, మిగిలిన మొత్తం 1-2 వారాల్లో మీ ఖాతాలో జమ అవుతుంది.\n\nగమనిక: పెన్నీ డ్రాప్ నిర్ధారణ మొదటి లావాదేవీకి మాత్రమే. ఇకపై 7 పని దినాల్లో మొత్తం జమ అవుతుంది.\n\nధన్యవాదాలు."
    }
  },
  "penny_drop_followup": {
    "shortcut": "/pennyfollowup",
    "title": "Penny Drop Follow Up (Ask Confirmation)",
    "category": "Conditions (Excel)",
    "keywordsHint": "Ask carpenter for ₹1 confirmation",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nआपके GVLC बैंक ट्रांसफर के लिए ₹1 का Penny Drop सफलतापूर्वक हो चुका है, लेकिन आपकी तरफ से Confirmation अभी Pending है।\nकृपया ₹1 प्राप्त होने का Screenshot या Confirmation WhatsApp पर भेज दें। 📲\nआपकी Confirmation मिलने के बाद शेष राशि 7 कार्यदिवस में आपके खाते में जमा हो जाएगी।\nधन्यवाद 🙏\nGodrej Vishesh Labh Club (GVLC)",
      "en": "Dear Carpenter,\nThe ₹1 Penny Drop for your GVLC bank transfer is complete, but confirmation from your side is still pending.\nPlease share a screenshot or confirmation message on WhatsApp confirming receipt of ₹1. 📲\nOnce confirmed, the remaining balance will be credited within 7 working days.\nThank you 🙏\nGodrej Vishesh Labh Club (GVLC)",
      "bn": "প্রিয় কার্পেন্টার,\nআপনার GVLC ব্যাংক ট্রান্সফারের জন্য ₹১ পেনি ড্রপ সম্পন্ন হয়েছে, কিন্তু আপনার নিশ্চিতকরণ এখনও বাকি আছে।\nঅনুগ্রহ করে ₹১ পাওয়ার স্ক্রিনশট বা নিশ্চিতকরণ WhatsApp-এ পাঠান। 📲\nনিশ্চিত করার ৭ কর্মদিবসের মধ্যে বাকি টাকা জমা হবে।\nধন্যবাদ 🙏",
      "bho": "प्रिय कारपेंटर जी,\nराउर GVLC बैंक ट्रांसफर खातिर ₹1 के Penny Drop हो गइल बा, बाकिर राउर तरफ से कन्फर्मेशन अभी पेंडिंग बा।\nकृपया ₹1 मिले के स्क्रीनशॉट चाहे कन्फर्मेशन WhatsApp पर भेज दीं। 📲\nकन्फर्मेशन मिलला के 7 दिन के भीतर बाकी पइसा खाता में आ जाई।\nधन्यवाद 🙏",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nನಿಮ್ಮ GVLC ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಗಾಗಿ ₹1 ಪೆನ್ನಿ ಡ್ರಾಪ್ ಯಶಸ್ವಿಯಾಗಿದೆ, ಆದರೆ ನಿಮ್ಮ ದೃಢೀಕರಣ ಬಾಕಿ ಇದೆ.\nದಯವಿಟ್ಟು ₹1 ಬಂದಿರುವ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಥವಾ ದೃಢೀಕರಣವನ್ನು WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ. 📲\nನಂತರ 7 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ಉಳಿದ ಮೊತ್ತ ಜಮೆಯಾಗುತ್ತದೆ.\nಧನ್ಯವಾದಗಳು 🙏",
      "ta": "அன்புள்ள தச்சர்,\nஉங்கள் GVLC வங்கி பரிமாற்றத்திற்கான ₹1 பென்னி டிராப் முடிந்துவிட்டது, ஆனால் உங்கள் உறுதிப்படுத்தல் நிலுவையில் உள்ளது.\nதயவுசெய்து ₹1 வந்ததற்கான ஸ்கிரீன்ஷாட் அல்லது உறுதிப்படுத்தலை WhatsApp-இல் அனுப்பவும். 📲\nஉறுதிப்படுத்திய 7 வேலை நாட்களில் மீதமுள்ள தொகை வரவு வைக்கப்படும்.\nநன்றி 🙏",
      "te": "ప్రియమైన కార్పెంటర్,\nమీ GVLC బ్యాంక్ ట్రాన్స్‌ఫర్ కోసం ₹1 పెన్నీ డ్రాప్ పూర్తయింది, కానీ మీ నిర్ధారణ పెండింగ్‌లో ఉంది.\nదయచేసి ₹1 వచ్చిన స్క్రీన్‌షాట్ లేదా నిర్ధారణను WhatsApp లో పంపండి. 📲\nమీ నిర్ధారణ తర్వాత 7 పని దినాల్లో మిగిలిన మొత్తం జమ అవుతుంది.\nధన్యవాదాలు 🙏"
    }
  },
  "penny_drop_condition": {
    "shortcut": "/pennycond",
    "title": "Penny Drop Condition (Short Notice)",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "Explain ₹1 test transfer",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "📌 *महत्वपूर्ण सूचना (बैंक ट्रांसफर के लिए)*:\nपहली बार बैंक ट्रांसफर करते समय कंपनी पहले ₹1 की टेस्ट ट्रांसफर करती है। इस ₹1 की प्राप्ति की पुष्टि आप मुझे WhatsApp पर भेजें। पुष्टि मिलने के बाद शेष राशि 7 कार्यदिवस में आपके खाते में जमा हो जाएगी।\nधन्यवाद।",
      "en": "📌 *Important Notice (For Bank Transfer)*:\nFor your first bank transfer, the company first sends a ₹1 test transfer. Please confirm receipt of ₹1 on WhatsApp. After your confirmation, the remaining balance will be credited within 7 working days.\nThank you.",
      "bn": "📌 *গুরুত্বপূর্ণ তথ্য (ব্যাংক ট্রান্সফারের জন্য)*:\nপ্রথমবার ব্যাংক ট্রান্সফারের সময় কোম্পানি প্রথমে ₹১ টেস্ট ট্রান্সফার পাঠায়। অনুগ্রহ করে ₹১ পাওয়ার পর আমাকে WhatsApp-এ নিশ্চিত করুন। এরপর ৭ কর্মদিবসের মধ্যে বাকি টাকা জমা হবে।\nধন্যবাদ।",
      "bho": "📌 *जरूरी सूचना (बैंक ट्रांसफर खातिर)*:\nपहिला बेर बैंक ट्रांसफर कइला पर कंपनी पहिले ₹1 टेस्ट ट्रांसफर भेजेले। ₹1 मिलला के पुष्टि हमरा WhatsApp पर भेज दीं। एकरा बाद बाकी पइसा 7 कार्यदिवस में आ जाई।\nधन्यवाद।",
      "kn": "📌 *ಮುಖ್ಯ ಸೂಚನೆ (ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಗೆ)*:\nಮೊದಲ ಬಾರಿ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮಾಡುವಾಗ ಕಂಪನಿ ಮೊದಲು ₹1 ಪರೀಕ್ಷಾ ವರ್ಗಾವಣೆ ಕಳುಹಿಸುತ್ತದೆ. ದಯವಿಟ್ಟು ₹1 ಬಂದಿರುವುದನ್ನು WhatsApp ನಲ್ಲಿ ದೃಢಪಡಿಸಿ. ನಂತರ 7 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ಉಳಿದ ಹಣ ಜಮೆಯಾಗುತ್ತದೆ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "📌 *முக்கிய அறிவிப்பு (வங்கி பரிமாற்றத்திற்கு)*:\nமுதல் முறை வங்கி பரிமாற்றத்தின் போது நிறுவனம் முதலில் ₹1 சோதனைப் பரிமாற்றம் அனுப்பும். ₹1 வந்ததை WhatsApp-இல் உறுதிப்படுத்தவும். அதன் பிறகு 7 வேலை நாட்களில் மீதமுள்ள தொகை வரவு வைக்கப்படும்.\nநன்றி.",
      "te": "📌 *ముఖ్య గమనిక (బ్యాంక్ ట్రాన్స్‌ఫర్ కోసం)*:\nమొదటిసారి బ్యాంక్ ట్రాన్స్‌ఫర్ చేసినప్పుడు కంపెనీ ముందుగా ₹1 టెస్ట్ ట్రాన్స్‌ఫర్ పంపుతుంది. ₹1 వచ్చినట్లు నాకు WhatsApp లో నిర్ధారించండి. ఆ తర్వాత 7 పని దినాల్లో మిగిలిన మొత్తం జమ అవుతుంది.\nధన్యవాదాలు."
    }
  },
  "penny_drop_info_full": {
    "shortcut": "/pennyinfo",
    "title": "Penny Drop Info (Detailed)",
    "category": "Conditions (Excel)",
    "keywordsHint": "Detailed penny drop steps",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nपहली बार बैंक ट्रांसफर रिडीम करने पर आपके पॉइंट्स कट जाएंगे और कंपनी पहले सुरक्षा पुष्टि के लिए ₹1 भेजेगी:\n1. ₹1 आते ही हमें पुष्टि दें।\n2. आप कस्टमर केयर को कॉल करें या मुझे WhatsApp पर मैसेज करें।\n3. आपकी पुष्टि मिलते ही शेष राशि 7 कार्यदिवस के भीतर खाते में जमा हो जाएगी।\nधन्यवाद!",
      "en": "Dear Carpenter,\nOn your first bank transfer redemption, your points are deducted and we send ₹1 first to verify your account:\n1. Confirm as soon as you receive ₹1.\n2. Call Customer Care or message me directly on WhatsApp.\n3. Once confirmed, the remaining balance is safely credited within 7 working days.\nThank you!",
      "bn": "প্রিয় কার্পেন্টার,\nপ্রথমবার ব্যাংক ট্রান্সফার রিডিম করলে আপনার অ্যাকাউন্ট যাচাইয়ের জন্য প্রথমে ₹১ পাঠানো হয়:\n১. ₹১ পেলেই আমাদের নিশ্চিত করুন।\n২. কাস্টমার কেয়ারে কল করুন বা আমাকে WhatsApp করুন।\n৩. নিশ্চিত করার ৭ কর্মদিবসের মধ্যে বাকি টাকা জমা হবে।\nধন্যবাদ!",
      "bho": "प्रिय कारपेंटर जी,\nपहिला बेर बैंक ट्रांसफर रिडीम कइला पर खाता के जांच खातिर कंपनी पहिले ₹1 भेजेले:\n1. ₹1 अइला पर तुरंत पुष्टि दीं।\n2. कस्टमर केयर पर कॉल करीं चाहे हमरा WhatsApp पर मैसेज करीं।\n3. पुष्टि मिलला के 7 कार्यदिवस के भीतर बाकी पइसा खाता में आ जाई।\nधन्यवाद!",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nಮೊದಲ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಯಲ್ಲಿ ಖಾತೆ ಪರಿಶೀಲನೆಗಾಗಿ ಮೊದಲು ₹1 ಕಳುಹಿಸಲಾಗುತ್ತದೆ:\n1. ₹1 ಬಂದ ತಕ್ಷಣ ನಮಗೆ ದೃಢಪಡಿಸಿ.\n2. ಕಸ್ಟಮರ್ ಕೇರ್‌ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ನನಗೆ WhatsApp ಮಾಡಿ.\n3. ದೃಢೀಕರಣದ ನಂತರ 7 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ಉಳಿದ ಮೊತ್ತ ಜಮೆಯಾಗುತ್ತದೆ.\nಧನ್ಯವಾದಗಳು!",
      "ta": "அன்புள்ள தச்சர்,\nமுதல் வங்கி பரிமாற்றத்தின் போது கணக்கைச் சரிபார்க்க முதலில் ₹1 அனுப்பப்படும்:\n1. ₹1 வந்தவுடன் உறுதிப்படுத்தவும்.\n2. வாடிக்கையாளர் சேவையை அழைக்கவும் அல்லது எனக்கு WhatsApp செய்யவும்.\n3. உறுதிப்படுத்திய 7 வேலை நாட்களில் மீதமுள்ள தொகை வரவு வைக்கப்படும்.\nநன்றி!",
      "te": "ప్రియమైన కార్పెంటర్,\nమొదటి బ్యాంక్ ట్రాన్స్‌ఫర్‌లో ఖాతా నిర్ధారణ కోసం ముందుగా ₹1 పంపబడుతుంది:\n1. ₹1 రాగానే మాకు నిర్ధారించండి.\n2. కస్టమర్ కేర్‌కు కాల్ చేయండి లేదా నాకు WhatsApp చేయండి.\n3. నిర్ధారణ తర్వాత 7 పని దినాల్లో మిగిలిన మొత్తం జమ అవుతుంది.\nధన్యవాదాలు!"
    }
  },
  "redemption_scheme": {
    "shortcut": "/redeem",
    "title": "Redemption Scheme (Amazon & Bank)",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "Redemption rules & limits",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nआप अपने पॉइंट्स दो तरीकों से रिडीम कर सकते हैं:\n\n1️⃣ *Amazon गिफ्ट वाउचर*: 2,500 पॉइंट्स = ₹500 (न्यूनतम ₹500, अधिकतम ₹10,000)\n2️⃣ *बैंक ट्रांसफर*: 5,000 पॉइंट्स = ₹1,000 (न्यूनतम ₹1,000, अधिकतम ₹10,000)\n\n📌 एक महीने में 1 बैंक ट्रांसफर और 1 Amazon वाउचर की अनुमति है।\nपहली बार बैंक ट्रांसफर में ₹1 टेस्ट ट्रांसफर की पुष्टि अनिवार्य है।\nधन्यवाद।",
      "en": "Dear Carpenter,\nYou can redeem your points in two ways:\n\n1️⃣ *Amazon Gift Voucher*: 2,500 points = ₹500 (Min ₹500, Max ₹10,000)\n2️⃣ *Bank Transfer*: 5,000 points = ₹1,000 (Min ₹1,000, Max ₹10,000)\n\n📌 Allowed once per month: 1 Bank Transfer & 1 Amazon Voucher.\nFor your first bank transfer, confirming the ₹1 test transfer is mandatory.\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\nআপনি দুটি উপায়ে আপনার পয়েন্ট রিডিম করতে পারেন:\n\n1️⃣ *Amazon গিফট ভাউচার*: ২,৫০০ পয়েন্ট = ₹৫০০ (ন্যূনতম ₹৫০০, সর্বোচ্চ ₹১০,০০০)\n2️⃣ *ব্যাংক ট্রান্সফার*: ৫,০০০ পয়েন্ট = ₹১,০০০ (ন্যূনতম ₹১,০০০, সর্বোচ্চ ₹১০,০০০)\n\n📌 মাসে ১টি ব্যাংক ট্রান্সফার ও ১টি Amazon ভাউচার অনুমোদিত।\nপ্রথম ব্যাংক ট্রান্সফারে ₹১ নিশ্চিতকরণ আবশ্যক।\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\nरउआ आपन पॉइंट्स दू तरीका से रिडीम कर सकेनी:\n\n1️⃣ *Amazon गिफ्ट वाउचर*: 2,500 पॉइंट्स = ₹500 (कम से कम ₹500, ज्यादा से ज्यादा ₹10,000)\n2️⃣ *बैंक ट्रांसफर*: 5,000 पॉइंट्स = ₹1,000 (कम से कम ₹1,000, ज्यादा से ज्यादा ₹10,000)\n\n📌 महीना में 1 बैंक ट्रांसफर आ 1 Amazon वाउचर के अनुमति बा।\nपहिला बैंक ट्रांसफर में ₹1 के पुष्टि जरूरी बा।\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nನೀವು ನಿಮ್ಮ ಪಾಯಿಂಟ್‌ಗಳನ್ನು ಎರಡು ರೀತಿಯಲ್ಲಿ ರಿಡೀಮ್ ಮಾಡಬಹುದು:\n\n1️⃣ *Amazon ಗಿಫ್ಟ್ ವೋಚರ್*: 2,500 ಪಾಯಿಂಟ್‌ಗಳು = ₹500 (ಕನಿಷ್ಠ ₹500, ಗರಿಷ್ಠ ₹10,000)\n2️⃣ *ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ*: 5,000 ಪಾಯಿಂಟ್‌ಗಳು = ₹1,000 (ಕನಿಷ್ಠ ₹1,000, ಗರಿಷ್ಠ ₹10,000)\n\n📌 ತಿಂಗಳಿಗೆ 1 ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮತ್ತು 1 Amazon ವೋಚರ್ ಅನುಮತಿಸಲಾಗಿದೆ.\nಮೊದಲ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಗೆ ₹1 ದೃಢೀಕರಣ ಕಡ್ಡಾಯ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\nஉங்கள் புள்ளிகளை இரண்டு வழிகளில் ரிடீம் செய்யலாம்:\n\n1️⃣ *Amazon கிப்ட் வவுச்சர்*: 2,500 புள்ளிகள் = ₹500 (குறைந்தபட்சம் ₹500, அதிகபட்சம் ₹10,000)\n2️⃣ *வங்கி பரிமாற்றம்*: 5,000 புள்ளிகள் = ₹1,000 (குறைந்தபட்சம் ₹1,000, அதிகபட்சம் ₹10,000)\n\n📌 மாதத்திற்கு 1 வங்கி பரிமாற்றம் மற்றும் 1 Amazon வவுச்சர் அனுமதிக்கப்படும்.\nமுதல் வங்கி பரிமாற்றத்திற்கு ₹1 உறுதிப்படுத்தல் அவசியம்.\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\nమీరు మీ పాయింట్లను రెండు విధాలుగా రిడీమ్ చేసుకోవచ్చు:\n\n1️⃣ *Amazon గిఫ్ట్ వోచర్*: 2,500 పాయింట్లు = ₹500 (కనీసం ₹500, గరిష్టం ₹10,000)\n2️⃣ *బ్యాంక్ ట్రాన్స్‌ఫర్*: 5,000 పాయింట్లు = ₹1,000 (కనీసం ₹1,000, గరిష్టం ₹10,000)\n\n📌 నెలకు 1 బ్యాంక్ ట్రాన్స్‌ఫర్ మరియు 1 Amazon వోచర్ అనుమతించబడతాయి.\nమొదటి బ్యాంక్ ట్రాన్స్‌ఫర్‌లో ₹1 నిర్ధారణ తప్పనిసరి.\nధన్యవాదాలు."
    }
  },
  "new_account": {
    "shortcut": "/newacc",
    "title": "New Account Opening Documents",
    "category": "Daily Standard (Excel)",
    "keywordsHint": "New GVLC registration",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nनया GVLC खाता खोलने के लिए कृपया निम्नलिखित दस्तावेज़ भेजें:\n1. आधार कार्ड की सामने और पीछे की साफ फोटो\n2. आपकी साइट पर काम करते समय ली गई एक फोटो",
      "en": "Dear Carpenter,\n\nPlease share the following documents to open a new GVLC account:\n1. Clear Front and Back photos of your Aadhaar Card\n2. One photo of you working at your site",
      "bn": "প্রিয় কার্পেন্টার,\n\nনতুন GVLC অ্যাকাউন্ট খোলার জন্য অনুগ্রহ করে নিচের নথিগুলি পাঠান:\n1. আধার কার্ডের সামনের এবং পিছনের পরিষ্কার ছবি\n2. আপনার সাইটে কাজ করার একটি ছবি",
      "bho": "प्रिय कारपेंटर जी,\n\nनया GVLC खाता खोले खातिर कृपया ई कागजात भेजीं:\n1. आधार कार्ड के आगे आ पीछे के साफ फोटो\n2. साइट पर काम करत समय के एगो फोटो",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nಹೊಸ GVLC ಖಾತೆ ತೆರೆಯಲು ದಯವಿಟ್ಟು ಈ ದಾಖಲೆಗಳನ್ನು ಕಳುಹಿಸಿ:\n1. ಆಧಾರ್ ಕಾರ್ಡ್‌ನ ಮುಂಭಾಗ ಮತ್ತು ಹಿಂಭಾಗದ ಸ್ಪಷ್ಟ ಫೋಟೋ\n2. ನಿಮ್ಮ ಸೈಟ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಿರುವ ಒಂದು ಫೋಟೋ",
      "ta": "அன்புள்ள தச்சர்,\n\nபுதிய GVLC கணக்கைத் தொடங்க கீழே உள்ள ஆவணங்களை அனுப்பவும்:\n1. ஆதார் அட்டையின் முன் மற்றும் பின் பக்கங்களின் தெளிவான புகைப்படம்\n2. உங்கள் பணியிடத்தில் வேலை செய்யும் ஒரு புகைப்படம்",
      "te": "ప్రియమైన కార్పెంటర్,\n\nకొత్త GVLC ఖాతా తెరవడానికి దయచేసి ఈ పత్రాలను పంపండి:\n1. ఆధార్ కార్డ్ ముందు మరియు వెనుక భాగాల స్పష్టమైన ఫోటోలు\n2. మీరు సైట్‌లో పనిచేస్తున్న ఒక ఫోటో"
    }
  },
  "ask_screenshot": {
    "shortcut": "/ss",
    "title": "Ask Carpenter for Error Screenshot",
    "category": "General & Scanning",
    "keywordsHint": "Request screenshot + ID",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n\nकृपया ऐप में आ रही समस्या का स्क्रीनशॉट और अपना GVLC ID मुझे WhatsApp पर भेजें, ताकि मैं जल्दी से आपकी मदद कर सकूँ।\n\nधन्यवाद।",
      "en": "Dear Carpenter,\n\nPlease share a screenshot of the error shown in the app along with your GVLC ID on WhatsApp so I can help you quickly.\n\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\n\nঅনুগ্রহ করে অ্যাপের সমস্যার স্ক্রিনশট এবং আপনার GVLC ID আমাকে WhatsApp-এ পাঠান, যাতে আমি দ্রুত সাহায্য করতে পারি।\n\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n\nकृपया ऐप में आवत समस्या के स्क्रीनशॉट आ आपन GVLC ID हमरा WhatsApp पर भेजीं, ताकि हम जल्दी राउर मदद कर सकीं।\n\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n\nದಯವಿಟ್ಟು ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಾಣಿಸುವ ದೋಷದ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಮತ್ತು ನಿಮ್ಮ GVLC ID ಅನ್ನು WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ.\n\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n\nசெயலியில் வரும் பிழையின் ஸ்கிரீன்ஷாட் மற்றும் உங்கள் GVLC ID-ஐ WhatsApp-இல் அனுப்பவும்.\n\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n\nయాప్‌లో వస్తున్న ఎర్రర్ స్క్రీన్‌షాట్ మరియు మీ GVLC ID ని నాకు WhatsApp లో పంపండి.\n\nధన్యవాదాలు."
    }
  },
  "nopoints": {
    "shortcut": "/nopoints",
    "title": "Points Not Credited After Scan",
    "category": "General & Scanning",
    "keywordsHint": "Scan done, no points",
    "groupTemplate": "Kindly check points not credited after QR scan - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nपॉइंट्स न दिखने पर कृपया देखें कि आपका अकाउंट वेरिफाई है, QR पर 'carpenter use only' लिखा है, और स्कैन के समय इंटरनेट चालू था। फिर भी पॉइंट्स न आए हों तो GVLC ID और QR की साफ फोटो भेजें।\nधन्यवाद।",
      "en": "Dear Carpenter,\nIf points are not visible after scanning, please check that your account is verified, the QR says 'carpenter use only', and internet was ON. If still missing, send your GVLC ID and a clear photo of the QR code.\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\nস্ক্যানের পর পয়েন্ট না দেখালে যাচাই করুন আপনার অ্যাকাউন্ট ভেরিফাইড কিনা এবং ইন্টারনেট চালু ছিল কিনা। তবুও না এলে আপনার GVLC ID এবং QR কোডের পরিষ্কার ছবি পাঠান।\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\nस्कैन के बाद पॉइंट्स ना लउके त जांच लीं कि अकाउंट वेरिफाई बा आ इंटरनेट चालू रहल। फिर भी ना आवे त GVLC ID आ QR के साफ फोटो भेजीं।\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ನಂತರ ಪಾಯಿಂಟ್‌ಗಳು ಬರದಿದ್ದರೆ ನಿಮ್ಮ ಖಾತೆ ಪರಿಶೀಲನೆ ಆಗಿದೆಯೇ ಮತ್ತು ಇಂಟರ್ನೆಟ್ ಆನ್ ಇತ್ತೇ ಎಂದು ಪರಿಶೀಲಿಸಿ. ಇನ್ನೂ ಬರದಿದ್ದರೆ GVLC ID ಮತ್ತು QR ಫೋಟೋ ಕಳುಹಿಸಿ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\nஸ்கேன் செய்த பிறகு புள்ளிகள் வரவில்லை என்றால், உங்கள் கணக்கு சரிபார்க்கப்பட்டதா மற்றும் இணையம் இயங்கியதா எனப் பார்க்கவும். இன்னும் வரவில்லை என்றால் GVLC ID மற்றும் QR புகைப்படத்தை அனுப்பவும்.\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\nస్కాన్ చేసిన తర్వాత పాయింట్లు రాకపోతే మీ ఖాతా వెరిఫై అయిందో లేదో మరియు ఇంటర్నెట్ ఆన్‌లో ఉందో లేదో చూడండి. అయినా రాకపోతే GVLC ID మరియు QR ఫోటో పంపండి.\nధన్యవాదాలు."
    }
  },
  "qrused": {
    "shortcut": "/qrused",
    "title": "QR Already Scanned",
    "category": "General & Scanning",
    "keywordsHint": "Duplicate QR scan",
    "groupTemplate": "Kindly check 'QR already scanned' issue - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\n'QR पहले ही स्कैन हो चुका है' का मतलब है कि इसके पॉइंट्स पहले जमा हो चुके हैं। यदि आपने पहले स्कैन नहीं किया है, तो QR की साफ फोटो और GVLC ID भेजें।\nधन्यवाद।",
      "en": "Dear Carpenter,\n'QR already scanned' means its points were already credited. If you have not scanned it before, please send a clear photo of the QR code and your GVLC ID.\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\n'QR already scanned' মানে এই QR-এর পয়েন্ট আগেই জমা হয়েছে। আপনি আগে স্ক্যান না করে থাকলে QR-এর পরিষ্কার ছবি ও GVLC ID পাঠান।\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\n'QR पहिले ही स्कैन हो चुकल बा' के मतलब एकर पॉइंट्स पहिले जमा हो गइल बा। अगर रउआ पहिले स्कैन नइखी कइले त QR के साफ फोटो आ GVLC ID भेजीं।\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\n'QR already scanned' ಎಂದರೆ ಇದರ ಪಾಯಿಂಟ್‌ಗಳು ಈಗಾಗಲೇ ಜಮೆಯಾಗಿವೆ. ನೀವು ಮೊದಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿಲ್ಲದಿದ್ದರೆ QR ಫೋಟೋ ಮತ್ತು GVLC ID ಕಳುಹಿಸಿ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\n'QR already scanned' என்றால் இதன் புள்ளிகள் ஏற்கனவே வரவு வைக்கப்பட்டுவிட்டன. நீங்கள் இதற்கு முன் ஸ்கேன் செய்யவில்லை என்றால் QR புகைப்படம் மற்றும் GVLC ID அனுப்பவும்.\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\n'QR already scanned' అంటే దీని పాయింట్లు ముందే జమ అయ్యాయి. మీరు ముందు స్కాన్ చేయకపోతే QR ఫోటో మరియు GVLC ID పంపండి.\nధన్యవాదాలు."
    }
  },
  "otp": {
    "shortcut": "/otp",
    "title": "Login or OTP Problem",
    "category": "General & Scanning",
    "keywordsHint": "OTP / login error",
    "groupTemplate": "Kindly check app login / OTP issue - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nलॉगिन/OTP में समस्या हो तो रजिस्टर्ड मोबाइल नंबर जांचें, नेटवर्क चेक करें और Play Store से ऐप अपडेट करें। फिर भी OTP न आए तो GVLC ID और एरर का स्क्रीनशॉट भेजें।\nधन्यवाद।",
      "en": "Dear Carpenter,\nIf you face a login/OTP issue, verify your registered mobile number, check network signal, and update the app from Play Store. If it still fails, share your GVLC ID and error screenshot.\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\nলগইন/OTP সমস্যা হলে আপনার রেজিস্টার্ড নম্বর, নেটওয়ার্ক এবং অ্যাপ আপডেট চেক করুন। তবুও না হলে GVLC ID ও এরর স্ক্রিনশট পাঠান।\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\nलॉगिन/OTP में दिक्कत होखे त रजिस्टर्ड नंबर, नेटवर्क आ ऐप अपडेट चेक करीं। फिर भी OTP ना आवे त GVLC ID आ एरर के स्क्रीनशॉट भेजीं।\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nಲಾಗಿನ್/OTP ಸಮಸ್ಯೆ ಇದ್ದರೆ ನೋಂದಾಯಿತ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ನೆಟ್‌ವರ್ಕ್ ಮತ್ತು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಪರಿಶೀಲಿಸಿ. ಇನ್ನೂ ಬರದಿದ್ದರೆ GVLC ID ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಕಳುಹಿಸಿ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\nஉள்நுழைவு/OTP சிக்கல் இருந்தால் பதிவுசெய்த எண், நெட்வொர்க் மற்றும் செயலி புதுப்பிப்பைச் சரிபார்க்கவும். இன்னும் வரவில்லை என்றால் GVLC ID மற்றும் ஸ்கிரீன்ஷாட் அனுப்பவும்.\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\nలాగిన్/OTP సమస్య ఉంటే రిజిస్టర్డ్ నంబర్, నెట్‌వర్క్ మరియు యాప్ అప్‌డేట్ చెక్ చేయండి. అయినా రాకపోతే GVLC ID మరియు ఎర్రర్ స్క్రీన్‌షాట్ పంపండి.\nధన్యవాదాలు."
    }
  },
  "amazon_use": {
    "shortcut": "/amazon",
    "title": "How to Use Amazon Voucher",
    "category": "General & Scanning",
    "keywordsHint": "Redeem Amazon PIN",
    "groupTemplate": "",
    "needsGroupEscalation": false,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nAmazon वाउचर इस्तेमाल करने का तरीका:\n1. अप्रूवल के बाद रजिस्टर्ड नंबर पर SMS में वाउचर PIN आएगा।\n2. Amazon ऐप खोलें → Amazon Pay → Add a Gift Card पर जाएं।\n3. SMS वाला PIN डालें और Add to your balance दबाएँ।\nधन्यवाद।",
      "en": "Dear Carpenter,\nHow to use your Amazon Voucher:\n1. After approval, you will get the voucher PIN via SMS on your registered mobile.\n2. Open Amazon app → Amazon Pay → Add a Gift Card.\n3. Enter the PIN and tap Add to your balance.\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\nAmazon ভাউচার ব্যবহারের নিয়ম:\n1. অ্যাপ্রুভালের পর রেজিস্টার্ড নম্বরে SMS-এ ভাউচার PIN আসবে।\n2. Amazon অ্যাপ খুলুন → Amazon Pay → Add a Gift Card-এ যান।\n3. PIN লিখে Add to your balance ক্লিক করুন।\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\nAmazon वाउचर इस्तेमाल करे के तरीका:\n1. अप्रूवल के बाद रजिस्टर्ड नंबर पर SMS में वाउचर PIN आई।\n2. Amazon ऐप खोलीं → Amazon Pay → Add a Gift Card पर जाईं।\n3. SMS वाला PIN डाल के Add to your balance दबाईं।\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nAmazon ವೋಚರ್ ಬಳಸುವ ವಿಧಾನ:\n1. ಅನುಮೋದನೆಯ ನಂತರ ನೋಂದಾಯಿತ ಸಂಖ್ಯೆಗೆ SMS ನಲ್ಲಿ PIN ಬರುತ್ತದೆ.\n2. Amazon ಆ್ಯಪ್ ತೆರೆಯಿರಿ → Amazon Pay → Add a Gift Card.\n3. PIN ನಮೂದಿಸಿ Add to your balance ಒತ್ತಿ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\nAmazon வவுச்சர் பயன்படுத்தும் முறை:\n1. ஒப்புதலுக்குப் பிறகு பதிவுசெய்த எண்ணுக்கு SMS-இல் PIN வரும்.\n2. Amazon செயலி → Amazon Pay → Add a Gift Card செல்லவும்.\n3. PIN-ஐ உள்ளிட்டு Add to your balance கிளிக் செய்யவும்.\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\nAmazon వోచర్ వాడే విధానం:\n1. అప్రూవల్ తర్వాత రిజిస్టర్డ్ నంబర్‌కు SMS లో PIN వస్తుంది.\n2. Amazon యాప్ → Amazon Pay → Add a Gift Card కి వెళ్ళండి.\n3. PIN నమోదు చేసి Add to your balance నొక్కండి.\nధన్యవాదాలు."
    }
  },
  "nosms": {
    "shortcut": "/nosms",
    "title": "Voucher SMS Not Received",
    "category": "General & Scanning",
    "keywordsHint": "Missing Amazon SMS",
    "groupTemplate": "Kindly check Amazon voucher SMS / approval status - [ID_TAG]",
    "needsGroupEscalation": true,
    "bodies": {
      "hi": "प्रिय कारपेंटर,\nवाउचर का SMS अप्रूवल के बाद ही रजिस्टर्ड नंबर पर आता है। कृपया ऐप में 'My Redemption' स्टेटस और SMS का Spam फोल्डर चेक करें। अगर अप्रूव होने के बाद भी SMS नहीं आया, तो स्क्रीनशॉट और GVLC ID भेजें।\nधन्यवाद।",
      "en": "Dear Carpenter,\nThe voucher SMS is sent to your registered mobile only after approval. Please check 'My Redemption' status and your SMS Spam folder. If it is Approved and SMS is still missing, send a screenshot and your GVLC ID.\nThank you.",
      "bn": "প্রিয় কার্পেন্টার,\nভাউচারের SMS অ্যাপ্রুভালের পরই রেজিস্টার্ড নম্বরে আসে। অনুগ্রহ করে 'My Redemption' স্ট্যাটাস ও Spam ফোল্ডার দেখুন। অ্যাপ্রুভ হওয়ার পরও SMS না এলে স্ক্রিনশট ও GVLC ID পাঠান।\nধন্যবাদ।",
      "bho": "प्रिय कारपेंटर जी,\nवाउचर के SMS अप्रूवल के बाद ही रजिस्टर्ड नंबर पर आवेला। कृपया 'My Redemption' स्टेटस आ SMS के Spam फोल्डर चेक करीं। अप्रूव भइला के बादो SMS ना आवे त स्क्रीनशॉट आ GVLC ID भेजीं।\nधन्यवाद।",
      "kn": "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್,\nವೋಚರ್ SMS ಅನುಮೋದನೆಯ ನಂತರವೇ ಬರುತ್ತದೆ. ದಯವಿಟ್ಟು 'My Redemption' ಸ್ಥಿತಿ ಮತ್ತು SMS Spam ಫೋಲ್ಡರ್ ಪರಿಶೀಲಿಸಿ. ಅನುಮೋದನೆ ಆಗಿದ್ದರೂ SMS ಬರದಿದ್ದರೆ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಮತ್ತು GVLC ID ಕಳುಹಿಸಿ.\nಧನ್ಯವಾದಗಳು.",
      "ta": "அன்புள்ள தச்சர்,\nவவுச்சர் SMS ஒப்புதலுக்குப் பிறகே வரும். 'My Redemption' நிலை மற்றும் SMS Spam கோப்புறையைப் பார்க்கவும். ஒப்புதல் பெற்றும் SMS வரவில்லை என்றால் ஸ்கிரீன்ஷாட் மற்றும் GVLC ID அனுப்பவும்.\nநன்றி.",
      "te": "ప్రియమైన కార్పెంటర్,\nవోచర్ SMS అప్రూవల్ తర్వాత మాత్రమే వస్తుంది. 'My Redemption' స్టేటస్ మరియు SMS Spam ఫోల్డర్ చెక్ చేయండి. అప్రూవ్ అయినా SMS రాకపోతే స్క్రీన్‌షాట్ మరియు GVLC ID పంపండి.\nధన్యవాదాలు."
    }
  }
};

const DEFAULT_POINT_EXPIRY_TEMPLATES = {
  "hi": "प्रिय GVLC सदस्य,\n\nGodrej Vishesh Labh Club (GVLC) की नई पॉलिसी के अनुसार अब पॉइंट्स की वैधता 18 महीने (1.5 वर्ष) कर दी गई है। 18 महीने से पुराने पॉइंट्स प्रत्येक माह की अंतिम तिथि (30/31 तारीख) को स्वतः समाप्त (Expire) हो जाएंगे।\n\nआपकी वर्तमान स्थिति निम्नानुसार है:\n\n• नाम: {name}\n• GVLC ID: {gvlc_id}\n• वर्तमान पॉइंट बैलेंस: {current_points}\n• {expiry_date} को समाप्त होने वाले पॉइंट्स: {expiring_points}\n\nआपसे अनुरोध है कि समाप्त होने वाले पॉइंट्स को जल्द से जल्द Redeem कर लें। आप अपने पॉइंट्स का रिडेम्प्शन Amazon/Shopping Voucher अथवा Bank Transfer के माध्यम से कर सकते हैं।\n\nयदि रिडेम्प्शन के दौरान किसी प्रकार की समस्या या Error आ रही हो, तो कृपया Error का Screenshot हमारे साथ WhatsApp पर साझा करें।\n\nधन्यवाद,\nGodrej Vishesh Labh Club (GVLC) Team",
  "en": "Dear GVLC Member,\n\nAs per the updated Godrej Vishesh Labh Club (GVLC) policy, point validity is 18 months (1.5 years). Points older than 18 months automatically expire on the last date of each month (30th/31st).\n\nHere is your current point status:\n\n• Name: {name}\n• GVLC ID: {gvlc_id}\n• Current Point Balance: {current_points}\n• Points Expiring on {expiry_date}: {expiring_points}\n\nPlease redeem your expiring points at the earliest via Amazon/Shopping Voucher or Bank Transfer.\n\nIf you face any error during redemption, please share a screenshot on WhatsApp for quick help.\n\nThank you,\nGodrej Vishesh Labh Club (GVLC) Team",
  "bn": "প্রিয় GVLC সদস্য,\n\nGodrej Vishesh Labh Club (GVLC)-এর নতুন নিয়ম অনুযায়ী পয়েন্টের মেয়াদ ১৮ মাস। ১৮ মাসের পুরনো পয়েন্ট প্রতি মাসের শেষ তারিখে (৩০/৩১) স্বয়ংক্রিয়ভাবে মেয়াদোত্তীর্ণ (Expire) হয়ে যাবে।\n\nআপনার বর্তমান পয়েন্টের বিবরণ:\n\n• নাম: {name}\n• GVLC ID: {gvlc_id}\n• বর্তমান পয়েন্ট ব্যালেন্স: {current_points}\n• {expiry_date} তারিখে মেয়াদোত্তীর্ণ হবে: {expiring_points}\n\nঅনুগ্রহ করে দ্রুত আপনার পয়েন্ট Amazon ভাউচার বা ব্যাংক ট্রান্সফারের মাধ্যমে রিডিম করুন। কোনো সমস্যা হলে WhatsApp-এ স্ক্রিনশট পাঠান।\n\nধন্যবাদ,\nGodrej Vishesh Labh Club (GVLC) Team",
  "bho": "प्रिय GVLC सदस्य जी,\n\nGodrej Vishesh Labh Club (GVLC) के नया नियम के हिसाब से पॉइंट्स के वैधता 18 महीना बा। 18 महीना से पुरान पॉइंट्स हर महीना के आखिरी तारीख (30/31) के अपने आप Expire हो जाई।\n\nराउर वर्तमान स्थिति:\n\n• नाम: {name}\n• GVLC ID: {gvlc_id}\n• वर्तमान पॉइंट बैलेंस: {current_points}\n• {expiry_date} के खतम होखे वाला पॉइंट्स: {expiring_points}\n\nकृपया ई पॉइंट्स जल्दी से जल्दी Amazon वाउचर चाहे बैंक ट्रांसफर से रिडीम कर लीं। कवनो दिक्कत होखे त WhatsApp पर स्क्रीनशॉट भेजीं।\n\nधन्यवाद,\nGodrej Vishesh Labh Club (GVLC) Team",
  "kn": "ಪ್ರಿಯ GVLC ಸದಸ್ಯರೇ,\n\nGodrej Vishesh Labh Club (GVLC) ಹೊಸ ನಿಯಮದಂತೆ ಪಾಯಿಂಟ್‌ಗಳ ಮಾನ್ಯತೆ 18 ತಿಂಗಳುಗಳು. 18 ತಿಂಗಳಿಗಿಂತ ಹಳೆಯ ಪಾಯಿಂಟ್‌ಗಳು ಪ್ರತಿ ತಿಂಗಳ ಕೊನೆಯ ದಿನಾಂಕದಂದು (30/31) ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಅವಧಿ ಮುಗಿಯುತ್ತವೆ.\n\nನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ:\n\n• ಹೆಸರು: {name}\n• GVLC ID: {gvlc_id}\n• ಪ್ರಸ್ತುತ ಪಾಯಿಂಟ್ ಬ್ಯಾಲೆನ್ಸ್: {current_points}\n• {expiry_date} ರಂದು ಮುಗಿಯುವ ಪಾಯಿಂಟ್‌ಗಳು: {expiring_points}\n\nದಯವಿಟ್ಟು ಆದಷ್ಟು ಬೇಗ Amazon ವೋಚರ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮೂಲಕ ರಿಡೀಮ್ ಮಾಡಿ. ಯಾವುದೇ ಸಮಸ್ಯೆ ಇದ್ದರೆ WhatsApp ನಲ್ಲಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಕಳುಹಿಸಿ.\n\nಧನ್ಯವಾದಗಳು,\nGodrej Vishesh Labh Club (GVLC) Team",
  "ta": "அன்புள்ள GVLC உறுப்பினர்,\n\nGodrej Vishesh Labh Club (GVLC) புதிய விதியின்படி புள்ளிகளின் செல்லுபடியாகும் காலம் 18 மாதங்கள். 18 மாதங்களுக்கு மேல் பழமையான புள்ளிகள் மாதத்தின் கடைசி நாளில் (30/31) தானாக காலாவதியாகும்.\n\nஉங்கள் தற்போதைய நிலை:\n\n• பெயர்: {name}\n• GVLC ID: {gvlc_id}\n• தற்போதைய புள்ளிகள்: {current_points}\n• {expiry_date} அன்று காலாவதியாகும் புள்ளிகள்: {expiring_points}\n\nதயவுசெய்து விரைவில் Amazon வவுச்சர் அல்லது வங்கி பரிமாற்றம் மூலம் ரிடீம் செய்யவும். சிக்கல் இருந்தால் WhatsApp-இல் ஸ்கிரீன்ஷாட் அனுப்பவும்.\n\nநன்றி,\nGodrej Vishesh Labh Club (GVLC) Team",
  "te": "ప్రియమైన GVLC సభ్యులారా,\n\nGodrej Vishesh Labh Club (GVLC) కొత్త పాలసీ ప్రకారం పాయింట్ల గడువు 18 నెలలు. 18 నెలల కంటే పాత పాయింట్లు ప్రతి నెల చివరి తేదీన (30/31) ఆటోమేటిక్‌గా ఎక్స్‌పైర్ అవుతాయి.\n\nమీ ప్రస్తుత వివరాలు:\n\n• పేరు: {name}\n• GVLC ID: {gvlc_id}\n• ప్రస్తుత పాయింట్ బ్యాలెన్స్: {current_points}\n• {expiry_date} న ఎక్స్‌పైర్ అయ్యే పాయింట్లు: {expiring_points}\n\nదయచేసి వీలైనంత త్వరగా Amazon వోచర్ లేదా బ్యాంక్ ట్రాన్స్‌ఫర్ ద్వారా రిడీమ్ చేసుకోండి. ఏదైనా సమస్య ఉంటే WhatsApp లో స్క్రీన్‌షాట్ పంపండి.\n\nధన్యవాదాలు,\nGodrej Vishesh Labh Club (GVLC) Team"
};

function getLangLabel(code) {
  const hit = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  return hit ? hit.label : "हिंदी (Hindi)";
}


function toTitleCase(str) {
  return String(str || "")
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

const LOCALIZED_GREETINGS = {
  en: { named: (n) => `Dear ${n},`, generic: "Dear Carpenter," },
  hi: { named: (n) => `प्रिय ${n} जी,`, generic: "प्रिय कारपेंटर," },
  bn: { named: (n) => `প্রিয় ${n},`, generic: "প্রিয় কার্পেন্টার," },
  bho: { named: (n) => `प्रिय ${n} जी,`, generic: "प्रिय कारपेंटर जी," },
  kn: { named: (n) => `ಪ್ರಿಯ ${n},`, generic: "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್," },
  ta: { named: (n) => `அன்புள்ள ${n},`, generic: "அன்புள்ள தச்சர்," },
  te: { named: (n) => `ప్రియమైన ${n},`, generic: "ప్రియమైన కార్పెంటర్," }
};

const LOCALIZED_SIGNOFFS = {
  en: "Thank you.\nRegards,\nGodrej Vishesh Labh Club Team",
  hi: "धन्यवाद।\nसादर,\nGodrej Vishesh Labh Club टीम",
  bn: "ধন্যবাদ।\nশুভেচ্ছান্তে,\nGodrej Vishesh Labh Club টিম",
  bho: "धन्यवाद।\nसादर,\nGodrej Vishesh Labh Club टीम",
  kn: "ಧನ್ಯವಾದಗಳು.\nವಂದನೆಗಳೊಂದಿಗೆ,\nGodrej Vishesh Labh Club ತಂಡ",
  ta: "நன்றி.\nஅன்புடன்,\nGodrej Vishesh Labh Club குழு",
  te: "ధన్యవాదాలు.\nనమస్కారాలతో,\nGodrej Vishesh Labh Club టీమ్"
};

const LOCALIZED_HELPLINE_NOTES = {
  en: "Note: This official helpline mobile number serves 17,000+ carpenters and contractors. For the fastest resolution to your query, please send us a WhatsApp message.",
  hi: "नोट: यह आधिकारिक हेल्पलाइन मोबाइल नंबर 17,000+ कारपेंटर और कॉन्ट्रैक्टर की सहायता के लिए है। अपनी समस्या के सबसे तेज़ समाधान के लिए कृपया हमें WhatsApp पर मैसेज भेजें।",
  bn: "বিঃদ্রঃ: এই অফিসিয়াল হেল্পলাইন মোবাইল নম্বরটি ১৭,০০০+ কার্পেন্টার ও কন্ট্রাক্টরের সেবায় নিয়োজিত। আপনার সমস্যার দ্রুত সমাধানের জন্য অনুগ্রহ করে WhatsApp-এ মেসেজ পাঠান।",
  bho: "नोट: ई आधिकारिक हेल्पलाइन मोबाइल नंबर 17,000+ कारपेंटर आ कॉन्ट्रैक्टर के मदद खातिर बा। जल्दी समाधान खातिर कृपया हमरा के WhatsApp पर मैसेज भेजीं।",
  kn: "ಗಮನಿಸಿ: ಈ ಅಧಿಕೃತ ಹೆಲ್ಪ್‌ಲೈನ್ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ 17,000+ ಕಾರ್ಪೆಂಟರ್ ಮತ್ತು ಕಾಂಟ್ರಾಕ್ಟರ್‌ಗಳಿಗೆ ಸೇವೆ ನೀಡುತ್ತದೆ. ನಿಮ್ಮ ಸಮಸ್ಯೆಗೆ ತ್ವರಿತ ಪರಿಹಾರಕ್ಕಾಗಿ ದಯವಿಟ್ಟು WhatsApp ನಲ್ಲಿ ಸಂದೇಶ ಕಳುಹಿಸಿ.",
  ta: "குறிப்பு: இந்த அதிகாரப்பூர்வ உதவி எண் (Official Helpline Mobile Number) 17,000+ தச்சர்கள் மற்றும் ஒப்பந்ததாரர்களுக்கு சேவை செய்கிறது. விரைவான தீர்விற்கு தயவுசெய்து WhatsApp-இல் செய்தி அனுப்பவும்.",
  te: "గమనిక: ఈ అధికారిక హెల్ప్‌లైన్ మొಬైల్ నంబర్ 17,000+ కార్పెంటర్లు మరియు కాంట్రాక్టర్లకు సేవలు అందిస్తుంది. మీ సమస్యకు త్వరగా పరిష్కారం కోసం దయచేసి మాకు WhatsApp లో మెసేజ్ పంపండి."
};

function stripTrailingSignoff(text) {
  let lines = String(text || "").trim().split("\n");
  const trailingPatterns = [
    /^[\s*🙏]*thank\s*you[\s!.🙏*]*$/i,
    /^[\s*🙏]*regards[\s:,.*]*$/i,
    /^[\s*🙏]*(team[, ]*)?(godrej\s*)?(vishesh\s*labh\s*club|gvlc)(\s*team)?[\s*]*$/i,
    /^[\s*🙏]*धन्यवाद[\s।!🙏*]*$/,
    /^[\s*🙏]*सादर[\s:,।*]*$/,
    /^[\s*🙏]*(टीम[, ]*)?(godrej\s*)?(vishesh\s*labh\s*club|gvlc)(\s*टीम)?[\s*]*$/i,
    /^[\s*🙏]*ধন্যবাদ[\s।!🙏*]*$/,
    /^[\s*🙏]*(টিম[, ]*)?(godrej\s*)?(vishesh\s*labh\s*club|gvlc)[\s*]*$/i,
    /^[\s*🙏]*ಧನ್ಯವಾದಗಳು[\s.!🙏*]*$/,
    /^[\s*🙏]*(ತಂಡ[, ]*)?(godrej\s*)?(vishesh\s*labh\s*club|gvlc)[\s*]*$/i,
    /^[\s*🙏]*நன்றி[\s.!🙏*]*$/,
    /^[\s*🙏]*(குழு[, ]*)?(godrej\s*)?(vishesh\s*labh\s*club|gvlc)[\s*]*$/i,
    /^[\s*🙏]*ధన్యవాదాలు[\s.!🙏*]*$/,
    /^[\s*🙏]*(టీమ్[, ]*)?(godrej\s*)?(vishesh\s*labh\s*club|gvlc)[\s*]*$/i
  ];

  while (lines.length > 0) {
    const last = lines[lines.length - 1].trim();
    if (!last || trailingPatterns.some((p) => p.test(last))) {
      lines.pop();
    } else {
      break;
    }
  }
  return lines.join("\n").trim();
}

function getScriptBody(scriptKey, lang = "hi", memberName = "", opts = {}) {
  const script = GVLC_SCRIPTS[scriptKey];
  if (!script) return "";
  const bodies = script.bodies || {};
  let text = bodies[lang] || bodies.hi || bodies.en || "";

  const cleanName = memberName ? toTitleCase(memberName) : "";
  const cleanGvlcId = String(opts.gvlcId || "").trim();
  const appendStandardFooter = opts.appendStandardFooter === true;
  const includeHelplineNote = opts.includeHelplineNote === true;

  const greetingRegexMap = {
    en: /^(\*?)(Dear|Hello)\s+(?:Carpenter\/Contractor|Carpenter)([,،]?)(\*?)/i,
    hi: /^(\*?)(प्रिय|नमस्कार)\s+(?:कारपेंटर\/कॉन्ट्रैक्टर जी|कारपेंटर जी|कारपेंटर|Carpenter जी|Carpenter)([,،]?)(\*?)/,
    bho: /^(\*?)(प्रिय|नमस्कार)\s+(?:कारपेंटर\/कॉन्ट्रैक्टर जी|कारपेंटर जी|कारपेंटर|Carpenter जी|Carpenter)([,،]?)(\*?)/,
    bn: /^(\*?)(প্রিয়|নমস্কার)\s+(?:কার্পেন্টার\/কন্ট্রাক্টর|কার্পেন্টার)([,،]?)(\*?)/,
    kn: /^(\*?)(ಪ್ರಿಯ|ನಮಸ್ಕಾರ)\s+(?:ಕಾರ್ಪೆಂಟರ್\/ಕಾಂಟ್ರಾಕ್ಟರ್|ಕಾರ್ಪೆಂಟರ್)([,،]?)(\*?)/,
    ta: /^(\*?)(அன்புள்ள|வணக்கம்)\s+(?:தச்சர்\/ஒப்பந்ததாரர்|தச்சர்)([,،]?)(\*?)/,
    te: /^(\*?)(ప్రియమైన|నమస్కారం)\s+(?:కార్పెంటర్\/కాంట్రాక్టర్|కార్పెంటర్)([,،]?)(\*?)/
  };

  const greetPack = LOCALIZED_GREETINGS[lang] || LOCALIZED_GREETINGS.en;
  const greetRe = greetingRegexMap[lang] || greetingRegexMap.en;
  const hasGreeting = greetRe.test(text);

  if (cleanName) {
    if (hasGreeting) {
      if (lang === "hi" || lang === "bho") {
        text = text.replace(greetRe, `$1$2 ${cleanName} जी$3$4`);
      } else {
        text = text.replace(greetRe, `$1$2 ${cleanName}$3$4`);
      }
    } else {
      text = `${greetPack.named(cleanName)}\n\n${text}`;
    }
  } else if (!hasGreeting && appendStandardFooter) {
    text = `${greetPack.generic}\n\n${text}`;
  }

  // Insert GVLC ID cleanly right below greeting line when present
  if (cleanGvlcId) {
    const parts = text.split("\n");
    if (parts.length > 0 && (hasGreeting || cleanName || appendStandardFooter)) {
      const firstLine = parts[0];
      const rest = parts.slice(1).join("\n").replace(/^\n+/, "");
      text = `${firstLine}\nGVLC ID: ${cleanGvlcId}\n\n${rest}`;
    } else {
      text = `GVLC ID: ${cleanGvlcId}\n\n${text}`;
    }
  }

  if (appendStandardFooter) {
    text = stripTrailingSignoff(text);
    const signoff = LOCALIZED_SIGNOFFS[lang] || LOCALIZED_SIGNOFFS.en;
    text = `${text}\n\n${signoff}`;
    if (includeHelplineNote) {
      const note = LOCALIZED_HELPLINE_NOTES[lang] || LOCALIZED_HELPLINE_NOTES.en;
      text = `${text}\n\n_${note}_`;
    }
  }

  return text;
}

const DEFAULT_PROMO_SCHEMES = [
  {
    id: "argo_box_2026",
    title: "ARGO BOX Gift Scheme (Oct–Nov 2026)",
    body: `प्रिय {name} जी ({gvlc_id}),

🔥 ARGO BOX पर नई Gift Scheme!

📅 Scheme Period: 11 अक्टूबर – 10 नवंबर 2026

ज्यादा ARGO BOX Scan करें और शानदार Gifts पाएं! 🎉

🔹 12–21 Scans: 🎁 Godrej Branded Bottle
🔹 22–31 Scans: 🎁 Bottle + Tiffin Box
🔹 32–41 Scans: 🎒 American Tourister Duffle Bag
🔹 42+ Scans: 🥤 Kenstar 500W 2-Jar Mixer Grinder

🔥 जितने ज्यादा Scans, उतना शानदार Gift!
अभी से Scanning शुरू करें! 🚀`
  }
];

const DEFAULT_PENNY_DROP_TEMPLATE = `प्रिय {name} जी,

आपके GVLC खाते (GVLC ID: {gvlc_id}) में बैंक ट्रांसफर के लिए ₹1 का Penny Drop Verification दिनांक {date} को सफलतापूर्वक हो चुका है, लेकिन आपकी तरफ से इसकी Confirmation अभी Pending है।

कृपया अपने बैंक खाते में ₹1 की राशि प्राप्त होने की पुष्टि का Screenshot या Confirmation WhatsApp पर भेज दें। 📲

आपकी Confirmation मिलने के बाद ही बैंक ट्रांसफर की प्रक्रिया आगे बढ़ेगी और शेष राशि 7 कार्यदिवस के भीतर आपके खाते में जमा कर दी जाएगी।

धन्यवाद 🙏
Godrej Vishesh Labh Club (GVLC)`;

const QUICK_GROUP_TEMPLATES = [
  { label: "KYC", template: "Kindly verify the KYC - [ID_TAG]" },
  { label: "Resubmit KYC", template: "The carpenter has resubmitted the Aadhaar details - Kindly clear KYC - [ID_OR_MOBILE]" },
  { label: "CC", template: "Kindly clear the CC Verification - [ID_TAG]" },
  { label: "Bank", template: "Kindly verify the Bank Details - [ID_TAG]" },
  { label: "Penny Drop", template: "The carpenter has given the penny drop confirmation - [ID_TAG]" },
  { label: "Clear", template: "" }
];

function formatGroupMessage(template, gvlcId, mobileNo) {
  if (!template || !template.trim()) return "";
  const cleanId = (gvlcId || "").trim();
  const cleanMobile = (mobileNo || "").trim();
  let idTag = "";
  let idOrMobile = "";
  if (cleanId) {
    idTag = `GVLC 🆔 - ${cleanId}`;
    idOrMobile = cleanId;
  } else if (cleanMobile) {
    idTag = `Mobile No - ${cleanMobile}`;
    idOrMobile = `Mobile No - ${cleanMobile}`;
  } else {
    idTag = `Mobile No - [Enter Mobile/ID]`;
    idOrMobile = `[Enter Mobile/ID]`;
  }
  return template
    .replace(/\[ID_TAG\]/g, idTag)
    .replace(/\[ID_OR_MOBILE\]/g, idOrMobile)
    .replace(/\[ID\]/g, cleanId || cleanMobile || "[Enter Mobile/ID]");
}

function fillPersonalPlaceholders(template, { name, gvlcId, memberType, date, mobile }) {
  const cleanName = (name || "").trim() ? toTitleCase(name) : "GVLC सदस्य";
  const cleanId = (gvlcId || "").trim() || "GVLC";
  const cleanType = (memberType || "").trim() || "कारपेंटर/कॉन्ट्रैक्टर";
  const cleanDate = (date || "").trim() || "-";
  const cleanMobile = (mobile || "").trim() || "";

  let out = template
    .replace(/\{name\}/gi, cleanName)
    .replace(/\{gvlc_id\}/gi, cleanId)
    .replace(/\{type\}/gi, cleanType)
    .replace(/\{date\}/gi, cleanDate)
    .replace(/\{mobile\}/gi, cleanMobile);

  if (!gvlcId) {
    out = out.replace(/\s*\(GVLC\)/g, "").replace(/\(GVLC ID:\s*GVLC\)/g, "");
  }
  return out;
}

function fillPointExpiryPlaceholders(template, { name, gvlcId, currentPoints, expiringPoints, expiryDate, mobile }) {
  const hasCurrent = currentPoints !== null && currentPoints !== undefined && String(currentPoints).trim() !== "";
  const hasExpiring = expiringPoints !== null && expiringPoints !== undefined && String(expiringPoints).trim() !== "";
  const fmtNum = (v) => {
    const n = Number(String(v || "").replace(/[,\s]/g, ""));
    return Number.isFinite(n) ? n.toLocaleString("en-IN") : String(v || "").trim();
  };

  let out = template;
  // Cleanly omit bullet lines when Quick-Add leaves current or expiring points blank
  if (!hasCurrent) {
    out = out.replace(/^.*\{current_points\}.*\n?/gim, "");
  }
  if (!hasExpiring) {
    out = out.replace(/^.*\{expiring_points\}.*\n?/gim, "");
  }
  if (!gvlcId || !String(gvlcId).trim()) {
    out = out.replace(/^.*\{gvlc_id\}.*\n?/gim, "");
  }

  out = out
    .replace(/\{name\}/gi, (name || "").trim() ? toTitleCase(name) : "GVLC सदस्य")
    .replace(/\{gvlc_id\}/gi, (gvlcId || "").trim() || "-")
    .replace(/\{current_points\}/gi, hasCurrent ? fmtNum(currentPoints) : "")
    .replace(/\{expiring_points\}/gi, hasExpiring ? fmtNum(expiringPoints) : "")
    .replace(/\{expiry_date\}/gi, (expiryDate || "").trim() || "Month End")
    .replace(/\{mobile\}/gi, (mobile || "").trim() || "");

  return out.replace(/\n{3,}/g, "\n\n").trim();
}

// ==========================================
// V5.0: 7-LANGUAGE ENGAGEMENT ACTIVITY INVITES (CCRP & GVLC MEETS)
// ==========================================
function buildCcrpInviteMessage({ lang = "hi", isExisting, name, gvlcId, storeName, date, time, address, mapLink }) {
  const cleanName = name ? toTitleCase(name) : "";
  const store = (storeName || "").trim() || "[Hardware Store]";
  const dt = (date || "").trim() || "[Date]";
  const tm = (time || "").trim() || "[Time]";
  const addr = (address || "").trim() || "[Venue Address]";
  const mapUrl = (mapLink || "").trim();

  const templates = {
    en: {
      greetExisting: `Dear ${cleanName || "Carpenter"},` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "Dear Carpenter / Contractor,",
      body: `You are cordially invited to an exclusive meeting for carpenters and contractors organized at *${store}*.\n\n📅 *Date:* ${dt}\n⏰ *Time:* ${tm}\n📍 *Venue:* ${addr}\n\nThis meeting is specially for carpenters and contractors. During the session, we will share details about our *latest new product launches* and our special loyalty program, *Godrej Vishesh Labh Club (GVLC)*, designed exclusively for carpenters and contractors.`,
      aadhaarNote: `\n\n🪪 *New Enrollment Note:* To open your new GVLC account and start earning loyalty benefits, please bring your *Aadhaar Card* with you so we can enroll you at the meet.`,
      mapLine: mapUrl ? `\n\n🗺️ *Venue Location:* ${mapUrl}` : "",
      signoff: `\n\nWe request you to kindly attend.\n\nRegards,\n*Godrej Vishesh Labh Club Team*`
    },
    hi: {
      greetExisting: `प्रिय ${cleanName || "कारपेंटर"} जी,` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "प्रिय कारपेंटर / कॉन्ट्रैक्टर जी,",
      body: `हम *${store}* पर कारपेंटर और कॉन्ट्रैक्टर भाइयों के लिए एक विशेष मीटिंग का आयोजन कर रहे हैं।\n\n📅 *तारीख:* ${dt}\n⏰ *समय:* ${tm}\n📍 *स्थान:* ${addr}\n\nयह मीटिंग केवल कारपेंटर और कॉन्ट्रैक्टर भाइयों के लिए है। इसमें आपको हमारे *नए लॉन्च हुए प्रोडक्ट्स* और कारपेंटर/कॉन्ट्रैक्टर के लिए विशेष रूप से बनाए गए लॉयल्टी प्रोग्राम *Godrej Vishesh Labh Club (GVLC)* की पूरी जानकारी दी जाएगी।`,
      aadhaarNote: `\n\n🪪 *नए अकाउंट के लिए:* यदि आपका GVLC ऐप में अकाउंट नहीं है, तो कृपया अपना *आधार कार्ड (Aadhaar Card)* साथ लेकर आएं ताकि मीटिंग में आपका नया GVLC अकाउंट बनाया जा सके।`,
      mapLine: mapUrl ? `\n\n🗺️ *लोकेशन लिंक:* ${mapUrl}` : "",
      signoff: `\n\nआपसे अनुरोध है कि इस मीटिंग में अवश्य शामिल हों।\n\nसादर,\n*Godrej Vishesh Labh Club टीम*`
    },
    bn: {
      greetExisting: `প্রিয় ${cleanName || "কার্পেন্টার"},` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "প্রিয় কার্পেন্টার / কন্ট্রাক্টর,",
      body: `আমরা *${store}*-এ শুধুমাত্র কার্পেন্টার ও কন্ট্রাক্টরদের জন্য একটি বিশেষ মিটিংয়ের আয়োজন করছি।\n\n📅 *তারিখ:* ${dt}\n⏰ *সময়:* ${tm}\n📍 *ঠিকানা:* ${addr}\n\nএখানে আমাদের *নতুন লঞ্চ হওয়া প্রোডাক্ট* এবং বিশেষ লয়্যালটি প্রোগ্রাম *Godrej Vishesh Labh Club (GVLC)* সম্পর্কে বিস্তারিত জানানো হবে।`,
      aadhaarNote: `\n\n🪪 *নতুন অ্যাকাউন্টের জন্য:* GVLC অ্যাকাউন্ট খুলতে অনুগ্রহ করে আপনার *আধার কার্ড (Aadhaar Card)* সাথে নিয়ে আসুন।`,
      mapLine: mapUrl ? `\n\n🗺️ *লোকেশন লিংক:* ${mapUrl}` : "",
      signoff: `\n\nঅনুগ্রহ করে অবশ্যই উপস্থিত থাকুন।\n\nশুভেচ্ছান্তে,\n*Godrej Vishesh Labh Club টিম*`
    },
    bho: {
      greetExisting: `प्रिय ${cleanName || "कारपेंटर"} जी,` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "प्रिय कारपेंटर / कॉन्ट्रैक्टर जी,",
      body: `*${store}* पर कारपेंटर आ कॉन्ट्रैक्टर भाई लोग खातिर एगो खास मीटिंग राखल गइल बा।\n\n📅 *तारीख:* ${dt}\n⏰ *समय:* ${tm}\n📍 *पता:* ${addr}\n\nई मीटिंग खाली कारपेंटर आ कॉन्ट्रैक्टर खातिर बा। एहमें कंपनी के *नया प्रोडक्ट्स* आ *Godrej Vishesh Labh Club (GVLC)* लॉयल्टी प्रोग्राम के जानकारी दिहल जाई।`,
      aadhaarNote: `\n\n🪪 *नया अकाउंट खातिर:* GVLC में नया अकाउंट खोले खातिर कृपया आपन *आधार कार्ड (Aadhaar Card)* साथे लेके आईं।`,
      mapLine: mapUrl ? `\n\n🗺️ *लोकेशन लिंक:* ${mapUrl}` : "",
      signoff: `\n\nरउआ से निवेदन बा कि समय पर जरूर आईं।\n\nसादर,\n*Godrej Vishesh Labh Club टीम*`
    },
    kn: {
      greetExisting: `ಪ್ರಿಯ ${cleanName || "ಕಾರ್ಪೆಂಟರ್"},` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "ಪ್ರಿಯ ಕಾರ್ಪೆಂಟರ್ / ಕಾಂಟ್ರಾಕ್ಟರ್,",
      body: `*${store}* ನಲ್ಲಿ ಕಾರ್ಪೆಂಟರ್ ಮತ್ತು ಕಾಂಟ್ರಾಕ್ಟರ್‌ಗಳಿಗಾಗಿ ವಿಶೇಷ ಸಭೆಯನ್ನು ಆಯೋಜಿಸಲಾಗಿದೆ.\n\n📅 *ದಿನಾಂಕ:* ${dt}\n⏰ *ಸಮಯ:* ${tm}\n📍 *ಸ್ಥಳ:* ${addr}\n\nಈ ಸಭೆಯಲ್ಲಿ ನಮ್ಮ *ಹೊಸ ಉತ್ಪನ್ನಗಳು* ಮತ್ತು ವಿಶೇಷ ಲಾಯಲ್ಟಿ ಪ್ರೋಗ್ರಾಂ *Godrej Vishesh Labh Club (GVLC)* ಬಗ್ಗೆ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ನೀಡಲಾಗುವುದು.`,
      aadhaarNote: `\n\n🪪 *ಹೊಸ ಖಾತೆಗಾಗಿ:* ಹೊಸ GVLC ಖಾತೆ ತೆರೆಯಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ *ಆಧಾರ್ ಕಾರ್ಡ್ (Aadhaar Card)* ತರಲು ವಿನಂತಿ.`,
      mapLine: mapUrl ? `\n\n🗺️ *ಸ್ಥಳದ ಲಿಂಕ್:* ${mapUrl}` : "",
      signoff: `\n\nದಯವಿಟ್ಟು ತಪ್ಪದೇ ಭಾಗವಹಿಸಿ.\n\nವಂದನೆಗಳೊಂದಿಗೆ,\n*Godrej Vishesh Labh Club ತಂಡ*`
    },
    ta: {
      greetExisting: `அன்புள்ள ${cleanName || "தச்சர்"},` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "அன்புள்ள தச்சர் / ஒப்பந்ததாரர்,",
      body: `*${store}* கடையில் தச்சர்கள் மற்றும் ஒப்பந்ததாரர்களுக்கான சிறப்பு சந்திப்பு நடைபெற உள்ளது.\n\n📅 *தேதி:* ${dt}\n⏰ *நேரம்:* ${tm}\n📍 *முகவரி:* ${addr}\n\nஇதில் எங்கள் *புதிய தயாரிப்புகள்* மற்றும் *Godrej Vishesh Labh Club (GVLC)* சிறப்பு திட்டம் குறித்து விரிவாகத் தெரிவிக்கப்படும்.`,
      aadhaarNote: `\n\n🪪 *புதிய கணக்கு தொடங்க:* GVLC கணக்கு தொடங்க தயவுசெய்து உங்கள் *ஆதார் அட்டையை (Aadhaar Card)* கொண்டு வரவும்.`,
      mapLine: mapUrl ? `\n\n🗺️ *இருப்பிட இணைப்பு:* ${mapUrl}` : "",
      signoff: `\n\nதயவுசெய்து தவறாமல் கலந்துகொள்ளவும்.\n\nஅன்புடன்,\n*Godrej Vishesh Labh Club குழு*`
    },
    te: {
      greetExisting: `ప్రియమైన ${cleanName || "కార్పెంటర్"},` + (gvlcId ? `\nGVLC ID: ${gvlcId}` : ""),
      greetNew: "ప్రియమైన కార్పెంటర్ / కాంట్రాక్టర్,",
      body: `*${store}* వద్ద కార్పెంటర్లు మరియు కాంట్రాక్టర్ల కోసం ప్రత్యేక మీటింగ్ నిర్వహిస్తున్నాము.\n\n📅 *తేదీ:* ${dt}\n⏰ *సమయం:* ${tm}\n📍 *చిరునామా:* ${addr}\n\nఈ సమావేశంలో మా *కొత్త ఉత్పత్తులు* మరియు ప్రత్యేక లాయల్టీ ప్రోగ్రామ్ *Godrej Vishesh Labh Club (GVLC)* గురించి పూర్తి వివరాలు అందిస్తాము.`,
      aadhaarNote: `\n\n🪪 *కొత్త ఖాతా కోసం:* కొత్త GVLC ఖాతా ప్రారంభించడానికి దయచేసి మీ *ఆధార్ కార్డ్ (Aadhaar Card)* తీసుకురండి.`,
      mapLine: mapUrl ? `\n\n🗺️ *లొకేషన్ లింక్:* ${mapUrl}` : "",
      signoff: `\n\nదయచేసి తప్పకుండా హాజరు కాగలరు.\n\nనమస్కారాలతో,\n*Godrej Vishesh Labh Club టీమ్*`
    }
  };

  const t = templates[lang] || templates.en;
  const greeting = isExisting ? t.greetExisting : t.greetNew;
  return `${greeting}\n\n${t.body}${isExisting ? "" : t.aadhaarNote}${t.mapLine}${t.signoff}`;
}

function buildGvlcMeetInviteMessage({ lang = "hi", name, gvlcId, city, venue, date, time, mapLink }) {
  const cleanName = name ? toTitleCase(name) : "";
  const ct = (city || "").trim();
  const ven = (venue || "").trim() || "[Venue Name & Address]";
  const dt = (date || "").trim() || "[Date]";
  const tm = (time || "").trim() || "[Time]";
  const mapUrl = (mapLink || "").trim();

  const templates = {
    en: `Dear ${cleanName || "GVLC Member"},${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\nYou are cordially invited to our exclusive *Godrej Vishesh Labh Club (GVLC) Carpenter & Contractor Meet*${ct ? ` in *${ct}*` : ""}!\n\n📅 *Date:* ${dt}\n⏰ *Time:* ${tm}\n📍 *Venue:* ${ven}${mapUrl ? `\n🗺️ *Location Map:* ${mapUrl}` : ""}\n\n*Event Highlights:*\n• Presentation on the *GVLC App* — latest features & updates\n• Training & briefing on *newly launched Godrej products*\n• Interactive *Q&A and Feedback session*\n• *Dinner & Special Gift Distribution*\n\nYour presence is valuable to us. We look forward to welcoming you!\n\nRegards,\n*Godrej Vishesh Labh Club Team*`,

    hi: `प्रिय ${cleanName || "GVLC सदस्य"} जी,${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\nआपको${ct ? ` *${ct}* में आयोजित` : ""} हमारे विशेष *Godrej Vishesh Labh Club (GVLC) कारपेंटर एवं कॉन्ट्रैक्टर मीट* में सादर आमंत्रित किया जाता है!\n\n📅 *तारीख:* ${dt}\n⏰ *समय:* ${tm}\n📍 *स्थान:* ${ven}${mapUrl ? `\n🗺️ *लोकेशन मैप:* ${mapUrl}` : ""}\n\n*मीट के मुख्य आकर्षण:*\n• *GVLC ऐप* के नए फीचर्स और अपडेट्स की प्रेजेंटेशन\n• कंपनी के *नए लॉन्च हुए प्रोडक्ट्स* की जानकारी व ट्रेनिंग\n• *प्रश्न-उत्तर (Q&A) एवं फीडबैक सेशन*\n• *डिनर (Dinner) एवं आकर्षक गिफ्ट वितरण*\n\nआपकी उपस्थिति हमारे लिए महत्वपूर्ण है। कृपया समय पर अवश्य पधारें।\n\nसादर,\n*Godrej Vishesh Labh Club टीम*`,

    bn: `প্রিয় ${cleanName || "GVLC সদস্য"},${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\nআপনাকে${ct ? ` *${ct}*-এ আয়োজিত` : ""} আমাদের বিশেষ *Godrej Vishesh Labh Club (GVLC) কার্পেন্টার ও কন্ট্রাক্টর মিটে* সাদর আমন্ত্রণ জানানো হচ্ছে!\n\n📅 *তারিখ:* ${dt}\n⏰ *সময়:* ${tm}\n📍 *স্থান:* ${ven}${mapUrl ? `\n🗺️ *লোকেশন ম্যাপ:* ${mapUrl}` : ""}\n\n*অনুষ্ঠানের মূল আকর্ষণ:*\n• *GVLC অ্যাপের* নতুন ফিচার ও আপডেট প্রেজেন্টেশন\n• কোম্পানির *নতুন লঞ্চ হওয়া প্রোডাক্টের* প্রশিক্ষণ ও তথ্য\n• *প্রশ্নোত্তর (Q&A) এবং ফিডব্যাক সেশন*\n• *ডিনার এবং বিশেষ উপহার বিতরণ*\n\nআপনার উপস্থিতি একান্ত কাম্য।\n\nশুভেচ্ছান্তে,\n*Godrej Vishesh Labh Club টিম*`,

    bho: `प्रिय ${cleanName || "GVLC सदस्य"} जी,${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\nरउआ के${ct ? ` *${ct}* में होखे वाला` : ""} हमार खास *Godrej Vishesh Labh Club (GVLC) कारपेंटर आ कॉन्ट्रैक्टर मीट* में सादर निमंत्रण बा!\n\n📅 *तारीख:* ${dt}\n⏰ *समय:* ${tm}\n📍 *स्थान:* ${ven}${mapUrl ? `\n🗺️ *लोकेशन मैप:* ${mapUrl}` : ""}\n\n*मीट के खास बात:*\n• *GVLC ऐप* के नया फीचर आ अपडेट के जानकारी\n• कंपनी के *नया लॉन्च प्रोडक्ट्स* के ट्रेनिंग\n• *सवाल-जवाब (Q&A) आ फीडबैक सेशन*\n• *खाना (डिनर) आ खास गिफ्ट वितरण*\n\nकृपया समय पर जरूर पधारीं।\n\nसादर,\n*Godrej Vishesh Labh Club टीम*`,

    kn: `ಪ್ರಿಯ ${cleanName || "GVLC ಸದಸ್ಯರೇ"},${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\n${ct ? `*${ct}* ನಲ್ಲಿ ನಡೆಯುವ ` : ""}ನಮ್ಮ ವಿಶೇಷ *Godrej Vishesh Labh Club (GVLC) ಕಾರ್ಪೆಂಟರ್ ಮತ್ತು ಕಾಂಟ್ರಾಕ್ಟರ್ ಮೀಟ್*ಗೆ ನಿಮ್ಮನ್ನು ಆದರದಿಂದ ಆಹ್ವಾನಿಸುತ್ತಿದ್ದೇವೆ!\n\n📅 *ದಿನಾಂಕ:* ${dt}\n⏰ *ಸಮಯ:* ${tm}\n📍 *ಸ್ಥಳ:* ${ven}${mapUrl ? `\n🗺️ *ಸ್ಥಳದ ಮ್ಯಾಪ್:* ${mapUrl}` : ""}\n\n*ಕಾರ್ಯಕ್ರಮದ ವಿಶೇಷತೆಗಳು:*\n• *GVLC ಆ್ಯಪ್* ಹೊಸ ಫೀಚರ್‌ಗಳು ಮತ್ತು ಅಪ್‌ಡೇಟ್ ಪ್ರಸ್ತುತಿ\n• *ಹೊಸದಾಗಿ ಬಿಡುಗಡೆಯಾದ Godrej ಉತ್ಪನ್ನಗಳ* ತರಬೇತಿ ಮತ್ತು ಮಾಹಿತಿ\n• *ಪ್ರಶ್ನೋತ್ತರ (Q&A) ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಸಭೆ*\n• *ಭೋಜನ (Dinner) ಮತ್ತು ವಿಶೇಷ ಉಡುಗೊರೆ ವಿತರಣೆ*\n\nದಯವಿಟ್ಟು ತಪ್ಪದೇ ಭಾಗವಹಿಸಿ.\n\nವಂದನೆಗಳೊಂದಿಗೆ,\n*Godrej Vishesh Labh Club ತಂಡ*`,

    ta: `அன்புள்ள ${cleanName || "GVLC உறுப்பினர்"},${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\n${ct ? `*${ct}* நகரில் நடைபெறும் ` : ""}எங்கள் சிறப்பு *Godrej Vishesh Labh Club (GVLC) தச்சர் & ஒப்பந்ததாரர் சந்திப்பிற்கு* உங்களை அன்புடன் அழைக்கிறோம்!\n\n📅 *தேதி:* ${dt}\n⏰ *நேரம்:* ${tm}\n📍 *இடம்:* ${ven}${mapUrl ? `\n🗺️ *இருப்பிட வரைபடம்:* ${mapUrl}` : ""}\n\n*நிகழ்வின் சிறப்பம்சங்கள்:*\n• *GVLC செயலியின்* புதிய வசதிகள் மற்றும் புதுப்பிப்புகள் குறித்த விளக்கம்\n• *புதிய Godrej தயாரிப்புகள்* குறித்த பயிற்சி மற்றும் தகவல்\n• *கேள்வி-பதில் (Q&A) மற்றும் கருத்துப் பரிமாற்றம்*\n• *இரவு உணவு (Dinner) மற்றும் சிறப்பு பரிசுகள் வழங்கல்*\n\nதவறாமல் கலந்துகொள்ளுமாறு கேட்டுக்கொள்கிறோம்.\n\nஅன்புடன்,\n*Godrej Vishesh Labh Club குழு*`,

    te: `ప్రియమైన ${cleanName || "GVLC సభ్యులారా"},${gvlcId ? `\nGVLC ID: ${gvlcId}` : ""}\n\n${ct ? `*${ct}* లో నిర్వహించే ` : ""}మా ప్రత్యేక *Godrej Vishesh Labh Club (GVLC) కార్పెంటర్ & కాంట్రాక్టర్ మీట్* కు మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము!\n\n📅 *తేదీ:* ${dt}\n⏰ *సమయం:* ${tm}\n📍 *వేదిక:* ${ven}${mapUrl ? `\n🗺️ *లొకేషన్ మ్యాప్:* ${mapUrl}` : ""}\n\n*కార్యక్రమ విశేషాలు:*\n• *GVLC యాప్* కొత్త ఫీచర్లు & అప్‌డేట్లపై ప్రజెంటేషన్\n• *కొత్తగా విడుదలైన Godrej ఉత్పత్తులపై* శిక్షణ & వివరాలు\n• *ప్రశ్నోత్తరాలు (Q&A) మరియు ఫీడ్‌బ్యాక్ సెషన్*\n• *డిన్నర్ మరియు ప్రత్యేక బహుమతుల పంపిణీ*\n\nమీ రాక కోసం ఎదురుచూస్తున్నాము.\n\nనమస్కారాలతో,\n*Godrej Vishesh Labh Club టీమ్*`
  };

  return templates[lang] || templates.en;
}


// ==========================================
// V6.0: 7-LANGUAGE RAPID-ENROLL WELCOME MESSAGE & NPI LAUNCH TEMPLATES
// ==========================================
function buildRapidEnrollWelcomeMessage({ lang = "hi", name = "" }) {
  const cleanName = name ? toTitleCase(name) : "";
  const templates = {
    en: `Dear ${cleanName || "Carpenter / Contractor"},\n\nWelcome to the *Godrej Vishesh Labh Club (GVLC)*! 🎉\n\nYour new GVLC account has been successfully registered. You can now download/open the *GVLC App*, log in using your registered mobile number, complete your e-KYC, and start scanning Godrej product QR codes to earn exciting loyalty points and rewards.\n\nIf you need any assistance, please reply on this WhatsApp number.\n\nThank you.\nRegards,\n*Godrej Vishesh Labh Club Team*`,

    hi: `प्रिय ${cleanName || "कारपेंटर / कॉन्ट्रैक्टर"} जी,\n\n*Godrej Vishesh Labh Club (GVLC)* में आपका हार्दिक स्वागत है! 🎉\n\nआपका नया GVLC अकाउंट सफलतापूर्वक रजिस्टर हो गया है। अब आप *GVLC ऐप* में अपने रजिस्टर्ड मोबाइल नंबर से लॉगिन करें, अपना e-KYC पूरा करें और Godrej प्रोडक्ट्स के QR कोड स्कैन करके आकर्षक पॉइंट्स और लाभ पाएं।\n\nकिसी भी सहायता के लिए कृपया इसी WhatsApp नंबर पर मैसेज करें।\n\nधन्यवाद।\nसादर,\n*Godrej Vishesh Labh Club टीम*`,

    bn: `প্রিয় ${cleanName || "কার্পেন্টার / কন্ট্রাক্টর"},\n\n*Godrej Vishesh Labh Club (GVLC)*-এ আপনাকে স্বাগতম! 🎉\n\nআপনার নতুন GVLC অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে। এখন *GVLC অ্যাপে* আপনার রেজিস্টার্ড মোবাইল নম্বর দিয়ে লগইন করুন, e-KYC সম্পূর্ণ করুন এবং Godrej প্রোডাক্টের QR কোড স্ক্যান করে আকর্ষণীয় পয়েন্ট অর্জন করুন।\n\nযেকোনো সহায়তার জন্য এই WhatsApp নম্বরে মেসেজ করুন।\n\nধন্যবাদ।\nশুভেচ্ছান্তে,\n*Godrej Vishesh Labh Club টিম*`,

    bho: `प्रिय ${cleanName || "कारपेंटर / कॉन्ट्रैक्टर"} जी,\n\n*Godrej Vishesh Labh Club (GVLC)* में रउआ के स्वागत बा! 🎉\n\nरउआ के नया GVLC अकाउंट बन गइल बा। अब *GVLC ऐप* में आपन मोबाइल नंबर से लॉगिन करीं, e-KYC पूरा करीं आ Godrej प्रोडक्ट के QR कोड स्कैन करके बढ़िया पॉइंट्स कमाईं।\n\nकवनो मदद खातिर एही WhatsApp नंबर पर मैसेज करीं।\n\nधन्यवाद।\nसादर,\n*Godrej Vishesh Labh Club टीम*`,

    kn: `ಪ್ರಿಯ ${cleanName || "ಕಾರ್ಪೆಂಟರ್ / ಕಾಂಟ್ರಾಕ್ಟರ್"},\n\n*Godrej Vishesh Labh Club (GVLC)* ಗೆ ನಿಮಗೆ ಆತ್ಮೀಯ ಸ್ವಾಗತ! 🎉\n\nನಿಮ್ಮ ಹೊಸ GVLC ಖಾತೆ ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಣಿಯಾಗಿದೆ. ಈಗ *GVLC ಆ್ಯಪ್* ನಲ್ಲಿ ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಲಾಗಿನ್ ಆಗಿ, e-KYC ಪೂರ್ಣಗೊಳಿಸಿ ಮತ್ತು Godrej ಉತ್ಪನ್ನಗಳ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಆಕರ್ಷಕ ಪಾಯಿಂಟ್ಸ್ ಗಳಿಸಿ.\n\nಯಾವುದೇ ಸಹಾಯಕ್ಕಾಗಿ ಈ WhatsApp ಸಂಖ್ಯೆಗೆ ಮೆಸೇಜ್ ಮಾಡಿ.\n\nಧನ್ಯವಾದಗಳು.\nವಂದನೆಗಳೊಂದಿಗೆ,\n*Godrej Vishesh Labh Club ತಂಡ*`,

    ta: `அன்புள்ள ${cleanName || "தச்சர் / ஒப்பந்ததாரர்"},\n\n*Godrej Vishesh Labh Club (GVLC)* குடும்பத்திற்கு அன்புடன் வரவேற்கிறோம்! 🎉\n\nஉங்கள் புதிய GVLC கணக்கு வெற்றிகரமாக பதிவு செய்யப்பட்டுள்ளது. இப்போது *GVLC செயலியில்* உங்கள் மொபைல் எண்ணுடன் உள்நுழைந்து, e-KYC முடித்து, Godrej தயாரிப்புகளின் QR குறியீடுகளை ஸ்கேன் செய்து அசத்தலான புள்ளிகளைப் பெறுங்கள்.\n\nஎந்த உதவிக்கும் இந்த WhatsApp எண்ணில் செய்தி அனுப்பவும்.\n\nநன்றி.\nஅன்புடன்,\n*Godrej Vishesh Labh Club குழு*`,

    te: `ప్రియమైన ${cleanName || "కార్పెంటర్ / కాంట్రాక్టర్"},\n\n*Godrej Vishesh Labh Club (GVLC)* కు మీకు హృదయపూర్వక స్వాగతం! 🎉\n\nమీ కొత్త GVLC ఖాతా విజయవంతంగా నమోదు చేయబడింది. ఇప్పుడు *GVLC యాప్* లో మీ మొబైల్ నంబర్‌తో లాగిన్ అయి, e-KYC పూర్తి చేసి, Godrej ఉత్పత్తుల QR కోడ్‌లను స్కాన్ చేసి అద్భుతమైన పాయింట్లు పొందండి.\n\nఏదైనా సహాయం కోసం ఈ WhatsApp నంబర్‌కు మెసేజ్ చేయండి.\n\nధన్యవాదాలు.\nనమస్కారాలతో,\n*Godrej Vishesh Labh Club టీమ్*`
  };
  return templates[lang] || templates.en;
}

const DEFAULT_NPI_CAMPAIGNS = [
  {
    id: "npi_default_1",
    productName: "New Godrej Kitchen & Furniture Fitting Launch",
    segment: "Kitchen Fittings",
    body: "प्रिय {name} जी,\n\n*Godrej Vishesh Labh Club (GVLC)* की ओर से बड़ी खुशखबरी! 🚀\n\nहमने नया *{product}* लॉन्च किया है — बेहतर क्वालिटी, आसान फिटिंग और शानदार GVLC पॉइंट्स के साथ!\n\nअधिक जानकारी के लिए साथ में दी गई प्रोडक्ट फोटो / ब्रोशर (PDF) ज़रूर देखें और अपने नज़दीकी Godrej डीलर से संपर्क करें।\n\nधन्यवाद।\nसादर,\n*Godrej Vishesh Labh Club टीम*"
  },
  {
    id: "npi_default_2",
    productName: "New Godrej Smart Locks Launch (English)",
    segment: "Locks",
    body: "Dear {name},\n\nExciting New Product Launch from *Godrej*! 🚀\n\nIntroducing *{product}* — engineered for smooth installation, premium durability, and rewarding GVLC scan points for {city} professionals.\n\nPlease check the attached product brochure/flyer for full specifications and contact your nearest Godrej dealer.\n\nThank you.\nRegards,\n*Godrej Vishesh Labh Club Team*"
  }
];

function fillPromoNpiPlaceholders(template, { name, gvlcId, memberType, city, segment, productName, mobile } = {}) {
  let out = String(template || "");
  const cleanName = name && String(name).trim() ? toTitleCase(name) : "Carpenter / Contractor";
  const cleanId = gvlcId && String(gvlcId).trim() ? String(gvlcId).trim() : "";
  const cleanType = memberType && String(memberType).trim() ? String(memberType).trim() : "GVLC Member";
  const cleanCity = city && String(city).trim() ? String(city).trim() : "your city";
  const cleanSeg = segment && String(segment).trim() ? String(segment).trim() : "Godrej Products";
  const cleanProd = productName && String(productName).trim() ? String(productName).trim() : "New Godrej Product";

  if (!cleanId) {
    out = out.replace(/^.*\{gvlc_id\}.*\n?/gim, "");
  }
  return out
    .replace(/\{name\}/gi, cleanName)
    .replace(/\{gvlc_id\}/gi, cleanId)
    .replace(/\{type\}/gi, cleanType)
    .replace(/\{tier\}/gi, cleanType)
    .replace(/\{city\}/gi, cleanCity)
    .replace(/\{segment\}/gi, cleanSeg)
    .replace(/\{product\}/gi, cleanProd)
    .replace(/\{mobile\}/gi, String(mobile || "").trim())
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
