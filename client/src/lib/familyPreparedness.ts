import type { Language } from "@/contexts/LanguageContext";

export type LocalizedPrepText = Record<Language, string>;

export type PreparednessModuleId =
  | "go-bag"
  | "documents"
  | "family-plan"
  | "special-care";

export type GoBagGroupId =
  | "water-food"
  | "first-aid-medicines"
  | "lighting-comms"
  | "clothing-hygiene"
  | "documents-cash"
  | "special-child-care";

export type SpecialCareCategoryId =
  | "infants-children"
  | "elderly"
  | "mobility-disabilities"
  | "regular-medicines"
  | "medical-devices";

export interface ChecklistItemDefinition {
  id: string;
  title: LocalizedPrepText;
  description: LocalizedPrepText;
  quantityHint?: LocalizedPrepText;
}

export interface GoBagItemDefinition extends ChecklistItemDefinition {
  groupId: GoBagGroupId;
}

export interface SpecialCareItemDefinition extends ChecklistItemDefinition {
  categoryId: SpecialCareCategoryId;
}

export interface FamilyEmergencyPlan {
  primaryContact: string;
  secondaryContact: string;
  outOfAreaContact: string;
  primaryMeetingPoint: string;
  alternativeMeetingPoint: string;
  communicationNotes: string;
}

export interface FamilyPreparednessState {
  version: number;
  updatedAt: string | null;
  goBagCheckedIds: string[];
  goBagNotes: Record<string, string>;
  documentsCheckedIds: string[];
  familyPlan: FamilyEmergencyPlan;
  specialCareCategories: SpecialCareCategoryId[];
  specialCareCheckedIds: string[];
}

export interface ModuleProgressSummary {
  moduleId: PreparednessModuleId;
  completed: number;
  total: number;
  percent: number;
  isOptionalAndEmpty?: boolean;
  isSaved?: boolean;
}

export interface OverallPreparednessProgress {
  overallPercent: number;
  totalCompletedUnits: number;
  totalUnits: number;
  modules: Record<PreparednessModuleId, ModuleProgressSummary>;
  nextRecommendation: LocalizedPrepText;
}

export const FAMILY_PREPAREDNESS_STORAGE_KEY = "resq:family_preparedness:v1";
export const FAMILY_PREPAREDNESS_SCHEMA_VERSION = 1;
const MAX_PLAN_FIELD_LEN = 180;
const MAX_NOTE_LEN = 80;

export function resolvePrepText(
  text: LocalizedPrepText | null | undefined,
  language: Language
): string {
  if (!text) return "";
  const selected = text[language] ?? text.en;
  return selected?.trim() || text.en?.trim() || "";
}

export const GO_BAG_GROUPS: ReadonlyArray<{
  id: GoBagGroupId;
  title: LocalizedPrepText;
}> = [
  {
    id: "water-food",
    title: {
      en: "Water and food",
      hi: "पानी और भोजन",
      te: "త్రాగునీరు మరియు ఆహారం",
    },
  },
  {
    id: "first-aid-medicines",
    title: {
      en: "First aid and essential medicines",
      hi: "प्राथमिक उपचार और जरूरी दवाइयाँ",
      te: "ప్రథమ చికిత్స మరియు అవసరమైన మందులు",
    },
  },
  {
    id: "lighting-comms",
    title: {
      en: "Lighting and communication",
      hi: "रोशनी और संचार",
      te: "వెలుతురు మరియు సమాచారం",
    },
  },
  {
    id: "clothing-hygiene",
    title: {
      en: "Clothing and personal hygiene",
      hi: "कपड़े और व्यक्तिगत स्वच्छता",
      te: "దుస్తులు మరియు వ్యక్తిగత శుభ్రత",
    },
  },
  {
    id: "documents-cash",
    title: {
      en: "Important documents and emergency cash",
      hi: "महत्वपूर्ण दस्तावेज़ और आपातकालीन नकदी",
      te: "ముఖ్యమైన పత్రాలు మరియు అత్యవసర నగదు",
    },
  },
  {
    id: "special-child-care",
    title: {
      en: "Special needs and child-care supplies",
      hi: "विशेष देखभाल और शिशु सामग्री",
      te: "ప్రత్యేక అవసరాలు మరియు పిల్లల సామగ్రి",
    },
  },
];

export const GO_BAG_ITEMS: readonly GoBagItemDefinition[] = [
  {
    id: "bag-drinking-water",
    groupId: "water-food",
    title: {
      en: "Safe drinking water & purification tablets",
      hi: "सुरक्षित पीने का पानी व शुद्धिकरण गोलियाँ",
      te: "సురక్షిత త్రాగునీరు & నీటి శుభ్రత మాత్రలు",
    },
    description: {
      en: "Sealed bottles or clean containers plus chlorine tablets or boiling plan in case supply taps fail.",
      hi: "नल बंद होने पर उपयोग के लिए सीलबंद पानी, साफ कंटेनर व क्लोरीन गोलियाँ रखें।",
      te: "కుళాయి నీరు ఆగిపోతే వాడటానికి శుభ్రమైన నీటి సీసాలు లేదా క్లోరిన్ మాత్రలు సిద్ధంగా ఉంచండి.",
    },
    quantityHint: {
      en: "Guidance: ~3L per person/day for 2–3 days if feasible",
      hi: "सुझाव: संभव हो तो 2–3 दिन हेतु ~3 लीटर प्रति व्यक्ति/दिन",
      te: "సూచన: వీలైతే 2–3 రోజులకు మనిషికి రోజుకు ~3 లీటర్లు",
    },
  },
  {
    id: "bag-dry-food-ors",
    groupId: "water-food",
    title: {
      en: "Non-perishable dry food & ORS packets",
      hi: "बिना खराब होने वाला सूखा भोजन और ORS पैकेट",
      te: "పాడవని పొడి ఆహారం మరియు ORS ప్యాకెట్లు",
    },
    description: {
      en: "Ready-to-eat biscuits, roasted gram, puffed rice, dry fruit, and oral rehydration salts requiring no cooking.",
      hi: "बिना पकाए खाने योग्य बिस्कुट, भुना चना, मुरमुरा, सूखे मेवे और ORS घोल के पैकेट।",
      te: "వంట అవసరం లేని బిస్కెట్లు, వేయించిన శనగలు, మరమరాలు, ఎండుద్రాక్ష మరియు ORS ప్యాకెట్లు.",
    },
    quantityHint: {
      en: "Adjust for infants, diabetes, or allergies",
      hi: "शिशु, मधुमेह या एलर्जी के अनुसार समायोजित करें",
      te: "శిశువులు, మధుమేహం లేదా అలర్జీలకు అనుగుణంగా మార్చుకోండి",
    },
  },
  {
    id: "bag-first-aid",
    groupId: "first-aid-medicines",
    title: {
      en: "Basic first-aid kit & antiseptic",
      hi: "प्राथमिक उपचार किट और एंटीसेप्टिक",
      te: "ప్రథమ చికిత్స కిట్ మరియు యాంటీసెప్టిక్",
    },
    description: {
      en: "Sterile bandages, cotton gauze, medical tape, antiseptic lotion, ORS, and fever/pain tablets per family doctor advice.",
      hi: "पट्टी, रूई, मेडिकल टेप, एंटीसेप्टिक घोल, ORS तथा डॉक्टर की सलाह से सामान्य बुखार/दर्द की गोलियाँ।",
      te: "బ్యాండేజీలు, దూది, టేప్, యాంటీసెప్టిక్ ద్రావణం, ORS మరియు డాక్టర్ సూచించిన సాధారణ మందులు.",
    },
  },
  {
    id: "bag-regular-meds",
    groupId: "first-aid-medicines",
    title: {
      en: "Extra regular prescription medicines",
      hi: "नियमित चल रही दवाइयों का अतिरिक्त स्टॉक",
      te: "రోజువారీ వాడే మందుల అదనపు నిల్వ",
    },
    description: {
      en: "Buffer supply of daily blood-pressure, heart, asthma inhaler, thyroid, or diabetes tablets kept sealed dry.",
      hi: "बीपी, हृदय, अस्थमा इनहेलर, थायरॉइड या मधुमेह की दवाइयों का सूखे पैक में अतिरिक्त बैकअप।",
      te: "బిపి, గుండె, ఆస్తమా ఇన్‌హేలర్, థైరాయిడ్ లేదా షుగర్ మందులను తడవకుండా అదనంగా ఉంచండి.",
    },
    quantityHint: {
      en: "Guidance: 5–7 days where refills are disrupted",
      hi: "सुझाव: दवा दुकानें बंद रहने पर 5–7 दिन का बैकअप",
      te: "సూచన: మందుల దుకాణాలు మూతపడితే 5–7 రోజులకు సరిపడా",
    },
  },
  {
    id: "bag-torch-whistle",
    groupId: "lighting-comms",
    title: {
      en: "Flashlight, extra batteries & emergency whistle",
      hi: "टॉर्च, अतिरिक्त बैटरी और आपातकालीन सीटी",
      te: "టార్చ్, అదనపు బ్యాటరీలు మరియు అత్యవసర విజిల్",
    },
    description: {
      en: "Water-resistant LED torch avoids open-flame fire hazards; a loud whistle helps signal rescuers if signal fails.",
      hi: "पावर कट में सुरक्षित रोशनी के लिए टॉर्च और नेटवर्क न होने पर संकेत देने हेतु सीटी।",
      te: "విద్యుత్ లేనప్పుడు సురక్షితమైన వెలుతురుకు టార్చ్ మరియు సిగ్నల్ లేనప్పుడు సహాయం పిలవడానికి విజిల్.",
    },
  },
  {
    id: "bag-powerbank-radio",
    groupId: "lighting-comms",
    title: {
      en: "Charged power bank, cables & small battery radio",
      hi: "चार्ज पावर बैंक, केबल और छोटा बैटरी रेडियो",
      te: "ఛార్జ్ చేసిన పవర్ బ్యాంక్, కేబుల్స్ & చిన్న రేడియో",
    },
    description: {
      en: "Keep backup power topped up before storms; a small radio receives official broadcasts when internet towers stop.",
      hi: "तूफ़ान से पहले पावर बैंक फुल चार्ज रखें; इंटरनेट बंद होने पर रेडियो सरकारी घोषणाएँ सुनने में मदद करता है।",
      te: "తుఫానులకు ముందే పవర్ బ్యాంక్ ఛార్జ్ చేయండి; ఇంటర్నెట్ ఆగిపోయినప్పుడు రేడియో ద్వారా అధికారిక వార్తలు వినవచ్చు.",
    },
  },
  {
    id: "bag-clothes-rain",
    groupId: "clothing-hygiene",
    title: {
      en: "Dry spare clothes, rain sheet & sturdy shoes",
      hi: "सूखे अतिरिक्त कपड़े, रेनकोट और मजबूत जूते",
      te: "పొడి దుస్తులు, రెయిన్‌కోట్ మరియు గట్టి బూట్లు",
    },
    description: {
      en: "One weather-appropriate clothing change per person, lightweight shawl or blanket, raincoat, and closed footwear.",
      hi: "प्रत्येक सदस्य के लिए सूखे कपड़े, हल्का कंबल/शॉल, रेनकोट और काँच/मलबे से बचाने वाले मजबूत जूते।",
      te: "ప్రతి ఒక్కరికి అదనపు బట్టలు, తేలికపాటి దుప్పటి, రెయిన్‌కోట్ మరియు కాళ్లకు రక్షణనిచ్చే బూట్లు.",
    },
  },
  {
    id: "bag-hygiene-masks",
    groupId: "clothing-hygiene",
    title: {
      en: "Soap, sanitizer, masks & menstrual hygiene items",
      hi: "साबुन, सैनिटाइज़र, मास्क और स्वच्छता सामग्री",
      te: "సబ్బు, శానిటైజర్, మాస్కులు & వ్యక్తిగత శుభ్రత సామగ్రి",
    },
    description: {
      en: "Hand sanitizer, soap bar, dust/clean cloth masks, sanitary pads, wet wipes, and sealed waste bags.",
      hi: "सैनिटाइज़र, साबुन, मास्क, सैनिटरी पैड, वाइप्स और कचरा रखने की थैलियाँ।",
      te: "హ్యాండ్ శానిటైజర్, సబ్బు, మాస్కులు, శానిటరీ ప్యాడ్లు, వైప్స్ మరియు చెత్త సంచులు.",
    },
  },
  {
    id: "bag-docs-cash",
    groupId: "documents-cash",
    title: {
      en: "Waterproof document pouch & small cash notes",
      hi: "वाटरप्रूफ दस्तावेज़ थैली और छोटे नोट नकदी",
      te: "వాటర్‌ప్రూఫ్ పత్రాల కవర్ మరియు చిన్న నోట్ల నగదు",
    },
    description: {
      en: "Keep sealed copies of ID/medical slips and smaller currency denominations in case ATMs and UPI networks fail.",
      hi: "ATM व UPI बंद होने की स्थिति के लिए छोटे नोट नकदी और पहचान/दवा पर्चियों की वाटरप्रूफ प्रतियाँ।",
      te: "ATM మరియు UPI పనిచేయని పరిస్థితుల కోసం చిన్న నోట్లు మరియు పత్రాల నకళ్లను తడవని కవర్లో ఉంచండి.",
    },
  },
  {
    id: "bag-special-supplies",
    groupId: "special-child-care",
    title: {
      en: "Infant, elderly & comfort essentials",
      hi: "शिशु, बुजुर्ग और विशेष देखभाल सामग्री",
      te: "శిశువులు, వృద్ధులు & ప్రత్యేక అవసరాల వస్తువులు",
    },
    description: {
      en: "Diapers, baby food, spare eyeglasses, hearing-aid cells, mobility gloves, or a small comfort item for young children.",
      hi: "डायपर, शिशु आहार, अतिरिक्त चश्मा, श्रवण यंत्र की बैटरी या छोटे बच्चों की जरूरत का सामान।",
      te: "డైపర్లు, శిశు ఆహారం, అదనపు కళ్ళద్దాలు, హియరింగ్ ఎయిడ్ బ్యాటరీలు లేదా పిల్లలకు అవసరమైన వస్తువులు.",
    },
  },
];

export const DOCUMENT_CHECKLIST_ITEMS: readonly ChecklistItemDefinition[] = [
  {
    id: "doc-identity",
    title: {
      en: "Identity document copies sealed waterproof (do not enter numbers here)",
      hi: "पहचान पत्र की प्रतियाँ वाटरप्रूफ पैक में (यहाँ नंबर दर्ज न करें)",
      te: "గుర్తింపు పత్రాల నకళ్లు వాటర్‌ప్రూఫ్ కవర్లో (ఇక్కడ నంబర్లు నమోదు చేయవద్దు)",
    },
    description: {
      en: "Keep physical copies of family identity cards, ration cards, or student IDs safe offline in your household pouch.",
      hi: "परिवार के पहचान पत्र, राशन कार्ड या स्कूल आईडी की प्रतियाँ घर के वाटरप्रूफ बैग में रखें।",
      te: "కుటుంబ గుర్తింపు కార్డులు, రేషన్ కార్డు లేదా విద్యార్థి ఐడి నకళ్లను ఇంటి వద్ద వాటర్‌ప్రూఫ్ పౌచ్‌లో భద్రపరచండి.",
    },
  },
  {
    id: "doc-address-property",
    title: {
      en: "Address, home ownership, or tenancy papers",
      hi: "पता, आवास स्वामित्व या किराया अभिलेख",
      te: "చిరునామా, ఇంటి యాజమాన్యం లేదా అద్దె పత్రాలు",
    },
    description: {
      en: "Photocopies of utility bill, rental deed, or house/land record sealed against rain and moisture.",
      hi: "बिजली/पानी बिल, किराया अनुबंध या घर/ज़मीन के कागज़ात की प्रतियाँ नमी से सुरक्षित रखें।",
      te: "కరెంట్/నీటి బిల్లు, అద్దె ఒప్పందం లేదా ఇంటి/భూమి పత్రాల నకళ్లను తడి తగలకుండా ఉంచండి.",
    },
  },
  {
    id: "doc-insurance",
    title: {
      en: "Insurance policy summary & claim helpline",
      hi: "बीमा पॉलिसी सारांश और सहायता नंबर",
      te: "బీమా పాలసీ వివరాలు మరియు సహాయ నంబర్",
    },
    description: {
      en: "Health, crop, home, or vehicle insurance summary sheets with toll-free helpline printed on paper.",
      hi: "स्वास्थ्य, फसल, मकान या वाहन बीमा की मुख्य प्रति व टोल-फ्री हेल्पलाइन नंबर लिखकर रखें।",
      te: "ఆరోగ్య, పంట, ఇంటి లేదా వాహన బీమా ముఖ్య కాగితాలు మరియు టోల్-ఫ్రీ నంబర్ రాసి పెట్టుకోండి.",
    },
  },
  {
    id: "doc-prescriptions",
    title: {
      en: "Paper prescription list, allergies & blood groups",
      hi: "दवाइयों का पर्चा, एलर्जी और ब्लड ग्रुप सूची",
      te: "మందుల చీటీ, అలర్జీలు మరియు బ్లడ్ గ్రూప్ జాబితా",
    },
    description: {
      en: "Keep a clear handwritten or printed dosage sheet and known allergy alerts in your bag without uploading scans.",
      hi: "बिना स्कैन अपलोड किए नियमित दवा की मात्रा और एलर्जी की जानकारी कागज़ पर लिखकर बैग में रखें।",
      te: "ఎక్కడా అప్‌లోడ్ చేయకుండానే మందుల మోతాదు మరియు అలర్జీ వివరాలను కాగితంపై రాసి బ్యాగ్‌లో ఉంచండి.",
    },
  },
  {
    id: "doc-contacts-sheet",
    title: {
      en: "Printed emergency phone & doctor contacts sheet",
      hi: "आपातकालीन फ़ोन व डॉक्टर के नंबरों की लिखित सूची",
      te: "అత్యవసర ఫోన్లు & డాక్టర్ నంబర్ల కాగితపు జాబితా",
    },
    description: {
      en: "Keep phone numbers on waterproofed paper in case mobile phones lose battery during power outages.",
      hi: "बिजली कटने से फ़ोन बंद होने पर काम आने के लिए जरूरी नंबर कागज़ पर लिखकर रखें।",
      te: "ఫోన్ బ్యాటరీ అయిపోయినప్పుడు ఉపయోగపడేలా ముఖ్యమైన నంబర్లను కాగితంపై రాసి ఉంచండి.",
    },
  },
  {
    id: "doc-accessible-storage",
    title: {
      en: "Safe accessible copy stored near exit",
      hi: "बाहर निकलने के पास सुरक्षित व सुलभ प्रति",
      te: "బయటకు వెళ్లే దారిలో సులభంగా అందుబాటులో నకలు",
    },
    description: {
      en: "Confirm every adult or elder sibling knows which shelf or waterproof zip pouch holds the emergency folder.",
      hi: "सुनिश्चित करें कि घर के सभी बड़े सदस्य जानते हों कि दस्तावेज़ों का वाटरप्रूफ पैक कहाँ रखा है।",
      te: "అత్యవసర పత్రాల కవర్ ఇంట్లో ఎక్కడ ఉందో కుటుంబ సభ్యులందరికీ తెలిసి ఉండేలా చూసుకోండి.",
    },
  },
];

export const SPECIAL_CARE_CATEGORIES: ReadonlyArray<{
  id: SpecialCareCategoryId;
  title: LocalizedPrepText;
  shortDesc: LocalizedPrepText;
}> = [
  {
    id: "infants-children",
    title: {
      en: "Infants and children",
      hi: "शिशु और बच्चे",
      te: "శిశువులు మరియు పిల్లలు",
    },
    shortDesc: {
      en: "Extra water, feeds, warm wrap, and pocket family-contact card.",
      hi: "साफ पानी, शिशु आहार, गर्म कपड़ा और जेब में परिवार संपर्क कार्ड।",
      te: "అదనపు నీరు, ఆహారం, వెచ్చని బట్టలు మరియు జేబులో కుటుంబ ఫోన్ కార్డు.",
    },
  },
  {
    id: "elderly",
    title: {
      en: "Elderly family members",
      hi: "बुजुर्ग परिजन",
      te: "వృద్ధ కుటుంబ సభ్యులు",
    },
    shortDesc: {
      en: "Early movement plan, neighbour check-in, and spare spectacles.",
      hi: "जल्दी निकासी सहायता, पड़ोसी संपर्क व अतिरिक्त चश्मा।",
      te: "ముందస్తు తరలింపు సహాయం, పొరుగువారి మద్దతు & అదనపు కళ్ళద్దాలు.",
    },
  },
  {
    id: "mobility-disabilities",
    title: {
      en: "People with disabilities or mobility limitations",
      hi: "दिव्यांगजन या चलने-फिरने में कठिनाई वाले सदस्य",
      te: "దివ్యాంగులు లేదా కదలడంలో ఇబ్బంది ఉన్నవారు",
    },
    shortDesc: {
      en: "Accessible exit routes, mobility aids ready, and ground-level transport check.",
      hi: "सुगम निकासी मार्ग, व्हीलचेयर/छड़ी तैयारी व वाहन व्यवस्था।",
      te: "సులభమైన బయటి దారి, వీల్‌చెయిర్/వాకర్ సిద్ధత & రవాణా ఏర్పాటు.",
    },
  },
  {
    id: "regular-medicines",
    title: {
      en: "People requiring regular medicines",
      hi: "नियमित दवा लेने वाले सदस्य",
      te: "క్రమం తప్పకుండా మందులు వాడేవారు",
    },
    shortDesc: {
      en: "Uninterrupted 5–7 day medicine buffer kept dry without storing diagnoses.",
      hi: "बिना रोग विवरण सहेजे 5–7 दिन की नियमित दवाओं का सूखा बैकअप।",
      te: "వ్యాధి వివరాలు నమోదు చేయకుండానే 5–7 రోజుల మందుల పొడి నిల్వ.",
    },
  },
  {
    id: "medical-devices",
    title: {
      en: "People relying on medical devices or assistive equipment",
      hi: "चिकित्सा उपकरण या सहायक यंत्र उपयोगकर्ता",
      te: "వైద్య పరికరాలు లేదా సహాయక ఉపకరణాలు వాడేవారు",
    },
    shortDesc: {
      en: "Battery backup plan, manual alternatives, and early relocation before power cuts.",
      hi: "बैटरी बैकअप, मैनुअल विकल्प व बिजली कटने से पहले सुरक्षित स्थानांतरण योजना।",
      te: "బ్యాటరీ బ్యాటప్, మాన్యువల్ ప్రత్యామ్నాయం & కరెంట్ పోకముందే సురక్షిత ఏర్పాట్లు.",
    },
  },
];

export const SPECIAL_CARE_ITEMS: readonly SpecialCareItemDefinition[] = [
  {
    id: "sc-child-food",
    categoryId: "infants-children",
    title: {
      en: "Boiled/safe water & age-appropriate infant food",
      hi: "उबला/साफ पानी और शिशु के अनुकूल आहार",
      te: "మరిగించిన/సురక్షిత నీరు & శిశువుకు తగిన ఆహారం",
    },
    description: {
      en: "Keep clean feeding bottles, diapers, ORS, and dry snacks ready separately from adult packs.",
      hi: "साफ फीडिंग बोतल, डायपर, ORS और सूखा नाश्ता अलग थैली में रखें।",
      te: "శుభ్రమైన సీసాలు, డైపర్లు, ORS మరియు తేలికపాటి ఆహారం విడిగా సిద్ధంగా ఉంచండి.",
    },
  },
  {
    id: "sc-child-id",
    categoryId: "infants-children",
    title: {
      en: "Caregiver phone slip inside child's pocket or bag",
      hi: "बच्चे की जेब या बैग में अभिभावक का संपर्क नंबर कार्ड",
      te: "పిల్లల జేబు లేదా బ్యాగ్‌లో తల్లిదండ్రుల ఫోన్ నంబర్ కార్డు",
    },
    description: {
      en: "Teach children their parents' names and safe meeting spot in case crowds separate in a shelter.",
      hi: "भीड़ में बिछड़ने पर मदद के लिए बच्चे को माता-पिता का नाम व सुरक्षित मिलने की जगह सिखाएँ।",
      te: "రద్దీలో విడిపోతే సహాయపడేలా తల్లిదండ్రుల పేర్లు మరియు కలిసే చోటు గురించి పిల్లలకు చెప్పండి.",
    },
  },
  {
    id: "sc-elder-escort",
    categoryId: "elderly",
    title: {
      en: "Assigned family escort or trusted neighbour check-in",
      hi: "परिवार या भरोसेमंद पड़ोसी द्वारा सहायता की जिम्मेदारी तय करें",
      te: "సహాయం చేసే కుటుంబ సభ్యుడు లేదా నమ్మకమైన పొరుగువారిని నిర్ణయించండి",
    },
    description: {
      en: "Decide in advance who assists elderly parents early during heavy rain, cyclone warnings, or stairs exit.",
      hi: "भारी बारिश या चेतावनी में बुजुर्ग माता-पिता की पहले मदद कौन करेगा, यह पहले से तय करें।",
      te: "భారీ వర్షాలు లేదా హెచ్చరికల్లో వృద్ధులను ముందుగా ఎవరు సురక్షితంగా తీసుకెళ్తారో నిర్ణయించండి.",
    },
  },
  {
    id: "sc-elder-comfort",
    categoryId: "elderly",
    title: {
      en: "Spare eyeglasses, walking cane & warm shawl packed",
      hi: "अतिरिक्त चश्मा, छड़ी और गर्म शॉल तैयार रखें",
      te: "అదనపు కళ్ళద్దాలు, వాకింగ్ స్టిక్ & వెచ్చని శాలువా ఉంచండి",
    },
    description: {
      en: "Keep non-slip footwear, hearing-aid cells, and warm blanket near the exit for older members.",
      hi: "फिसलन-रोधी जूते, श्रवण बैटरी और हल्का कंबल दरवाज़े के पास रखें।",
      te: "జారకుండా ఉండే చెప్పులు, హియరింగ్ ఎయిడ్ బ్యాటరీలు మరియు దుప్పటిని దగ్గర ఉంచండి.",
    },
  },
  {
    id: "sc-mob-route",
    categoryId: "mobility-disabilities",
    title: {
      en: "Clear step-free exit & accessible shelter check via 1077",
      hi: "बाधा-रहित निकासी रास्ता व 1077 से सुगम आश्रय की पुष्टि",
      te: "అడ్డంకులు లేని బయటి దారి & 1077 ద్వారా అనుకూల ఆశ్రయ తనిఖీ",
    },
    description: {
      en: "Ensure corridors remain unobstructed and ask District Control Room (1077) which shelter offers ground-floor/ramp access.",
      hi: "गलियारा साफ रखें और ज़िला नियंत्रण कक्ष (1077) से रैंप/भूतल सुविधा वाले आश्रय की जानकारी लें।",
      te: "ఇంట్లోని దారి ఖాళీగా ఉంచి, 1077 ద్వారా ఏ ఆశ్రయంలో ర్యాంప్/గ్రౌండ్ ఫ్లోర్ వసతి ఉందో తెలుసుకోండి.",
    },
  },
  {
    id: "sc-mob-aids",
    categoryId: "mobility-disabilities",
    title: {
      en: "Mobility aid, gloves & early transport plan",
      hi: "व्हीलचेयर/सहायक उपकरण, दस्ताने व अग्रिम वाहन योजना",
      te: "వీల్‌చెయిర్/సహాయక పరికరం, గ్లోవ్స్ & ముందస్తు రవాణా ప్రణాళిక",
    },
    description: {
      en: "Keep manual wheelchair tires pumped, walker tips tight, and two trusted helpers identified for safe lifting.",
      hi: "मैनुअल व्हीलचेयर व वॉकर की स्थिति जाँचें और जरूरत पर सुरक्षित उठाने हेतु दो सहायकों का नाम तय रखें।",
      te: "వీల్‌చెయిర్ టైర్లు, వాకర్ గ్రిప్ సరిగ్గా చూసుకొని అవసరమైనప్పుడు సహాయం చేసే ఇద్దరిని గుర్తించండి.",
    },
  },
  {
    id: "sc-med-buffer",
    categoryId: "regular-medicines",
    title: {
      en: "Uninterrupted regular doses sealed in dry pouch",
      hi: "नियमित दवाइयों की खुराक सूखे पैक में सुरक्षित",
      te: "రోజువారీ మందుల మోతాదు తడవని పౌచ్‌లో భద్రం",
    },
    description: {
      en: "Rotate spares before expiry; carry dosing time card without recording private diagnoses in apps.",
      hi: "दवाइयों की एक्सपायरी समय-समय पर जाँचें; ऐप में बीमारी लिखे बिना केवल खुराक समय पर्ची साथ रखें।",
      te: "గడువు తేదీలను గమనిస్తూ, యాప్‌లో వ్యాధి వివరాలు రాయకుండానే కేవలం మందుల సమయ పట్టికను దగ్గర ఉంచండి.",
    },
  },
  {
    id: "sc-med-pharmacy",
    categoryId: "regular-medicines",
    title: {
      en: "Backup doctor & local pharmacy phone note",
      hi: "डॉक्टर और नजदीकी मेडिकल स्टोर का फ़ोन नंबर नोट",
      te: "డాక్టర్ మరియు సమీప మందుల దుకాణం ఫోన్ నంబర్ నోట్",
    },
    description: {
      en: "Write the nearest primary health centre and trusted pharmacy number on paper inside the go-bag.",
      hi: "प्रमुख स्वास्थ्य केंद्र और मेडिकल स्टोर का नंबर कागज़ पर लिखकर बैग में रखें।",
      te: "సమీప ఆరోగ్య కేంద్రం మరియు మెడికల్ షాప్ ఫోన్ నంబర్లను కాగితంపై రాసి బ్యాగ్‌లో ఉంచండి.",
    },
  },
  {
    id: "sc-dev-power",
    categoryId: "medical-devices",
    title: {
      en: "Device backup battery & manual alternative checked",
      hi: "उपकरण की बैकअप बैटरी और मैनुअल विकल्प जाँचा गया",
      te: "పరికరం బ్యాకప్ బ్యాటరీ మరియు మాన్యువల్ ప్రత్యామ్నాయం తనిఖీ",
    },
    description: {
      en: "Check spare batteries for hearing/oxygen/nebulizer gear and keep spacer inhalers or non-electric options ready.",
      hi: "ऑक्सीजन/नेबुलाइज़र/श्रवण यंत्र की अतिरिक्त बैटरी और बिना बिजली वाले विकल्प तैयार रखें।",
      te: "ఆక్సిజన్/నెబ్యులైజర్/హియరింగ్ పరికరాల బ్యాటరీలు మరియు కరెంట్ లేకుండా పనిచేసే ప్రత్యామ్నాయాలను సిద్ధం చేయండి.",
    },
  },
  {
    id: "sc-dev-early-move",
    categoryId: "medical-devices",
    title: {
      en: "Early hospital/clinic backup plan before power outage",
      hi: "बिजली कटने से पहले अस्पताल या सुरक्षित बिजली स्थान की योजना",
      te: "కరెంట్ పోకముందే ఆసుపత్రి లేదా విద్యుత్ ఉన్న సురక్షిత చోటుకు ప్రణాళిక",
    },
    description: {
      en: "For powered medical support, register early with local health workers or move ahead of storm outages.",
      hi: "बिजली आधारित उपकरणों पर निर्भर सदस्यों को तूफ़ान/कटौती से पहले स्वास्थ्य केंद्र या सुरक्षित जगह ले जाएँ।",
      te: "కరెంట్ ఆధారిత వైద్య పరికరాలపై ఆధారపడే వారిని తుఫాను/విద్యుత్ కోతకు ముందే ఆసుపత్రి లేదా సురక్షిత కేంద్రానికి చేర్చండి.",
    },
  },
];

const VALID_GO_BAG_IDS = new Set(GO_BAG_ITEMS.map((item) => item.id));
const VALID_DOC_IDS = new Set(DOCUMENT_CHECKLIST_ITEMS.map((item) => item.id));
const VALID_SPECIAL_CAT_IDS = new Set<SpecialCareCategoryId>(
  SPECIAL_CARE_CATEGORIES.map((c) => c.id)
);
const VALID_SPECIAL_ITEM_IDS = new Set(SPECIAL_CARE_ITEMS.map((item) => item.id));

export function createEmptyFamilyPlan(): FamilyEmergencyPlan {
  return {
    primaryContact: "",
    secondaryContact: "",
    outOfAreaContact: "",
    primaryMeetingPoint: "",
    alternativeMeetingPoint: "",
    communicationNotes: "",
  };
}

export function createDefaultFamilyPreparednessState(): FamilyPreparednessState {
  return {
    version: FAMILY_PREPAREDNESS_SCHEMA_VERSION,
    updatedAt: null,
    goBagCheckedIds: [],
    goBagNotes: {},
    documentsCheckedIds: [],
    familyPlan: createEmptyFamilyPlan(),
    specialCareCategories: [],
    specialCareCheckedIds: [],
  };
}

function sanitizeShortText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, maxLen);
}

function sanitizeIdList(raw: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === "string" && allowed.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function sanitizeFamilyPreparednessState(raw: unknown): FamilyPreparednessState {
  if (!raw || typeof raw !== "object") {
    return createDefaultFamilyPreparednessState();
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.version === "number" && obj.version > FAMILY_PREPAREDNESS_SCHEMA_VERSION) {
    return createDefaultFamilyPreparednessState();
  }

  const rawPlan =
    obj.familyPlan && typeof obj.familyPlan === "object"
      ? (obj.familyPlan as Record<string, unknown>)
      : {};

  const rawNotes =
    obj.goBagNotes && typeof obj.goBagNotes === "object"
      ? (obj.goBagNotes as Record<string, unknown>)
      : {};

  const goBagNotes: Record<string, string> = {};
  for (const [key, val] of Object.entries(rawNotes)) {
    if (VALID_GO_BAG_IDS.has(key) && typeof val === "string") {
      const cleaned = sanitizeShortText(val, MAX_NOTE_LEN).trim();
      if (cleaned.length > 0) goBagNotes[key] = cleaned;
    }
  }

  const selectedCategories = sanitizeIdList(
    obj.specialCareCategories,
    VALID_SPECIAL_CAT_IDS as Set<string>
  ) as SpecialCareCategoryId[];

  return {
    version: FAMILY_PREPAREDNESS_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === "string" && obj.updatedAt.trim().length > 0 ? obj.updatedAt : null,
    goBagCheckedIds: sanitizeIdList(obj.goBagCheckedIds, VALID_GO_BAG_IDS),
    goBagNotes,
    documentsCheckedIds: sanitizeIdList(obj.documentsCheckedIds, VALID_DOC_IDS),
    familyPlan: {
      primaryContact: sanitizeShortText(rawPlan.primaryContact, MAX_PLAN_FIELD_LEN),
      secondaryContact: sanitizeShortText(rawPlan.secondaryContact, MAX_PLAN_FIELD_LEN),
      outOfAreaContact: sanitizeShortText(rawPlan.outOfAreaContact, MAX_PLAN_FIELD_LEN),
      primaryMeetingPoint: sanitizeShortText(rawPlan.primaryMeetingPoint, MAX_PLAN_FIELD_LEN),
      alternativeMeetingPoint: sanitizeShortText(rawPlan.alternativeMeetingPoint, MAX_PLAN_FIELD_LEN),
      communicationNotes: sanitizeShortText(rawPlan.communicationNotes, MAX_PLAN_FIELD_LEN * 2),
    },
    specialCareCategories: selectedCategories,
    specialCareCheckedIds: sanitizeIdList(obj.specialCareCheckedIds, VALID_SPECIAL_ITEM_IDS),
  };
}

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadFamilyPreparednessState(): FamilyPreparednessState {
  if (!canUseLocalStorage()) {
    return createDefaultFamilyPreparednessState();
  }
  try {
    const raw = window.localStorage.getItem(FAMILY_PREPAREDNESS_STORAGE_KEY);
    if (!raw) return createDefaultFamilyPreparednessState();
    const parsed = JSON.parse(raw);
    return sanitizeFamilyPreparednessState(parsed);
  } catch {
    return createDefaultFamilyPreparednessState();
  }
}

export function saveFamilyPreparednessState(
  state: FamilyPreparednessState
): FamilyPreparednessState {
  const sanitized = sanitizeFamilyPreparednessState({
    ...state,
    version: FAMILY_PREPAREDNESS_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  });
  if (canUseLocalStorage()) {
    try {
      window.localStorage.setItem(FAMILY_PREPAREDNESS_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage quota errors safely without crashing UI
    }
  }
  return sanitized;
}

export function resetFamilyPreparednessState(
  scope: "all" | PreparednessModuleId = "all",
  current?: FamilyPreparednessState
): FamilyPreparednessState {
  const base = current ? sanitizeFamilyPreparednessState(current) : loadFamilyPreparednessState();
  let next: FamilyPreparednessState;

  if (scope === "go-bag") {
    next = { ...base, goBagCheckedIds: [], goBagNotes: {} };
  } else if (scope === "documents") {
    next = { ...base, documentsCheckedIds: [] };
  } else if (scope === "family-plan") {
    next = { ...base, familyPlan: createEmptyFamilyPlan() };
  } else if (scope === "special-care") {
    next = { ...base, specialCareCategories: [], specialCareCheckedIds: [] };
  } else {
    next = createDefaultFamilyPreparednessState();
    if (canUseLocalStorage()) {
      try {
        window.localStorage.removeItem(FAMILY_PREPAREDNESS_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    return next;
  }

  return saveFamilyPreparednessState(next);
}

export function getActiveSpecialCareItems(
  categories: readonly SpecialCareCategoryId[]
): SpecialCareItemDefinition[] {
  if (!categories || categories.length === 0) return [];
  const catSet = new Set(categories);
  return SPECIAL_CARE_ITEMS.filter((item) => catSet.has(item.categoryId));
}

export function countFilledFamilyPlanFields(plan: FamilyEmergencyPlan): number {
  const fields = [
    plan.primaryContact,
    plan.secondaryContact,
    plan.outOfAreaContact,
    plan.primaryMeetingPoint,
    plan.alternativeMeetingPoint,
    plan.communicationNotes,
  ];
  return fields.filter((value) => value.trim().length > 0).length;
}

export function computePreparednessProgress(
  state: FamilyPreparednessState
): OverallPreparednessProgress {
  const goBagCompleted = state.goBagCheckedIds.filter((id) => VALID_GO_BAG_IDS.has(id)).length;
  const goBagTotal = GO_BAG_ITEMS.length;
  const goBagPercent = goBagTotal > 0 ? Math.round((goBagCompleted / goBagTotal) * 100) : 0;

  const docCompleted = state.documentsCheckedIds.filter((id) => VALID_DOC_IDS.has(id)).length;
  const docTotal = DOCUMENT_CHECKLIST_ITEMS.length;
  const docPercent = docTotal > 0 ? Math.round((docCompleted / docTotal) * 100) : 0;

  const planCompleted = countFilledFamilyPlanFields(state.familyPlan);
  const planTotal = 6;
  const planPercent = Math.round((planCompleted / planTotal) * 100);

  const activeSpecialItems = getActiveSpecialCareItems(state.specialCareCategories);
  const activeSpecialIds = new Set(activeSpecialItems.map((item) => item.id));
  const specialCompleted = state.specialCareCheckedIds.filter((id) => activeSpecialIds.has(id)).length;
  const specialTotal = activeSpecialItems.length;
  const isSpecialOptionalEmpty = specialTotal === 0;
  const specialPercent = specialTotal > 0 ? Math.round((specialCompleted / specialTotal) * 100) : 0;

  const totalCompletedUnits = goBagCompleted + docCompleted + planCompleted + specialCompleted;
  const totalUnits = goBagTotal + docTotal + planTotal + specialTotal;
  const overallPercent = totalUnits > 0 ? Math.round((totalCompletedUnits / totalUnits) * 100) : 0;

  let nextRecommendation: LocalizedPrepText;
  if (
    state.familyPlan.primaryContact.trim().length === 0 ||
    state.familyPlan.primaryMeetingPoint.trim().length === 0
  ) {
    nextRecommendation = {
      en: "Set your primary family contact and safe meeting point near home in Family Emergency Plan.",
      hi: "परिवार आपातकालीन योजना में मुख्य संपर्क और घर के पास सुरक्षित मिलने का स्थान दर्ज करें।",
      te: "కుటుంబ అత్యవసర ప్రణాళికలో ప్రధాన ఫోన్ సంప్రదింపు మరియు ఇంటి దగ్గర సురక్షిత కలిసే స్థలాన్ని నమోదు చేయండి.",
    };
  } else if (goBagCompleted < 4) {
    nextRecommendation = {
      en: "Pack drinking water, torch, medicines, and dry food first in Emergency Go-Bag.",
      hi: "आपातकालीन गो-बैग में सबसे पहले पीने का पानी, टॉर्च, दवाइयाँ और सूखा भोजन तैयार करें।",
      te: "అత్యవసర గో-బ్యాగ్‌లో ముందుగా త్రాగునీరు, టార్చ్, మందులు మరియు పొడి ఆహారాన్ని సిద్ధం చేయండి.",
    };
  } else if (docCompleted < docTotal) {
    nextRecommendation = {
      en: "Seal waterproof copies of family IDs, prescriptions, and printed contacts in Important Documents.",
      hi: "महत्वपूर्ण दस्तावेज़ में पहचान पत्र, दवा पर्ची और संपर्क सूची की वाटरप्रूफ प्रतियाँ तैयार करें।",
      te: "ముఖ్యమైన పత్రాలలో గుర్తింపు కాపీలు, మందుల చీటీ మరియు ఫోన్ నంబర్లను వాటర్‌ప్రూఫ్ కవర్లో ఉంచండి.",
    };
  } else if (!isSpecialOptionalEmpty && specialCompleted < specialTotal) {
    nextRecommendation = {
      en: "Complete the remaining items in Children, Elderly and Special Care.",
      hi: "बच्चों, बुजुर्गों और विशेष देखभाल के शेष तैयारी बिंदु पूरे करें।",
      te: "పిల్లలు, వృద్ధులు మరియు ప్రత్యేక సంరక్షణలో మిగిలిన అంశాలను పూర్తి చేయండి.",
    };
  } else if (goBagCompleted < goBagTotal || planCompleted < planTotal) {
    nextRecommendation = {
      en: "Finish remaining go-bag items or add your out-of-area backup contact and alternative meeting point.",
      hi: "गो-बैग की शेष वस्तुएँ पूरी करें या क्षेत्र से बाहर का बैकअप संपर्क व वैकल्पिक मिलन स्थान जोड़ें।",
      te: "మిగిలిన గో-బ్యాగ్ వస్తువులను పూర్తి చేయండి లేదా బయటి ప్రాంతపు సంప్రదింపు మరియు ప్రత్యామ్నాయ కలిసే స్థలాన్ని జోడించండి.",
    };
  } else {
    nextRecommendation = {
      en: "Household preparedness items are complete on this device. Review medicines, water, and contacts every 3 months and share the plan with everyone at home.",
      hi: "इस डिवाइस पर परिवार तैयारी सूची पूर्ण है। हर 3 महीने में दवाइयाँ, पानी और संपर्क अपडेट करें तथा योजना सभी से साझा करें।",
      te: "ఈ పరికరంలో కుటుంబ సన్నద్ధత పూర్తి అయింది. ప్రతి 3 నెలలకు మందులు, నీరు మరియు నంబర్లను తనిఖీ చేసి ఇంట్లో అందరితో పంచుకోండి.",
    };
  }

  return {
    overallPercent,
    totalCompletedUnits,
    totalUnits,
    modules: {
      "go-bag": {
        moduleId: "go-bag",
        completed: goBagCompleted,
        total: goBagTotal,
        percent: goBagPercent,
      },
      documents: {
        moduleId: "documents",
        completed: docCompleted,
        total: docTotal,
        percent: docPercent,
      },
      "family-plan": {
        moduleId: "family-plan",
        completed: planCompleted,
        total: planTotal,
        percent: planPercent,
        isSaved: Boolean(state.updatedAt),
      },
      "special-care": {
        moduleId: "special-care",
        completed: specialCompleted,
        total: specialTotal,
        percent: specialPercent,
        isOptionalAndEmpty: isSpecialOptionalEmpty,
      },
    },
    nextRecommendation,
  };
}
