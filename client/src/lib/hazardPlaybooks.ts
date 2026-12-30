import type { Language } from "@/contexts/LanguageContext";
import type { CitizenSafetySummary } from "@/lib/citizenSummary";

export type PlaybookHazardId =
  | "floods"
  | "cyclones"
  | "landslides"
  | "earthquakes"
  | "extreme-heat"
  | "lightning";

export type PlaybookStageId = "before" | "during" | "after";

export type PlaybookIconKey =
  | "floods"
  | "cyclones"
  | "landslides"
  | "earthquakes"
  | "extreme-heat"
  | "lightning";

export type LocalizedPlaybookText = Record<Language, string>;

export interface PlaybookActionItem {
  id: string;
  title: LocalizedPlaybookText;
  description: LocalizedPlaybookText;
}

export interface PlaybookStageContent {
  stage: PlaybookStageId;
  summary: LocalizedPlaybookText;
  actions: PlaybookActionItem[];
  avoidWarnings: LocalizedPlaybookText[];
  vulnerableCare: LocalizedPlaybookText;
}

export interface HazardPlaybookDefinition {
  id: PlaybookHazardId;
  icon: PlaybookIconKey;
  title: LocalizedPlaybookText;
  shortSubtitle: LocalizedPlaybookText;
  localContextHint: LocalizedPlaybookText;
  stages: Record<PlaybookStageId, PlaybookStageContent>;
}

export interface ResolvedPlaybookAction {
  id: string;
  title: string;
  description: string;
}

export interface ResolvedPlaybookStage {
  stage: PlaybookStageId;
  summary: string;
  actions: ResolvedPlaybookAction[];
  avoidWarnings: string[];
  vulnerableCare: string;
}

export interface ResolvedHazardPlaybookSummary {
  id: PlaybookHazardId;
  icon: PlaybookIconKey;
  title: string;
  shortSubtitle: string;
  localContextHint: string;
}

export interface ResolvedHazardPlaybook extends ResolvedHazardPlaybookSummary {
  stages: Record<PlaybookStageId, ResolvedPlaybookStage>;
}

export const PLAYBOOK_HAZARD_IDS: readonly PlaybookHazardId[] = [
  "floods",
  "cyclones",
  "landslides",
  "earthquakes",
  "extreme-heat",
  "lightning",
] as const;

export const PLAYBOOK_STAGE_IDS: readonly PlaybookStageId[] = [
  "before",
  "during",
  "after",
] as const;

const FALLBACK_TEXT: LocalizedPlaybookText = {
  en: "Safety guidance is temporarily unavailable for this item.",
  hi: "इस बिंदु के लिए सुरक्षा मार्गदर्शन अस्थायी रूप से अनुपलब्ध है।",
  te: "ఈ అంశానికి భద్రతా సూచనలు తాత్కాలికంగా అందుబాటులో లేవు.",
};

export function resolveLocalizedText(
  text: LocalizedPlaybookText | string | null | undefined,
  language: Language
): string {
  if (!text) return FALLBACK_TEXT[language] ?? FALLBACK_TEXT.en;
  if (typeof text === "string") {
    const trimmed = text.trim();
    return trimmed.length > 0 ? trimmed : FALLBACK_TEXT[language] ?? FALLBACK_TEXT.en;
  }
  const candidate = text[language] ?? text.en;
  return candidate && candidate.trim().length > 0
    ? candidate.trim()
    : FALLBACK_TEXT[language] ?? FALLBACK_TEXT.en;
}

export function isPlaybookHazardId(value: string | null | undefined): value is PlaybookHazardId {
  return Boolean(value && (PLAYBOOK_HAZARD_IDS as readonly string[]).includes(value));
}

export function isPlaybookStageId(value: string | null | undefined): value is PlaybookStageId {
  return Boolean(value && (PLAYBOOK_STAGE_IDS as readonly string[]).includes(value));
}

export const HAZARD_PLAYBOOKS: readonly HazardPlaybookDefinition[] = [
  {
    id: "floods",
    icon: "floods",
    title: {
      en: "Floods",
      hi: "बाढ़",
      te: "వరదలు",
    },
    shortSubtitle: {
      en: "Rising rivers, waterlogged streets, and flash flood safety.",
      hi: "बढ़ता नदी जलस्तर, जलभराव और आकस्मिक बाढ़ से सुरक्षा।",
      te: "నది నీరు పెరగడం, ముంపు మరియు ఆకస్మిక వరదల నుండి భద్రత.",
    },
    localContextHint: {
      en: "Relevant where local records note flood, heavy rain, or river erosion exposure.",
      hi: "यदि आपके क्षेत्र में बाढ़, भारी बारिश या नदी कटाव का उल्लेख हो तो यह विशेष रूप से उपयोगी है।",
      te: "మీ ప్రాంత సమాచారంలో వరద, భారీ వర్షం లేదా నదీ తీర కోత ఉన్నట్లయితే ఇది ముఖ్యమైనది.",
    },
    stages: {
      before: {
        stage: "before",
        summary: {
          en: "Prepare drinking water, waterproof bags, and a higher-ground route before water enters streets.",
          hi: "सड़कों पर पानी भरने से पहले पीने का पानी, वाटरप्रूफ बैग और ऊँचे स्थान का रास्ता तैयार रखें।",
          te: "వీధుల్లోకి నీరు రాకముందే త్రాగునీరు, వాటర్‌ప్రూఫ్ బ్యాగ్ మరియు ఎత్తైన ప్రాంతానికి వెళ్లే దారిని సిద్ధం చేసుకోండి.",
        },
        actions: [
          {
            id: "flood-b1",
            title: {
              en: "Pack a waterproof emergency bag",
              hi: "वाटरप्रूफ आपातकालीन बैग तैयार रखें",
              te: "వాటర్‌ప్రూఫ్ అత్యవసర బ్యాగ్ సిద్ధం చేయండి",
            },
            description: {
              en: "Keep safe drinking water, dry food, a torch, spare batteries, daily medicines, and ID copies sealed inside plastic bags.",
              hi: "साफ पीने का पानी, सूखा भोजन, टॉर्च, अतिरिक्त बैटरी, नियमित दवाइयाँ और पहचान पत्र की प्रतियाँ प्लास्टिक पैक में सुरक्षित रखें।",
              te: "శుభ్రమైన త్రాగునీరు, పొడి ఆహారం, టార్చ్, అదనపు బ్యాటరీలు, రోజువారీ మందులు మరియు గుర్తింపు పత్రాల నకళ్లను ప్లాస్టిక్ కవర్లలో భద్రపరచండి.",
            },
          },
          {
            id: "flood-b2",
            title: {
              en: "Identify higher ground and listen to local updates",
              hi: "ऊँचा सुरक्षित स्थान पहचानें और स्थानीय सूचनाएँ सुनें",
              te: "ఎత్తైన సురక్షిత ప్రాంతాన్ని గుర్తించి స్థానిక సూచనలు వినండి",
            },
            description: {
              en: "Check nearby elevated community halls or school shelters in Find a Safe Place and follow District Control Room (1077) or Panchayat advisories.",
              hi: "‘सुरक्षित स्थान खोजें’ में नजदीकी ऊँचे आश्रय देखें और ज़िला नियंत्रण कक्ष (1077) या पंचायत के निर्देशों का पालन करें।",
              te: "‘సురక్షిత స్థలం కనుగొనండి’లో సమీప ఎత్తైన ఆశ్రయాలను చూసి, జిల్లా కంట్రోల్ రూమ్ (1077) లేదా పంచాయతీ సూచనలను అనుసరించండి.",
            },
          },
          {
            id: "flood-b3",
            title: {
              en: "Protect home utilities and important items",
              hi: "घर की बिजली और जरूरी सामान को सुरक्षित करें",
              te: "ఇంటి విద్యుత్ మరియు ముఖ్యమైన వస్తువులను రక్షించండి",
            },
            description: {
              en: "Raise grains, electrical appliances, and chemical containers above floor level. Turn off main power and gas if water approaches your doorstep.",
              hi: "अनाज, बिजली के उपकरण और रसायन ऊँची जगह पर रखें। पानी घर के करीब आने पर मुख्य बिजली स्विच और गैस वाल्व बंद कर दें।",
              te: "ధాన్యం, విద్యుత్ ఉపకరణాలు మరియు రసాయన డబ్బాలను ఎత్తులో పెట్టండి. నీరు ఇంటి దగ్గరకు వస్తే మెయిన్ పవర్ మరియు గ్యాస్ ఆఫ్ చేయండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not ignore local dam release alerts or wait until roads are waist-deep before moving.",
            hi: "स्थानीय बांध से पानी छोड़े जाने की सूचना को अनदेखा न करें और सड़क डूबने तक प्रतीक्षा न करें।",
            te: "స్థానిక డ్యామ్ నీటి విడుదల హెచ్చరికలను నిర్లక్ష్యం చేయకండి; రోడ్లు పూర్తిగా మునిగే వరకు వేచి ఉండకండి.",
          },
          {
            en: "ResQ provides general guidance only; follow official District Magistrate or DDMA evacuation orders.",
            hi: "ResQ केवल सामान्य मार्गदर्शन देता है; आधिकारिक निकासी के लिए हमेशा ज़िला प्रशासन या DDMA के आदेश मानें।",
            te: "ResQ సాధారణ మార్గదర్శనం మాత్రమే అందిస్తుంది; అధికారిక ఖాళీ ఉత్తర్వుల కోసం ఎల్లప్పుడూ జిల్లా యంత్రాంగం లేదా DDMA ఆదేశాలను పాటించండి.",
          },
        ],
        vulnerableCare: {
          en: "Keep extra prescriptions, infant food, wheelchairs or walking sticks, and eyeglasses inside the waterproof grab bag and plan assisted transport early for elderly or disabled members.",
          hi: "बच्चों, बुजुर्गों और दिव्यांगजनों के लिए अतिरिक्त दवाइयाँ, शिशु आहार, छड़ी/व्हीलचेयर और चश्मा तैयार रखें तथा पहले से सहायता की व्यवस्था करें।",
          te: "పిల్లలు, వృద్ధులు మరియు దివ్యాంగుల కోసం అదనపు మందులు, శిశు ఆహారం, వాకింగ్ స్టిక్స్/వీల్‌చెయిర్ మరియు కళ్ళద్దాలు సిద్ధంగా ఉంచి ముందస్తు సహాయాన్ని ఏర్పాటు చేయండి.",
        },
      },
      during: {
        stage: "during",
        summary: {
          en: "Move to higher ground early if advised and stay strictly out of moving floodwater.",
          hi: "सलाह मिलने पर समय रहते ऊँचे स्थान पर जाएँ और बहते बाढ़ के पानी से पूरी तरह दूर रहें।",
          te: "సూచన వచ్చిన వెంటనే ఎత్తైన ప్రాంతానికి వెళ్లండి మరియు ప్రవహించే వరద నీటిలోకి అస్సలు వెళ్లకండి.",
        },
        actions: [
          {
            id: "flood-d1",
            title: {
              en: "Move to higher ground if authorities advise or water enters",
              hi: "पानी बढ़ने या सलाह मिलने पर ऊँचे स्थान पर जाएँ",
              te: "నీరు పెరుగుతుంటే లేదా అధికారులు సూచిస్తే ఎత్తైన ప్రాంతానికి వెళ్లండి",
            },
            description: {
              en: "Use dry, verified routes to an upper storey or designated public shelter. Lock doors and take your emergency bag if safe to do so.",
              hi: "सुरक्षित ऊँची मंजिल या निर्धारित आश्रय की ओर सूखे मार्ग से जाएँ। सुरक्षित हो तो आपातकालीन बैग साथ लें।",
              te: "సురక్షితమైన పొడి మార్గం ద్వారా పై అంతస్తుకు లేదా నిర్దేశిత ఆశ్రయానికి వెళ్లండి. వీలైతే అత్యవసర బ్యాగ్‌ను వెంట తీసుకెళ్లండి.",
            },
          },
          {
            id: "flood-d2",
            title: {
              en: "Keep away from power poles, drains, and flooded basements",
              hi: "बिजली के खंभों, खुले नालों और डूबे तहखानों से दूर रहें",
              te: "విద్యుత్ స్తంభాలు, కాలువలు మరియు నీరు నిండిన నేలమాళిగల నుండి దూరంగా ఉండండి",
            },
            description: {
              en: "Water carries hidden electric currents and open manholes. Keep everyone away from wet electrical switches or fallen wires.",
              hi: "पानी में करंट और खुले गड्ढे छिपे हो सकते हैं। सभी को गीले स्विच और गिरे हुए तारों से दूर रखें।",
              te: "వరద నీటిలో కరెంట్ ప్రమాదం మరియు తెరిచిన మ్యాన్‌హోల్స్ కనిపించవు. తడి స్విచ్‌లు లేదా పడిన తీగల దగ్గరకు ఎవరినీ వెళ్లనివ్వకండి.",
            },
          },
          {
            id: "flood-d3",
            title: {
              en: "Call 112 or 1077 only if mobile signal is available",
              hi: "मोबाइल नेटवर्क होने पर ही 112 या 1077 पर कॉल करें",
              te: "మొబైల్ సిగ్నల్ అందుబాటులో ఉంటే మాత్రమే 112 లేదా 1077 కు కాల్ చేయండి",
            },
            description: {
              en: "Phone networks often fail during floods. If stranded indoors, move to the highest safe room and signal rescuers using bright cloth, torchlight, or whistle.",
              hi: "बाढ़ में नेटवर्क बंद हो सकता है। घर में फँसने पर सबसे ऊँचे सुरक्षित कमरे में जाएँ और टॉर्च, सीटी या चमकीले कपड़े से संकेत दें।",
              te: "వరదల సమయంలో ఫోన్ నెట్‌వర్క్ పనిచేయకపోవచ్చు. ఇంట్లో చిక్కుకుంటే ఎత్తైన సురక్షిత గదికి వెళ్లి టార్చ్, విజిల్ లేదా రంగు బట్టతో సహాయం కోసం సంకేతం ఇవ్వండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never walk, wade, swim, or drive through moving floodwater or submerged bridges—15 cm of fast water can knock an adult down.",
            hi: "बहते पानी या डूबे पुलों को कभी पैदल या गाड़ी से पार न करें—तेज़ बहाव में कम गहरा पानी भी व्यक्ति को बहा सकता है।",
            te: "ప్రవహించే వరద నీటిలో లేదా మునిగిన వంతెనలపై నడవకండి, ఈదకండి, వాహనాలు నడపకండి—వేగవంతమైన తక్కువ నీరు కూడా మనిషిని పడగొట్టగలదు.",
          },
          {
            en: "Do not allow children to play near flooded canals, culverts, or riverbanks.",
            hi: "बच्चों को उफनती नहरों, पुलियों या नदी किनारों के पास बिल्कुल न जाने दें।",
            te: "వరద కాలువలు, కల్వర్టులు లేదా నదీ తీరాల దగ్గర పిల్లలను అస్సలు ఆడుకోనివ్వకండి.",
          },
        ],
        vulnerableCare: {
          en: "Carry children securely on dry shoulders or upper levels, stay beside elderly and disabled family members during movement, and keep vital medicines dry.",
          hi: "बच्चों को सुरक्षित ऊँचाई पर थामें, बुजुर्गों व दिव्यांग सदस्यों का हाथ पकड़कर साथ चलें और जरूरी दवाइयाँ सूखी रखें।",
          te: "పిల్లలను సురక్షితంగా ఎత్తులో పట్టుకోండి, వృద్ధులు మరియు దివ్యాంగులకు అండగా ఉండి కదలండి, మరియు ముఖ్యమైన మందులను తడవకుండా కాపాడండి.",
        },
      },
      after: {
        stage: "after",
        summary: {
          en: "Wait for officials to declare areas safe before returning; guard against contaminated water and unsafe walls.",
          hi: "अधिकारियों द्वारा सुरक्षित घोषित करने के बाद ही घर लौटें; दूषित पानी और कमजोर दीवारों से सावधान रहें।",
          te: "అధికారులు సురక్షితమని చెప్పిన తర్వాతే ఇంటికి తిరిగి వెళ్లండి; కలుషిత నీరు మరియు బలహీన గోడల పట్ల జాగ్రత్తగా ఉండండి.",
        },
        actions: [
          {
            id: "flood-a1",
            title: {
              en: "Check building safety before going back inside",
              hi: "अंदर जाने से पहले घर की मजबूती जाँचें",
              te: "లోపలికి వెళ్లే ముందు ఇంటి భద్రతను తనిఖీ చేయండి",
            },
            description: {
              en: "Look for cracked walls, sagging roofs, or washed-away foundations in daylight before entering, and wear sturdy shoes.",
              hi: "दिन के उजाले में दरारों, झुकी छतों या खिसकी नींव की जाँच करें और मजबूत जूते पहनकर ही अंदर जाएँ।",
              te: "పగటి వెలుతురులో గోడల పగుళ్లు, వంగిన పైకప్పులు లేదా పునాది దెబ్బతిన్నాయో లేదో చూసి గట్టి బూట్లు ధరించి మాత్రమే ప్రవేశించండి.",
            },
          },
          {
            id: "flood-a2",
            title: {
              en: "Boil drinking water and discard flooded food",
              hi: "पीने का पानी उबालें और भीगा हुआ भोजन फेंक दें",
              te: "త్రాగునీటిని మరిగించి, వరద నీటిలో తడిసిన ఆహారాన్ని పారవేయండి",
            },
            description: {
              en: "Use boiled, chlorinated, or sealed water until municipal supplies are cleared. Throw away medicines or food touched by floodwater.",
              hi: "जल आपूर्ति की पुष्टि होने तक उबला या क्लोरीनयुक्त पानी पिएँ। बाढ़ के पानी से भीगा भोजन और दवाइयाँ उपयोग न करें।",
              te: "తాగునీటి సరఫరా సురక్షితమని నిర్ధారించే వరకు మరిగించిన లేదా క్లోరినేట్ చేసిన నీరు తాగండి. వరద నీరు తగిలిన ఆహారం, మందులు వాడకండి.",
            },
          },
          {
            id: "flood-a3",
            title: {
              en: "Watch for snakes, live wires, and seek early medical care",
              hi: "साँपों व गीले तारों से सावधान रहें और समय पर इलाज कराएँ",
              te: "పాములు, తడి విద్యుత్ తీగల పట్ల అప్రమత్తంగా ఉండి వైద్య సహాయం తీసుకోండి",
            },
            description: {
              en: "Check rooms carefully with a stick and torch, dry electrical panels professionally before switching back on, and treat cuts or fever at a health camp.",
              hi: "टॉर्च व डंडे से सावधानी से कमरों की जाँच करें, बिजली बोर्ड सूखने व जाँचने के बाद ही चालू करें, और चोट या बुखार में स्वास्थ्य केंद्र जाएँ।",
              te: "టార్చ్ మరియు కర్రతో గదులను జాగ్రత్తగా పరిశీలించండి, విద్యుత్ బోర్డు పూర్తిగా ఆరి తనిఖీ చేసిన తర్వాతే ఆన్ చేయండి, గాయాలు లేదా జ్వరం ఉంటే వైద్య శిబిరానికి వెళ్లండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not re-enter tilted or structurally damaged houses until local engineers or authorities confirm they are safe.",
            hi: "झुके हुए या क्षतिग्रस्त मकानों में बिना जाँच के दोबारा प्रवेश न करें।",
            te: "దెబ్బతిన్న లేదా వంగిన ఇళ్లలోకి తనిఖీ లేకుండా తిరిగి ప్రవేశించకండి.",
          },
          {
            en: "Do not switch on wet electrical appliances or generators inside closed damp rooms.",
            hi: "गीले बिजली उपकरण न चलाएँ और बंद सीलन भरे कमरों में जनरेटर न चलाएँ।",
            te: "తడిసిన విద్యుత్ పరికరాలను ఆన్ చేయకండి మరియు మూసిన గదులలో జనరేటర్లు నడపకండి.",
          },
        ],
        vulnerableCare: {
          en: "Watch children and elderly members closely for stomach illness, skin infections, fever, or missed medication doses, and help disabled relatives clear damp floors safely.",
          hi: "बच्चों व बुजुर्गों में दस्त, त्वचा संक्रमण, बुखार या छूटी दवाइयों पर ध्यान दें और दिव्यांग सदस्यों को साफ-सूखी जगह पर रखें।",
          te: "పిల్లలు మరియు వృద్ధులలో విరేచనాలు, చర్మ వ్యాధులు, జ్వరం లేదా మందుల అంతరాయం పట్ల శ్రద్ధ వహించి సురక్షిత పొడి ప్రదేశంలో ఉంచండి.",
        },
      },
    },
  },
  {
    id: "cyclones",
    icon: "cyclones",
    title: {
      en: "Cyclones and Severe Storms",
      hi: "चक्रवात और भीषण तूफ़ान",
      te: "తుఫానులు మరియు తీవ్ర గాలివానలు",
    },
    shortSubtitle: {
      en: "Damaging winds, storm surge, heavy rain, and coastal shelters.",
      hi: "तेज़ हवाएँ, तटीय उफान, भारी वर्षा और तटीय आश्रय सुरक्षा।",
      te: "భారీ గాలులు, సముద్ర ఉప్పెన, భారీ వర్షాలు మరియు తీరప్రాంత ఆశ్రయ భద్రత.",
    },
    localContextHint: {
      en: "Especially relevant in coastal belts and districts covered by cyclone advisories.",
      hi: "तटीय क्षेत्रों और चक्रवात चेतावनी वाले ज़िलों के लिए विशेष रूप से उपयोगी।",
      te: "తీర ప్రాంతాలు మరియు తుఫాను హెచ్చరికలు ఉన్న జిల్లాలకు ఇది అత్యంత ముఖ్యం.",
    },
    stages: {
      before: {
        stage: "before",
        summary: {
          en: "Track official IMD bulletins, secure loose roof items, and plan shelter early if living in fragile housing.",
          hi: "आधिकारिक IMD बुलेटिन पर नज़र रखें, छत की ढीली वस्तुएँ बाँधें और कच्चे घरों से समय रहते सुरक्षित आश्रय तय करें।",
          te: "అధికారిక IMD హెచ్చరికలను గమనిస్తూ, ఇంటి పైకప్పు వస్తువులను కట్టివేసి, బలహీన ఇళ్ల నుండి ముందుగానే ఆశ్రయానికి సిద్ధమవండి.",
        },
        actions: [
          {
            id: "cyc-b1",
            title: {
              en: "Follow official IMD storm alerts and stock 3-day essentials",
              hi: "आधिकारिक IMD चेतावनी देखें और 3 दिन की सामग्री रखें",
              te: "అధికారిక IMD తుఫాను సమాచారం గమనించి 3 రోజుల నిత్యావసరాలు ఉంచండి",
            },
            description: {
              en: "Charge phones and power banks, fill clean water containers, and pack dry food, torch, medicines, and waterproof document pouches.",
              hi: "फ़ोन व पावर बैंक चार्ज रखें, साफ पानी भरकर रखें, और सूखा भोजन, टॉर्च, दवाइयाँ व दस्तावेज़ वाटरप्रूफ थैली में रखें।",
              te: "ఫోన్లు, పవర్ బ్యాంకులు ఛార్జ్ చేసి, శుభ్రమైన నీరు నిల్వ చేసి, పొడి ఆహారం, టార్చ్, మందులు మరియు పత్రాలను వాటర్‌ప్రూఫ్ బ్యాగ్‌లో ఉంచండి.",
            },
          },
          {
            id: "cyc-b2",
            title: {
              en: "Anchor loose objects and inspect windows/roofing",
              hi: "ढीली छत की चादरें बाँधें और खिड़कियाँ सुरक्षित करें",
              te: "వదులుగా ఉన్న రేకులు, వస్తువులను కట్టి కిటికీలను భద్రపరచండి",
            },
            description: {
              en: "Tie down tin sheets, boards, and flowerpots, trim dead overhanging branches, and keep wooden shutters or heavy curtains ready over glass.",
              hi: "टिन की चादरें, बोर्ड और गमले सुरक्षित बाँध दें, सूखी टहनियाँ छँटवाएँ और काँच की खिड़कियों को ढकने की व्यवस्था रखें।",
              te: "రేకులు, బోర్డులు, పూలకుండీలను కట్టివేయండి; ఎండిన కొమ్మలను తొలగించి గాజు కిటికీలకు రక్షణగా తలుపులు లేదా మందమైన కర్టెన్లు ఉంచండి.",
            },
          },
          {
            id: "cyc-b3",
            title: {
              en: "Identify your cyclone shelter if your house is unsafe",
              hi: "यदि घर असुरक्षित है तो नजदीकी चक्रवात आश्रय जान लें",
              te: "ఇల్లు బలహీనంగా ఉంటే సమీప తుఫాను ఆశ్రయ కేంద్రాన్ని గుర్తించండి",
            },
            description: {
              en: "Locate concrete multi-purpose cyclone shelters in Find a Safe Place and move early when local officials advise coastal evacuation.",
              hi: "‘सुरक्षित स्थान खोजें’ में पक्के चक्रवात आश्रय देखें और स्थानीय अधिकारियों की सलाह पर हवा तेज होने से पहले वहाँ पहुँचें।",
              te: "‘సురక్షిత స్థలం కనుగొనండి’లో పక్కా తుఫాను ఆశ్రయాలను చూసి, అధికారులు సూచించినప్పుడు గాలులు పెరగకముందే వెళ్లండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not go out to sea for fishing or wait until gale winds start before moving to a designated shelter.",
            hi: "चेतावनी के बाद समुद्र में मछली पकड़ने न जाएँ और तेज हवा शुरू होने तक आश्रय जाने में देरी न करें।",
            te: "హెచ్చరిక జారీ అయిన తర్వాత చేపల వేటకు సముద్రంలోకి వెళ్లకండి మరియు గాలులు పెరిగే వరకు ఆశ్రయానికి వెళ్లడం ఆలస్యం చేయకండి.",
          },
        ],
        vulnerableCare: {
          en: "Arrange early escorted shelter transport for elderly residents, pregnant women, infants, and wheelchair or oxygen-dependent family members before strong winds begin.",
          hi: "तेज़ हवा शुरू होने से पहले बुजुर्गों, गर्भवती महिलाओं, शिशुओं और दिव्यांगजनों को सुरक्षित आश्रय तक पहुँचाने की पहले से व्यवस्था करें।",
          te: "బలమైన గాలులు ప్రారంభం కాకముందే వృద్ధులు, గర్భిణులు, శిశువులు మరియు దివ్యాంగులను సురక్షిత ఆశ్రయానికి తరలించే ఏర్పాట్లు చేయండి.",
        },
      },
      during: {
        stage: "during",
        summary: {
          en: "Shelter inside a strong wind-protected room away from glass, and never go outside during the calm eye.",
          hi: "काँच की खिड़कियों से दूर मजबूत कमरे में रहें और तूफ़ान की शांत 'आँख' के दौरान बाहर न निकलें।",
          te: "గాజు కిటికీలకు దూరంగా బలమైన గదిలో ఉండండి మరియు తుఫాను మధ్యలో గాలి ఆగినట్లు కనిపించినా బయటకు రాకండి.",
        },
        actions: [
          {
            id: "cyc-d1",
            title: {
              en: "Stay inside an inner concrete room away from glass",
              hi: "काँच से दूर अंदरूनी पक्के कमरे में शरण लें",
              te: "గాజుకు దూరంగా ఇంట్లోని లోపలి పక్కా గదిలో ఉండండి",
            },
            description: {
              en: "Keep exterior doors latched, stay low under sturdy tables if roofing shakes, and unplug non-essential appliances.",
              hi: "बाहरी दरवाज़े बंद रखें, छत हिलने पर मजबूत मेज़ के नीचे झुककर सिर बचाएँ और अनावश्यक बिजली उपकरण बंद रखें।",
              te: "బయటి తలుపులు గట్టిగా వేసి ఉంచండి, పైకప్పు కదులుతుంటే బలమైన బల్ల కింద తల దాచుకోండి మరియు విద్యుత్ ఉపకరణాల ప్లగ్ తీసివేయండి.",
            },
          },
          {
            id: "cyc-d2",
            title: {
              en: "Watch for sudden calm and second-half winds",
              hi: "अचानक शांति के बाद लौटने वाली तेज हवा से सावधान रहें",
              te: "అకస్మాత్తుగా గాలి ఆగిన తర్వాత మళ్లీ వచ్చే తీవ్ర గాలుల పట్ల జాగ్రత్తగా ఉండండి",
            },
            description: {
              en: "If winds stop abruptly, the cyclone eye may be passing. Remain indoors because violent winds can strike from the opposite side within minutes.",
              hi: "यदि हवा अचानक थम जाए तो यह चक्रवात का केंद्र हो सकता है—अंदर ही रहें क्योंकि कुछ ही मिनटों में विपरीत दिशा से तेज़ हवा फिर चल सकती है।",
              te: "గాలి ఒక్కసారిగా ఆగితే అది తుఫాను కేంద్రం (ఐ) కావచ్చు—వెంటనే వ్యతిరేక దిశ నుండి మళ్లీ భయంకరమైన గాలులు వీస్తాయి కాబట్టి లోపలే ఉండండి.",
            },
          },
          {
            id: "cyc-d3",
            title: {
              en: "Avoid storm-surge water and use 112/1077 when reachable",
              hi: "समुद्री उफान के पानी से दूर रहें; नेटवर्क होने पर 112/1077 पर कॉल करें",
              te: "సముద్రపు నీటి ఉప్పెనకు దూరంగా ఉండండి; సిగ్నల్ ఉంటే 112/1077 కు కాల్ చేయండి",
            },
            description: {
              en: "If coastal surge enters ground floors, shift vertically to safe upper concrete floors rather than stepping out into storm currents.",
              hi: "तटीय उफान निचली मंजिल में आए तो बाहर बहते पानी में उतरने के बजाय सुरक्षित ऊपरी पक्की मंजिल पर जाएँ।",
              te: "సముద్రపు నీరు కింది అంతస్తులోకి వస్తే బయట ప్రవాహంలోకి వెళ్లకుండా సురక్షితమైన పై పక్కా అంతస్తుకు వెళ్లండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never step outside during the deceptive calm 'eye' of a cyclone or touch damaged tin roofs and fallen cables.",
            hi: "तूफ़ान के बीच की झूठी शांति में बाहर न जाएँ और गिरी टिन की चादरों या तारों को न छुएँ।",
            te: "తుఫాను మధ్యలో తాత్కాలిక ప్రశాంతత చూసి బయటకు రాకండి; పడిన రేకులు, విద్యుత్ తీగలను తాకకండి.",
          },
        ],
        vulnerableCare: {
          en: "Keep children, elderly relatives, and people needing medical care in the calmest inner room with cushions/blankets shielding from shattering windows, and have backup medicines within reach.",
          hi: "बच्चों, बुजुर्गों और बीमार सदस्यों को सबसे सुरक्षित अंदरूनी कमरे में तकिए/कंबल के साथ रखें और आवश्यक दवाइयाँ पास रखें।",
          te: "పిల్లలు, వృద్ధులు మరియు వైద్య సహాయం అవసరమైన వారిని కిటికీలకు దూరంగా లోపలి గదిలో దిండ్లు/దుప్పట్ల రక్షణతో ఉంచి మందులు అందుబాటులో ఉంచండి.",
        },
      },
      after: {
        stage: "after",
        summary: {
          en: "Wait for official all-clear updates and stay clear of snapped wires, damaged roofs, and flooded roads.",
          hi: "आधिकारिक स्थिति सामान्य होने की सूचना तक प्रतीक्षा करें और टूटे तारों, कमजोर छतों व जलभराव से दूर रहें।",
          te: "అధికారిక ప్రకటన వచ్చే వరకు వేచి ఉండి, తెగిన విద్యుత్ తీగలు, దెబ్బతిన్న పైకప్పులు మరియు ముంపు రోడ్లకు దూరంగా ఉండండి.",
        },
        actions: [
          {
            id: "cyc-a1",
            title: {
              en: "Remain at shelter until officials clear return routes",
              hi: "मार्ग सुरक्षित घोषित होने तक आश्रय में रहें",
              te: "తిరుగు ప్రయాణం సురక్షితమని అధికారులు చెప్పే వరకు ఆశ్రయంలో ఉండండి",
            },
            description: {
              en: "Fallen trees, weakened poles, and coastal flooding often stay hazardous hours after landfall.",
              hi: "तूफ़ान गुजरने के कई घंटों बाद भी टूटे पेड़, झुके खंभे और तटीय जलभराव खतरनाक बने रहते हैं।",
              te: "తుఫాను తీరం దాటిన కొన్ని గంటల తర్వాత కూడా పడిన చెట్లు, వంగిన స్తంభాలు మరియు నీటి ముంపు ప్రమాదకరంగా ఉంటాయి.",
            },
          },
          {
            id: "cyc-a2",
            title: {
              en: "Stay away from downed power lines and cracked buildings",
              hi: "गिरे बिजली तारों और दरार वाले मकानों से दूर रहें",
              te: "పడిన విద్యుత్ తీగలు మరియు పగుళ్లు వచ్చిన భవనాలకు దూరంగా ఉండండి",
            },
            description: {
              en: "Assume every fallen wire is live. Do not enter houses with loosened roofs or leaning walls until checked.",
              hi: "हर गिरे हुए तार को चालू मानें। ढीली छत या झुकी दीवार वाले घर में बिना जाँच प्रवेश न करें।",
              te: "పడిన ప్రతి తీగలో కరెంట్ ఉందని భావించండి. పైకప్పు కదిలిన లేదా గోడలు వంగిన ఇళ్లలోకి తనిఖీ లేకుండా వెళ్లకండి.",
            },
          },
          {
            id: "cyc-a3",
            title: {
              en: "Use safe boiled water and check on vulnerable neighbours",
              hi: "उबला पानी उपयोग करें और अकेले रहने वाले बुजुर्ग पड़ोसियों का हाल जानें",
              te: "మరిగించిన నీరు వాడండి మరియు ఒంటరిగా ఉండే వృద్ధుల యోగక్షేమాలు చూడండి",
            },
            description: {
              en: "Drink boiled or treated water and report downed cables or medical injuries to 112 / 1070 where signal is restored.",
              hi: "उबला या साफ पानी इस्तेमाल करें और नेटवर्क मिलने पर टूटे तारों या घायलों की सूचना 112 / 1070 को दें।",
              te: "మరిగించిన నీటిని మాత్రమే వాడండి మరియు సిగ్నల్ పునరుద్ధరించబడిన వెంటనే తెగిన తీగలు లేదా గాయపడిన వారి గురించి 112 / 1070 కు తెలియజేయండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never touch wet power switches, fallen poles, or enter storm-damaged buildings before structural clearance.",
            hi: "गीले स्विच या गिरे खंभों को न छुएँ और बिना सुरक्षा जाँच के क्षतिग्रस्त घरों में न जाएँ।",
            te: "తడి స్విచ్‌లు, పడిన స్తంభాలను తాకకండి మరియు భద్రతా తనిఖీ లేకుండా దెబ్బతిన్న భవనాల్లోకి వెళ్లకండి.",
          },
        ],
        vulnerableCare: {
          en: "Ensure elderly relatives and persons with chronic conditions resume regular medicines safely and are sheltered dry away from damp debris.",
          hi: "सुनिश्चित करें कि बुजुर्गों व बीमार सदस्यों को समय पर दवाइयाँ मिलें और वे सीलन व मलबे से दूर सूखी जगह पर रहें।",
          te: "వృద్ధులు మరియు దీర్ఘకాలిక రోగులు తమ మందులను సమయానికి తీసుకునేలా చూసి, తడి మరియు శిథిలాల నుండి దూరంగా సురక్షిత స్థలంలో ఉంచండి.",
        },
      },
    },
  },
  {
    id: "landslides",
    icon: "landslides",
    title: {
      en: "Landslides",
      hi: "भूस्खलन",
      te: "కొండచరియలు విరిగిపడటం",
    },
    shortSubtitle: {
      en: "Hillslope warning signs, rain-soaked earth, and safe slope movement.",
      hi: "पहाड़ी ढलानों के चेतावनी संकेत, लगातार बारिश और सुरक्षित बचाव।",
      te: "కొండ వాలు హెచ్చరిక సంకేతాలు, భారీ వర్షాల ప్రభావం మరియు సురక్షిత చర్యలు.",
    },
    localContextHint: {
      en: "Important in hilly terrain, ghat roads, and rain-saturated slopes.",
      hi: "पहाड़ी क्षेत्रों, घाट सड़कों और भारी बारिश वाले ढलानों के लिए अत्यंत उपयोगी।",
      te: "కొండ ప్రాంతాలు, ఘాట్ రోడ్లు మరియు వర్షంతో తడిసిన వాలుల వద్ద ఇది చాలా ముఖ్యం.",
    },
    stages: {
      before: {
        stage: "before",
        summary: {
          en: "Spot early cracks on slopes during heavy rain and plan a sideways escape route away from stream gullies.",
          hi: "भारी बारिश में ढलान की नई दरारें पहचानें और नालों व खड़ी पहाड़ियों से बगल की ओर सुरक्षित रास्ता तय रखें।",
          te: "భారీ వర్షాల్లో వాలులపై కొత్త పగుళ్లను గమనించి, వాగులు మరియు నిటారు కొండల నుండి పక్కకు వెళ్లే సురక్షిత దారిని సిద్ధం చేసుకోండి.",
        },
        actions: [
          {
            id: "ls-b1",
            title: {
              en: "Watch for early hillslope warning signs",
              hi: "पहाड़ी ढलान के शुरुआती चेतावनी संकेतों पर नज़र रखें",
              te: "కొండ వాలులోని ముందస్తు హెచ్చరిక సంకేతాలను గమనించండి",
            },
            description: {
              en: "Look out for fresh cracks in soil or walls, doors sticking suddenly, tilting trees or poles, bulging retaining walls, or clear spring water turning muddy.",
              hi: "मिट्टी या दीवारों में नई दरारें, दरवाज़ों का अटकना, झुकते पेड़/खंभे, उभरी पुश्ते की दीवार या झरने का पानी अचानक मटमैला होना खतरे के संकेत हैं।",
              te: "నేల లేదా గోడల్లో కొత్త పగుళ్లు, తలుపులు బిగుతుగా మారడం, వంగిన చెట్లు/స్తంభాలు, ఉబ్బిన రిటైనింగ్ గోడలు లేదా స్పష్టమైన నీరు బురదగా మారడం గమనించండి.",
            },
          },
          {
            id: "ls-b2",
            title: {
              en: "Know a safe sideways route away from valleys",
              hi: "घाटी और नालों से दूर बगल का सुरक्षित मार्ग तय रखें",
              te: "లోయలు మరియు వాగులకు దూరంగా పక్కకు వెళ్లే సురక్షిత దారిని గుర్తుంచుకోండి",
            },
            description: {
              en: "Identify stable high ground outside steep cuts, drainage channels, and narrow stream paths in case rapid movement is needed during sustained rain.",
              hi: "लगातार बारिश में खड़ी कटान और पहाड़ी नालों से दूर स्थिर ऊँची जगह पहले से चिन्हित कर रखें।",
              te: "నిరంతర వర్షాల్లో నిటారు కొండ చరియలు మరియు వాగు దారుల నుండి దూరంగా ఉన్న స్థిరమైన ఎత్తైన ప్రదేశాన్ని ముందుగానే గుర్తించండి.",
            },
          },
          {
            id: "ls-b3",
            title: {
              en: "Keep emergency bags and local helplines ready",
              hi: "आपातकालीन बैग और स्थानीय हेल्पलाइन तैयार रखें",
              te: "అత్యవసర బ్యాగ్ మరియు స్థానిక హెల్ప్‌లైన్ నంబర్లను సిద్ధంగా ఉంచండి",
            },
            description: {
              en: "Keep shoes, torch, whistle, medicines, and dry documents packed near the exit during monsoon alerts.",
              hi: "मानसून चेतावनी के समय दरवाज़े के पास जूते, टॉर्च, सीटी, दवाइयाँ और दस्तावेज़ तैयार रखें।",
              te: "వర్షాకాల హెచ్చరికల సమయంలో బూట్లు, టార్చ్, విజిల్, మందులు మరియు పత్రాలను బయటి తలుపు దగ్గర సిద్ధంగా ఉంచండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not ignore creaking sounds, ground cracks, or muddy sudden run-off above your home—relocate before nightfall during intense alerts.",
            hi: "मिट्टी खिसकने की आवाज़, दरारें या ऊपर से आते मटमैले पानी को अनदेखा न करें—चेतावनी पर रात होने से पहले सुरक्षित स्थान पर जाएँ।",
            te: "నేల కూలే శబ్దాలు, పగుళ్లు లేదా ఇంటి పైనుండి వచ్చే బురద నీటిని నిర్లక్ష్యం చేయకండి—తీవ్ర హెచ్చరికల్లో రాత్రి కాకముందే సురక్షిత స్థలానికి వెళ్లండి.",
          },
        ],
        vulnerableCare: {
          en: "Shift elderly residents, children, and anyone with limited mobility to safe homes or shelters before sustained hill rain makes paths slippery or impassable.",
          hi: "पहाड़ी रास्ते फिसलन भरे या बंद होने से पहले बुजुर्गों, बच्चों और चलने में कठिनाई वाले सदस्यों को सुरक्षित स्थान पर पहुँचाएँ।",
          te: "కొండ దారులు జారుడుగా లేదా మూసుకుపోకముందే వృద్ధులు, పిల్లలు మరియు నడవలేని వారిని ముందుగానే సురక్షిత ప్రదేశానికి తరలించండి.",
        },
      },
      during: {
        stage: "during",
        summary: {
          en: "Move sideways away from falling debris paths quickly; never cross active mudflows or flooded ghat roads.",
          hi: "मलबे के रास्ते से तुरंत बगल की सुरक्षित दिशा में हटें; बहते कीचड़ या सक्रिय भूस्खलन क्षेत्र को कभी पार न करें।",
          te: "మట్టి, రాళ్లు జారే మార్గం నుండి త్వరగా పక్కకు తప్పుకోండి; కదులుతున్న బురద లేదా క్రియాశీల కొండచరియల ప్రాంతాన్ని ఎప్పుడూ దాటకండి.",
        },
        actions: [
          {
            id: "ls-d1",
            title: {
              en: "Leave immediately if rumbling or cracking starts",
              hi: "गड़गड़ाहट या दरार बढ़ते ही तुरंत बाहर निकलें",
              te: "గడగడ శబ్దం లేదా నేల పగుళ్లు కనిపిస్తే వెంటనే బయటకు వెళ్లండి",
            },
            description: {
              en: "Move quickly sideways out of the debris track—not uphill against fast-moving dirt or down the valley channel.",
              hi: "सीधे ढलान के नीचे भागने के बजाय मलबे की दिशा से बगल (किनारे) की मजबूत ज़मीन की ओर तेजी से हटें।",
              te: "లోయ దిశగా కాకుండా మట్టి జారే మార్గానికి పక్కకు ఉన్న గట్టి నేల వైపుకు త్వరగా వెళ్లండి.",
            },
          },
          {
            id: "ls-d2",
            title: {
              en: "Protect head and chest if escape is blocked",
              hi: "रास्ता बंद होने पर सिर और छाती को बचाएँ",
              te: "దారి మూసుకుపోతే తల మరియు ఛాతీని రక్షించుకోండి",
            },
            description: {
              en: "If caught inside a concrete room when debris hits without safe exit time, curl tightly under sturdy furniture protecting head and neck.",
              hi: "यदि बाहर निकलने का समय न मिले तो मजबूत मेज़ या ठोस कोने के नीचे झुककर सिर और गर्दन को बचाएँ।",
              te: "బయటకు వెళ్లే సమయం లేకపోతే బలమైన బల్ల కింద లేదా దృఢమైన లోపలి మూలలో తల, మెడను కప్పి ఉంచుకోండి.",
            },
          },
          {
            id: "ls-d3",
            title: {
              en: "Alert nearby neighbours and contact 112 / 1077 if signal works",
              hi: "पड़ोसियों को सतर्क करें और नेटवर्क होने पर 112 / 1077 पर सूचना दें",
              te: "పొరుగువారిని అప్రమత్తం చేసి, సిగ్నల్ ఉంటే 112 / 1077 కు సమాచారం ఇవ్వండి",
            },
            description: {
              en: "Mountain mobile towers may go down during heavy rain—shout warnings to neighbours from safe ground and alert rescue teams once signal is available.",
              hi: "पहाड़ों में नेटवर्क बंद हो सकता है—सुरक्षित जगह से पड़ोसियों को सचेत करें और सिग्नल मिलने पर 112/1077 को बताएँ।",
              te: "భారీ వర్షాల్లో కొండ ప్రాంత టవర్లు పనిచేయకపోవచ్చు—సురక్షిత స్థలం నుండి ఇతరులను హెచ్చరించి, సిగ్నల్ దొరికినప్పుడు 112/1077 కు తెలపండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never walk or drive across an active landslide zone, loose boulder pile, or roaring muddy mountain stream.",
            hi: "सक्रिय भूस्खलन मलबे, खिसकते पत्थरों या उफनते पहाड़ी नाले को कभी पैदल या गाड़ी से पार न करें।",
            te: "కదులుతున్న కొండచరియల శిథిలాలు, వదులుగా ఉన్న రాళ్లు లేదా ఉధృత కొండ వాగులను ఎప్పుడూ దాటకండి.",
          },
          {
            en: "Do not shelter directly below steep cut banks or behind cracked retaining walls.",
            hi: "खड़ी कटी हुई चट्टान या फटी हुई पुश्ता दीवार के ठीक नीचे न खड़े हों।",
            te: "నిటారుగా కోసిన కొండల కింద లేదా పగుళ్లు ఉన్న రిటైనింగ్ గోడల వెనుక నిలబడకండి.",
          },
        ],
        vulnerableCare: {
          en: "Help children, elderly adults, and persons with disabilities away from downhill rooms early, keeping everyone clear of unstable mud and fallen wires.",
          hi: "बच्चों, बुजुर्गों और दिव्यांगजनों को ढलान वाले कमरों से जल्दी सुरक्षित जगह ले जाएँ और फिसलन भरे कीचड़ से दूर रखें।",
          te: "పిల్లలు, వృద్ధులు మరియు దివ్యాంగులను వాలు వైపు గదుల నుండి ముందుగానే సురక్షిత ప్రాంతానికి తీసుకెళ్లి, బురద మరియు తీగల నుండి దూరంగా ఉంచండి.",
        },
      },
      after: {
        stage: "after",
        summary: {
          en: "Stay out of slide zones—after-slides often happen hours later; never re-enter damaged hill houses.",
          hi: "भूस्खलन स्थल से दूर रहें क्योंकि बाद में दोबारा मिट्टी खिसक सकती है; क्षतिग्रस्त पहाड़ी मकानों में न लौटें।",
          te: "కొండచరియలు విరిగిన చోటు నుండి దూరంగా ఉండండి—మళ్లీ చరియలు విరిగే ప్రమాదం ఉంటుంది; దెబ్బతిన్న ఇళ్లలోకి వెళ్లకండి.",
        },
        actions: [
          {
            id: "ls-a1",
            title: {
              en: "Stay away from the slide path and secondary slopes",
              hi: "मलबे के रास्ते और ऊपर की ढलान से दूर रहें",
              te: "చరియలు విరిగిన దారి మరియు పై వాలుల నుండి దూరంగా ఉండండి",
            },
            description: {
              en: "Waterlogged hills often suffer repeat slides and flash runoff from blocked streams.",
              hi: "पानी से भीगी पहाड़ियों में अवरुद्ध नालों के कारण बाद में भी भूस्खलन हो सकता है।",
              te: "నీటితో నానిన కొండలపై వాగులు మూసుకుపోవడం వల్ల ఆ తర్వాత కూడా మళ్లీ చరియలు విరిగే అవకాశం ఉంటుంది.",
            },
          },
          {
            id: "ls-a2",
            title: {
              en: "Guide trained responders from firm ground",
              hi: "मज़बूत ज़मीन से बचाव दल का मार्गदर्शन करें",
              te: "గట్టి నేల నుండే రక్షణ బృందాలకు దారి చూపండి",
            },
            description: {
              en: "Point out where neighbours were last seen without stepping onto soft, shifting mud pools; seek medical help for dust inhalation or crush injuries.",
              hi: "नरम खिसकती मिट्टी पर चढ़े बिना सुरक्षित किनारे से बचाव कर्मियों को जानकारी दें और घायलों के लिए चिकित्सा मदद बुलाएँ।",
              te: "మెత్తని బురదలోకి వెళ్లకుండా గట్టి నేల నుండే రక్షణ సిబ్బందికి చిక్కుకున్న వారి వివరాలను తెలిపి వైద్య సహాయం అందించండి.",
            },
          },
          {
            id: "ls-a3",
            title: {
              en: "Report broken pipes, power poles, and blocked roads",
              hi: "टूटी पाइपलाइन, बिजली खंभों और बंद सड़कों की सूचना दें",
              te: "పగిలిన పైపులు, విద్యుత్ స్తంభాలు మరియు మూసుకుపోయిన రోడ్ల గురించి తెలియజేయండి",
            },
            description: {
              en: "Wait for district road and building inspections before returning home or driving on cleared hillside lanes.",
              hi: "प्रशासन द्वारा सड़क और मकान की सुरक्षा जाँच पूरी होने तक घर न लौटें और पहाड़ी रास्तों पर यात्रा न करें।",
              te: "జిల్లా అధికారులు రోడ్డు మరియు ఇంటి భద్రతను పరిశీలించే వరకు ఇంటికి వెళ్లకండి లేదా కొండ రోడ్లపై ప్రయాణించకండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never re-enter hillside buildings with cracked floors, tilted pillars, or fresh soil pressed against rear walls.",
            hi: "फटे फर्श, झुके खंभों या पीछे की दीवार पर धँसी मिट्टी वाले घरों में कभी वापस प्रवेश न करें।",
            te: "నేల పగిలిన, స్తంభాలు వంగిన లేదా వెనుక గోడపై మట్టి ఒత్తిడి ఉన్న కొండ ప్రాంత ఇళ్లలోకి ఎప్పుడూ తిరిగి వెళ్లకండి.",
          },
        ],
        vulnerableCare: {
          en: "Keep respiratory masks or clean cloth available for dust, and ensure children and elderly evacuees stay in dry temporary shelters away from blocked roads.",
          hi: "धूल से बचाव के लिए साफ कपड़ा/मास्क रखें और बच्चों व बुजुर्गों को बंद रास्तों से दूर सुरक्षित सूखे आश्रय में रखें।",
          te: "దుమ్ము నుండి రక్షణకు శుభ్రమైన గుడ్డ లేదా మాస్క్ ఉంచి, పిల్లలు మరియు వృద్ధులను మూసుకుపోయిన రోడ్లకు దూరంగా పొడి ఆశ్రయంలో ఉంచండి.",
        },
      },
    },
  },
  {
    id: "earthquakes",
    icon: "earthquakes",
    title: {
      en: "Earthquakes",
      hi: "भूकंप",
      te: "భూకంపాలు",
    },
    shortSubtitle: {
      en: "Drop, Cover, Hold On indoors, aftershocks, and structural safety.",
      hi: "अंदर होने पर झुकें-ढकें-थामें, आफ्टरशॉक और भवन सुरक्षा नियम।",
      te: "లోపల ఉంటే వంగడం-దాగడం-పట్టుకోవడం, ఆఫ్టర్‌షాక్స్ మరియు భవన భద్రత.",
    },
    localContextHint: {
      en: "Static seismic zones reflect long-term earthquake risk even when no recent quake occurred.",
      hi: "भूकंपीय क्षेत्र (Seismic Zone) दीर्घकालिक जोखिम दिखाते हैं—चाहे हाल ही में भूकंप न आया हो।",
      te: "ఇటీవల భూకంపం రాకపోయినా, సీస్మిక్ జోన్ దీర్ఘకాలిక భూకంప ప్రమాదాన్ని సూచిస్తుంది.",
    },
    stages: {
      before: {
        stage: "before",
        summary: {
          en: "Secure heavy furniture, practice Drop-Cover-Hold On, and keep shoes and torch beside beds.",
          hi: "भारी अलमारियाँ दीवार से कसें, ‘झुकें-ढकें-थामें’ का अभ्यास करें और बिस्तर के पास जूते व टॉर्च रखें।",
          te: "బరువైన బీరువాలను గోడకు బిగించి, ‘వంగి-దాగి-పట్టుకోవడం’ సాధన చేసి, మంచం పక్కన బూట్లు మరియు టార్చ్ ఉంచండి.",
        },
        actions: [
          {
            id: "eq-b1",
            title: {
              en: "Anchor tall cupboards and heavy overhead items",
              hi: "ऊँची अलमारियाँ और भारी वस्तुएँ दीवार से सुरक्षित बाँधें",
              te: "ఎత్తైన అల్మారాలు మరియు బరువైన వస్తువులను గోడకు భద్రంగా కట్టండి",
            },
            description: {
              en: "Bolt bookshelves, water heaters, and heavy mirrors to walls, and keep heavy objects off shelves directly above beds.",
              hi: "किताबों की अलमारी, गीज़र और भारी शीशे दीवार से कसवाएँ; बिस्तर के ठीक ऊपर भारी सामान न रखें।",
              te: "అల్మారాలు, గీజర్ మరియు పెద్ద అద్దాలను గోడకు బిగించండి; మంచం పైన బరువైన వస్తువులు పెట్టకండి.",
            },
          },
          {
            id: "eq-b2",
            title: {
              en: "Practice Drop, Cover, and Hold On as a family",
              hi: "परिवार के साथ ‘झुकें, सिर ढकें और थामे रहें’ का अभ्यास करें",
              te: "కుటుంబంతో కలిసి ‘వంగడం, తల దాచుకోవడం, గట్టిగా పట్టుకోవడం’ సాధన చేయండి",
            },
            description: {
              en: "Pick safe shelter spots in every room: under a sturdy desk/table or beside an inner structural wall away from glass.",
              hi: "हर कमरे में मजबूत मेज़ के नीचे या काँच से दूर अंदरूनी दीवार के पास सुरक्षित कोना चुनें।",
              te: "ప్రతి గదిలో గాజుకు దూరంగా బలమైన బల్ల కింద లేదా లోపలి గట్టి గోడ పక్కన సురక్షిత స్థానాన్ని గుర్తించండి.",
            },
          },
          {
            id: "eq-b3",
            title: {
              en: "Keep sturdy shoes, torch, whistle, and kit near beds",
              hi: "बिस्तर के पास जूते, टॉर्च, सीटी और दवाइयों का किट रखें",
              te: "మంచం పక్కనే గట్టి బూట్లు, టార్చ్, విజిల్ మరియు కిట్ ఉంచండి",
            },
            description: {
              en: "Sturdy shoes protect feet from broken glass if a tremor strikes at night.",
              hi: "रात में भूकंप आने पर मजबूत जूते टूटे काँच से पैरों की रक्षा करते हैं।",
              te: "రాత్రిపూట భూకంపం వస్తే పగిలిన గాజు నుండి కాళ్లను రక్షించడానికి గట్టి బూట్లు ఉపయోగపడతాయి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not stack loose bricks, flowerpots, or glass cabinets beside sleeping areas or exit doors.",
            hi: "सोने की जगह या बाहर निकलने के दरवाज़े के पास ढीली ईंटें, गमले या काँच की अलमारी न रखें।",
            te: "నిద్రించే చోటు లేదా బయటకు వెళ్లే తలుపు పక్కన వదులుగా ఉండే ఇటుకలు, పూలకుండీలు లేదా గాజు అల్మారాలు ఉంచకండి.",
          },
        ],
        vulnerableCare: {
          en: "Keep walkers, wheelchairs, hearing aids, glasses, and emergency prescriptions beside beds, and plan low protected corners for elderly members who cannot kneel easily.",
          hi: "बुजुर्गों और दिव्यांगजनों के बिस्तर के पास चश्मा, छड़ी, व्हीलचेयर व दवाइयाँ रखें और आसानी से झुक न पाने वालों के लिए सुरक्षित कोना तय करें।",
          te: "వృద్ధులు మరియు దివ్యాంగుల మంచం పక్కన కళ్ళద్దాలు, వాకర్లు, వీల్‌చెయిర్ మరియు మందులు ఉంచి, వంగలేని వారికి సురక్షిత లోపలి మూలను గుర్తించండి.",
        },
      },
      during: {
        stage: "during",
        summary: {
          en: "Drop, Cover, and Hold On indoors until shaking stops; move to clear open ground if already outdoors.",
          hi: "अंदर होने पर झुकें-ढकें-थामें जब तक झटके न रुकें; बाहर होने पर खुले मैदान में दूर हट जाएँ।",
          te: "లోపల ఉంటే కంపనాలు ఆగే వరకు వంగి-దాగి-పట్టుకోండి; బయట ఉంటే ఖాళీ ప్రదేశంలోకి వెళ్లండి.",
        },
        actions: [
          {
            id: "eq-d1",
            title: {
              en: "Indoors: Drop, Cover, and Hold On",
              hi: "अंदर होने पर: नीचे झुकें, सिर ढकें और थामे रहें",
              te: "లోపల ఉంటే: వంగి, తల కప్పుకుని, గట్టిగా పట్టుకోండి",
            },
            description: {
              en: "Get low on hands and knees, shelter head and neck under a sturdy table or against an inside wall away from glass, and stay put until shaking stops.",
              hi: "घुटनों के बल झुकें, मजबूत मेज़ के नीचे या काँच से दूर अंदरूनी दीवार के सहारे सिर व गर्दन ढकें और कंपन रुकने तक वहीं रहें।",
              te: "కిందకు వంగి, గాజుకు దూరంగా బలమైన బల్ల కింద లేదా లోపలి గోడ పక్కన తల మరియు మెడను కప్పుకుని, కంపనాలు ఆగే వరకు అలాగే ఉండండి.",
            },
          },
          {
            id: "eq-d2",
            title: {
              en: "Outdoors: stay in the open clear of buildings and wires",
              hi: "बाहर होने पर: इमारतों, दीवारों और तारों से दूर खुले में रहें",
              te: "బయట ఉంటే: భవనాలు, గోడలు మరియు తీగలకు దూరంగా ఖాళీ స్థలంలో ఉండండి",
            },
            description: {
              en: "Step back from masonry parapets, glass facades, boundary walls, trees, and electric lines until tremors end.",
              hi: "पक्की मुंडेर, काँच की इमारतों, चारदीवारी, पेड़ों और बिजली के तारों से दूर खुले स्थान पर झुककर रहें।",
              te: "గోడలు, అద్దాల భవనాలు, ప్రహరీలు, చెట్లు మరియు విద్యుత్ తీగల నుండి దూరంగా ఖాళీ స్థలంలో ఉండండి.",
            },
          },
          {
            id: "eq-d3",
            title: {
              en: "If driving, pull safely to an open shoulder and stop",
              hi: "वाहन चलाते समय खुली जगह किनारे रोकें और अंदर रहें",
              te: "వాహనం నడుపుతుంటే ఖాళీగా ఉన్న రోడ్డు పక్కన ఆపి లోపలే ఉండండి",
            },
            description: {
              en: "Avoid stopping under flyovers, bridges, trees, or overhead cables; stay buckled inside until shaking stops.",
              hi: "फ्लाईओवर, पुल, पेड़ या बिजली तारों के नीचे वाहन न रोकें; झटके रुकने तक अंदर ही रहें।",
              te: "ఫ్లైఓవర్లు, వంతెనలు, చెట్లు లేదా తీగల కింద ఆపకుండా, కంపనాలు ఆగే వరకు సీటు బెల్టుతో లోపలే ఉండండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not run down staircases or enter elevators while the building is actively shaking—falling masonry and broken steps cause major injuries.",
            hi: "भूकंप के झटकों के दौरान सीढ़ियों से दौड़कर नीचे न भागें और लिफ्ट का उपयोग बिल्कुल न करें।",
            te: "భూమి కంపిస్తున్నప్పుడు మెట్లపై పరిగెత్తకండి మరియు లిఫ్ట్‌లను అస్సలు ఉపయోగించకండి.",
          },
          {
            en: "Do not stand under unbraced balconies, brick parapets, or glass doorways.",
            hi: "कमजोर बालकनी, ईंट की मुंडेर या काँच के दरवाज़ों के नीचे खड़े न हों।",
            te: "బలహీనమైన బాల్కనీలు, ఇటుక గోడలు లేదా గాజు తలుపుల కింద నిలబడకండి.",
          },
        ],
        vulnerableCare: {
          en: "Lock wheelchair brakes and shield head/neck with cushions or arms; guide children and elderly members to cover right beside you rather than dashing across the room.",
          hi: "व्हीलचेयर के ब्रेक लॉक करें और सिर/गर्दन तकिए या बाँहों से बचाएँ; बच्चों व बुजुर्गों को कमरे के आर-पार दौड़ाने के बजाय पास ही सुरक्षित जगह ढककर रखें।",
          te: "వీల్‌చెయిర్ బ్రేకులు లాక్ చేసి తల, మెడను దిండ్లతో కాపాడండి; పిల్లలు మరియు వృద్ధులను గదిలో పరుగెత్తించకుండా మీ పక్కనే సురక్షితంగా కవర్ చేయండి.",
        },
      },
      after: {
        stage: "after",
        summary: {
          en: "Expect aftershocks, exit cracked buildings via stairs in shoes, and avoid open flames until gas is checked.",
          hi: "आफ्टरशॉक की आशंका रखें; दरार वाली इमारत से जूते पहनकर सीढ़ियों से निकलें और गैस जाँचे बिना आग न जलाएँ।",
          te: "ఆఫ్టర్‌షాక్స్‌కు సిద్ధంగా ఉండండి; పగుళ్లు ఉన్న భవనాల నుండి బూట్లు వేసుకుని మెట్ల ద్వారా బయటకు రండి మరియు గ్యాస్ తనిఖీ లేకుండా మంటలు వెలిగించకండి.",
        },
        actions: [
          {
            id: "eq-a1",
            title: {
              en: "Evacuate damaged structures calmly after shaking ends",
              hi: "झटके थमने पर क्षतिग्रस्त इमारत से शांति से बाहर निकलें",
              te: "కంపనాలు ఆగిన తర్వాత దెబ్బతిన్న భవనం నుండి ప్రశాంతంగా బయటకు రండి",
            },
            description: {
              en: "Put on sturdy shoes, take your grab bag, use stairs (never elevators), and assemble in an open spot clear of falling debris during aftershocks.",
              hi: "जूते पहनें, बैग लें, सीढ़ियों से निकलें (लिफ्ट नहीं) और खुले स्थान पर जाएँ ताकि आफ्टरशॉक में मलबा न गिरे।",
              te: "గట్టి బూట్లు వేసుకొని, బ్యాగ్ తీసుకొని మెట్ల ద్వారా (లిఫ్ట్ కాదు) ఆఫ్టర్‌షాక్స్ నుండి సురక్షితంగా ఖాళీ మైదానానికి వెళ్లండి.",
            },
          },
          {
            id: "eq-a2",
            title: {
              en: "Check for gas leaks, sparks, and broken water pipes",
              hi: "गैस रिसाव, चिंगारी और टूटे बिजली तारों की जाँच करें",
              te: "గ్యాస్ లీకేజీ, విద్యుత్ స్పార్క్‌లు మరియు పగిలిన పైపులను పరిశీలించండి",
            },
            description: {
              en: "If you smell gas or hear hissing, turn off cylinder/main valves, open windows, leave immediately, and use a torch instead of matches or lighters.",
              hi: "गैस की गंध आने पर मुख्य वाल्व बंद करें, खिड़कियाँ खोलें, तुरंत बाहर निकलें और माचिस/लाइटर की जगह केवल टॉर्च इस्तेमाल करें।",
              te: "గ్యాస్ వాసన వస్తే మెయిన్ వాల్వ్ ఆఫ్ చేసి, కిటికీలు తెరిచి వెంటనే బయటకు రండి; అగ్గిపుల్లలకు బదులు టార్చ్ వాడండి.",
            },
          },
          {
            id: "eq-a3",
            title: {
              en: "Use SMS if lines jam; call 112/108 where signal works",
              hi: "नेटवर्क व्यस्त होने पर SMS भेजें; सिग्नल मिलने पर 112/108 से मदद लें",
              te: "ఫోన్ లైన్లు బిజీగా ఉంటే SMS పంపండి; సిగ్నల్ ఉంటే 112/108 కు కాల్ చేయండి",
            },
            description: {
              en: "Keep voice calls brief so emergency channels stay open. Do not move someone with suspected neck or spine injury unless immediate collapse or fire threatens them.",
              hi: "आपातकालीन लाइनों के लिए कॉल संक्षिप्त रखें। गंभीर गर्दन या रीढ़ की चोट वाले व्यक्ति को तुरंत आग/गिरने का खतरा न हो तो न हिलाएँ।",
              te: "అత్యవసర లైన్ల కోసం కాల్స్ క్లుప్తంగా ఉంచండి. అగ్ని లేదా కూలిపోయే ప్రమాదం లేకపోతే మెడ/వెన్నెముక గాయపడిన వారిని కదపకండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never re-enter visibly cracked, leaning, or structurally damaged buildings until qualified engineers declare them safe.",
            hi: "दीवारों में बड़ी दरारों या झुकी हुई इमारतों में बिना इंजीनियर जाँच के वापस न जाएँ।",
            te: "పెద్ద పగుళ్లు లేదా వంగిన గోడలు ఉన్న భవనాల్లోకి ఇంజనీర్ల తనిఖీ లేకుండా ఎప్పుడూ తిరిగి వెళ్లకండి.",
          },
        ],
        vulnerableCare: {
          en: "Support elderly and mobility-impaired members gently down unlit stairs using sturdy handrails, and check children for shock, breathing trouble, or hidden scrapes.",
          hi: "बुजुर्गों व दिव्यांगजनों को सीढ़ियों से धीरे व सहारे के साथ नीचे लाएँ और बच्चों में घबराहट, चोट या साँस की तकलीफ़ की जाँच करें।",
          te: "వృద్ధులు మరియు కదలలేని వారిని మెట్ల మీద నెమ్మదిగా సహాయంతో కిందకు తీసుకొచ్చి, పిల్లలకు గాయాలు లేదా భయం ఉందో చూడండి.",
        },
      },
    },
  },
  {
    id: "extreme-heat",
    icon: "extreme-heat",
    title: {
      en: "Extreme Heat",
      hi: "भीषण गर्मी / लू",
      te: "తీవ్రమైన ఎండలు / వడగాల్పులు",
    },
    shortSubtitle: {
      en: "Heatwave hydration, peak-sun avoidance, and heatstroke emergency signs.",
      hi: "लू से बचाव, पानी/ORS की मात्रा और हीटस्ट्रोक के खतरे की पहचान।",
      te: "వడదెబ్బ నివారణ, నీరు/ORS తీసుకోవడం మరియు వడదెబ్బ లక్షణాల గుర్తింపు.",
    },
    localContextHint: {
      en: "Critical during summer dry spells, heat alerts, and midday outdoor exposure.",
      hi: "गर्मियों की लू, सूखे और दोपहर में बाहर काम करने के दौरान अत्यंत महत्वपूर्ण।",
      te: "వేసవి వడగాల్పులు, కరువు మరియు మధ్యాహ్నం బయట పనిచేసే సమయాల్లో ఇది అత్యంత ముఖ్యం.",
    },
    stages: {
      before: {
        stage: "before",
        summary: {
          en: "Stock drinking water and ORS packets, shade sunlit windows, and schedule hard work outside midday hours.",
          hi: "पीने का पानी व ORS पैकेट तैयार रखें, खिड़कियों पर छाया करें और भारी काम सुबह या शाम के ठंडे समय में रखें।",
          te: "త్రాగునీరు మరియు ORS ప్యాకెట్లు సిద్ధం చేసి, కిటికీలకు నీడ కల్పించి, బయట పనులను ఉదయం లేదా సాయంత్రానికి మార్చుకోండి.",
        },
        actions: [
          {
            id: "heat-b1",
            title: {
              en: "Prepare safe water, ORS, and breathable cotton clothing",
              hi: "साफ पानी, ORS और हल्के सूती कपड़े तैयार रखें",
              te: "శుభ్రమైన నీరు, ORS మరియు తేలికపాటి కాటన్ దుస్తులు సిద్ధం చేయండి",
            },
            description: {
              en: "Keep oral rehydration salts (ORS), earthen pot/cool water, wide-brim hats or umbrellas, and damp cloths ready ahead of peak heat days.",
              hi: "गर्मी बढ़ने से पहले ORS घोल, ठंडा पीने का पानी, छाता/टोपी और गीला तौलिया घर में रखें।",
              te: "ఎండలు పెరగకముందే ORS ప్యాకెట్లు, చల్లని నీరు, గొడుగు/టోపీ మరియు తడి గుడ్డను సిద్ధంగా ఉంచండి.",
            },
          },
          {
            id: "heat-b2",
            title: {
              en: "Cool your living spaces passively",
              hi: "घर के कमरों को बिना बिजली के भी ठंडा रखने के उपाय करें",
              te: "ఇంటి గదులను సహజంగా చల్లగా ఉంచే ఏర్పాట్లు చేయండి",
            },
            description: {
              en: "Cover sunlit western/southern windows with curtains, cardboard, or damp khus/jute mats during midday, and open windows during cooler nights.",
              hi: "दोपहर में धूप वाली खिड़कियों पर मोटे पर्दे या गीली खस/जूट की चटाई लगाएँ और रात में ठंडी हवा के लिए खिड़कियाँ खोलें।",
              te: "మధ్యాహ్నం ఎండ తగిలే కిటికీలకు మందపాటి తెరలు లేదా తడి గోనె పట్టాలు వేసి, రాత్రిపూట చల్లగాలి కోసం కిటికీలు తెరవండి.",
            },
          },
          {
            id: "heat-b3",
            title: {
              en: "Shift outdoor labour and travel away from midday",
              hi: "बाहरी मेहनत और यात्रा दोपहर के समय से हटाकर सुबह-शाम करें",
              te: "బయట శ్రమ పనులు మరియు ప్రయాణాలను మధ్యాహ్నం కాకుండా ఉదయం/సాయంత్రానికి మార్చండి",
            },
            description: {
              en: "Plan farming, construction, errands, and school/market trips before 11 AM or after 4 PM whenever possible.",
              hi: "खेती, निर्माण कार्य या बाज़ार के काम यथासंभव सुबह 11 बजे से पहले या शाम 4 बजे के बाद करें।",
              te: "వ్యవసాయం, నిర్మాణ పనులు లేదా మార్కెట్ పనులను వీలైనంత వరకు ఉదయం 11 గంటల లోపు లేదా సాయంత్రం 4 తర్వాత పూర్తి చేయండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not leave water storage containers empty before power or pump outages during severe heat waves.",
            hi: "भीषण गर्मी में बिजली कटौती की आशंका के बीच पानी के बर्तन खाली न छोड़ें।",
            te: "తీవ్రమైన ఎండల్లో విద్యుత్ కోతల సమయంలో నీటి నిల్వలు ఖాళీగా ఉంచకండి.",
          },
        ],
        vulnerableCare: {
          en: "Check twice daily on elderly relatives living alone, infants, pregnant women, outdoor workers, and anyone taking blood-pressure, diabetes, or mental-health medicines that increase heat sensitivity.",
          hi: "अकेले रहने वाले बुजुर्गों, शिशुओं, गर्भवती महिलाओं, श्रमिकों और नियमित दवा खाने वाले मरीजों का दिन में दो बार हाल पूछें।",
          te: "ఒంటరిగా ఉండే వృద్ధులు, శిశువులు, గర్భిణులు, బయట పనిచేసే కార్మికులు మరియు దీర్ఘకాలిక మందులు వాడే వారిని రోజుకు రెండుసార్లు పర్యవేక్షించండి.",
        },
      },
      during: {
        stage: "during",
        summary: {
          en: "Stay shaded during peak sun, hydrate regularly, and treat heatstroke signs (confusion or collapse) immediately.",
          hi: "तेज़ धूप में छाया में रहें, नियमित पानी/ORS पिएँ और चक्कर या बेहोशी दिखते ही तुरंत ठंडा करके चिकित्सा मदद लें।",
          te: "మధ్యాహ్నం ఎండలో నీడలో ఉండండి, తరచుగా నీరు/ORS తాగండి మరియు తలతిరగడం లేదా స్పృహ తప్పడం కనిపిస్తే వెంటనే చల్లబరిచి వైద్య సహాయం పొందండి.",
        },
        actions: [
          {
            id: "heat-d1",
            title: {
              en: "Avoid direct midday sun and drink safe fluids often",
              hi: "दोपहर की सीधी धूप से बचें और प्यास लगने से पहले पानी पिएँ",
              te: "మధ్యాహ్నం నేరుగా ఎండలో తిరగకండి మరియు దాహం వేయకముందే నీరు తాగండి",
            },
            description: {
              en: "Stay indoors or in shade between roughly 11 AM and 4 PM. Drink plain water, ORS, salted buttermilk, or lemon water frequently.",
              hi: "लगभग सुबह 11 से शाम 4 बजे तक छाया में रहें। सादा पानी, ORS, छाछ या नींबू पानी लगातार थोड़ी-थोड़ी मात्रा में लेते रहें।",
              te: "ఉదయం 11 నుండి సాయంత్రం 4 వరకు నీడలో ఉండండి. శుభ్రమైన నీరు, ORS, మజ్జిగ లేదా నిమ్మరసం తరచుగా తాగండి.",
            },
          },
          {
            id: "heat-d2",
            title: {
              en: "Recognize heatstroke danger signs immediately",
              hi: "हीटस्ट्रोक के खतरे के संकेतों को तुरंत पहचानें",
              te: "వడదెబ్బ (హీట్‌స్ట్రోక్) ప్రమాద సంకేతాలను వెంటనే గుర్తించండి",
            },
            description: {
              en: "High body warmth, hot dry or flushed skin, confusion, slurred speech, vomiting, headache, or fainting indicate a medical emergency.",
              hi: "तेज़ बुखार जैसा शरीर गर्म होना, लाल सूखी त्वचा, भ्रम, लड़खड़ाती बोली, उल्टी, सिरदर्द या बेहोशी गंभीर चिकित्सा आपातकाल है।",
              te: "శరీరం విపరీతంగా వేడెక్కడం, పొడి చర్మం, గందరగోళం, మాట తడబడటం, వాంతులు, తలనొప్పి లేదా స్పృహ తప్పడం అత్యవసర వైద్య పరిస్థితికి సంకేతం.",
            },
          },
          {
            id: "heat-d3",
            title: {
              en: "Cool first and summon medical help (108 / 112)",
              hi: "तुरंत शरीर ठंडा करें और 108 / 112 पर मदद बुलाएँ",
              te: "ముందుగా శరీరాన్ని చల్లబరిచి 108 / 112 కు వైద్య సహాయం కోసం కాల్ చేయండి",
            },
            description: {
              en: "Move affected person to shade, loosen outer clothes, sponge neck, armpits, and groin with cool water, fan continuously, and seek 108/112 if signal allows.",
              hi: "प्रभावित व्यक्ति को छाया में लिटाएँ, कपड़े ढीले करें, गर्दन व शरीर पर ठंडे पानी की पट्टी व हवा करें और नेटवर्क मिलने पर 108/112 से एम्बुलेंस बुलाएँ।",
              te: "బాధితుడిని నీడలోకి తీసుకెళ్లి, బట్టలు వదులు చేసి, మెడ, చంకలపై చల్లటి నీటితో తుడిచి గాలి వేస్తూ, సిగ్నల్ ఉంటే 108/112 కు కాల్ చేయండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never leave children, elderly persons, or pets inside a parked vehicle even for a few minutes—temperatures turn lethal rapidly.",
            hi: "बच्चों, बुजुर्गों या पालतू जानवरों को खड़ी गाड़ी के अंदर कुछ मिनट के लिए भी कभी अकेला न छोड़ें।",
            te: "ఆగిన వాహనంలో పిల్లలు, వృద్ధులు లేదా పెంపుడు జంతువులను కొన్ని నిమిషాలు కూడా ఒంటరిగా ఉంచకండి—లోపల వేడి ప్రాణాంతకం కావచ్చు.",
          },
          {
            en: "Do not force water into an unconscious or vomiting person—cool the outside body and get urgent medical care.",
            hi: "बेहोश या उल्टी कर रहे व्यक्ति के मुँह में ज़बरदस्ती पानी न डालें—बाहर से ठंडा करें और तुरंत अस्पताल ले जाएँ।",
            te: "స్పృహ లేని లేదా వాంతులు చేసుకుంటున్న వ్యక్తికి బలవంతంగా నీరు తాగించకండి—శరీరాన్ని బయట నుండి చల్లబరిచి వెంటనే ఆసుపత్రికి తీసుకెళ్లండి.",
          },
        ],
        vulnerableCare: {
          en: "Keep infants dressed lightly in shaded rooms, wet-sponge elderly relatives gently during afternoon peaks, and carry extra shaded water during hospital or medicine trips.",
          hi: "शिशुओं को हल्के सूती कपड़ों में छाया में रखें, बुजुर्गों को दोपहर में ठंडी पट्टी से राहत दें और दवा लेने बाहर जाने पर पानी साथ रखें।",
          te: "శిశువులకు తేలికపాటి బట్టలు వేసి నీడలో ఉంచండి, వృద్ధులను మధ్యాహ్నం చల్లటి తడి గుడ్డతో తుడవండి మరియు బయటకు వెళ్లేటప్పుడు నీరు వెంట తీసుకెళ్లండి.",
        },
      },
      after: {
        stage: "after",
        summary: {
          en: "Continue evening rehydration, discard spoiled unrefrigerated food, and check vulnerable households.",
          hi: "शाम को भी पानी व ORS जारी रखें, बिना फ्रिज के खराब हुआ भोजन न खाएँ और बुजुर्गों का हाल जानें।",
          te: "సాయంత్రం కూడా నీరు, ORS కొనసాగించండి; చెడిపోయిన ఆహారాన్ని పారవేయండి మరియు వృద్ధుల ఆరోగ్యాన్ని గమనించండి.",
        },
        actions: [
          {
            id: "heat-a1",
            title: {
              en: "Rehydrate steadily after hot afternoons",
              hi: "तेज़ गर्मी के बाद शाम को भी लगातार तरल पदार्थ लें",
              te: "ఎండ వేడి తగ్గిన తర్వాత కూడా తగినంత నీరు, ద్రవాలు తీసుకోండి",
            },
            description: {
              en: "Replenish lost fluids and salts with ORS, clean water, or home fluids; avoid alcohol or very sugary caffeinated drinks.",
              hi: "शरीर में पानी व नमक की कमी ORS और साफ पानी से पूरी करें; अत्यधिक मीठे या अल्कोहल युक्त पेय से बचें।",
              te: "శరీరంలో తగ్గిన నీరు మరియు లవణాలను ORS, శుభ్రమైన నీటితో భర్తీ చేయండి; అతిగా చక్కెర లేదా మద్యం పానీయాలకు దూరంగా ఉండండి.",
            },
          },
          {
            id: "heat-a2",
            title: {
              en: "Watch for summer food spoilage during power cuts",
              hi: "बिजली कटौती के दौरान खराब हुए भोजन की जाँच करें",
              te: "విద్యుత్ కోతల సమయంలో ఆహారం చెడిపోయిందేమో తనిఖీ చేయండి",
            },
            description: {
              en: "Throw away cooked food, milk, or perishables kept unrefrigerated in high heat to prevent severe stomach infection.",
              hi: "गर्मी में बिना ठंडक के लंबे समय तक रखा दूध या पका भोजन न खाएँ ताकि पेट के संक्रमण से बचा जा सके।",
              te: "ఎండ వేడిలో ఫ్రిజ్ లేకుండా ఎక్కువ సేపు ఉన్న పాలు లేదా వండిన ఆహారాన్ని తినకండి.",
            },
          },
          {
            id: "heat-a3",
            title: {
              en: "Monitor heat recovery and visit health centres early",
              hi: "शारीरिक कमजोरी पर ध्यान दें और ज़रूरत पर स्वास्थ्य केंद्र जाएँ",
              te: "నీరసం కొనసాగితే వెంటనే ప్రాథమిక ఆరోగ్య కేంద్రానికి వెళ్లండి",
            },
            description: {
              en: "Seek clinic checkups if dizziness, dark low urine, muscle cramps, or persistent tiredness lasts into the evening.",
              hi: "शाम तक चक्कर, कम व गहरा पेशाब, मांसपेशियों में ऐंठन या अधिक थकान बनी रहे तो नजदीकी क्लिनिक दिखाएँ।",
              te: "సాయంత్రం వరకు తలతిరగడం, మూత్రం తగ్గడం, కండరాల నొప్పి లేదా నీరసం కొనసాగితే డాక్టర్‌ను సంప్రదించండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not jump straight into heavy physical work during humid evenings before body temperature settles.",
            hi: "उमस भरी शाम में शरीर का तापमान सामान्य होने से पहले तुरंत भारी श्रम शुरू न करें।",
            te: "ఉక్కపోతగా ఉండే సాయంత్రం సమయంలో శరీర వేడి తగ్గకముందే వెంటనే కఠినమైన పనులు చేయకండి.",
          },
        ],
        vulnerableCare: {
          en: "Verify that elderly neighbours, outdoor workers, and children have cooled down, hydrated properly, and taken evening doses safely.",
          hi: "सुनिश्चित करें कि बुजुर्ग पड़ोसी, श्रमिक और बच्चे पर्याप्त पानी पीकर ठंडे स्थान पर आराम कर रहे हैं।",
          te: "వృద్ధులు, కూలీలు మరియు పిల్లలు తగినంత నీరు త్రాగి చల్లని వాతావరణంలో విశ్రాంతి తీసుకుంటున్నారో లేదో పరిశీలించండి.",
        },
      },
    },
  },
  {
    id: "lightning",
    icon: "lightning",
    title: {
      en: "Lightning and Thunderstorms",
      hi: "आकाशीय बिजली और गरज-चमक वाले तूफ़ान",
      te: "పిడుగులు మరియు ఉరుములతో కూడిన వర్షాలు",
    },
    shortSubtitle: {
      en: "30-minute indoor shelter rule, avoiding open fields/trees, and safe first aid.",
      hi: "गरज सुनते ही पक्के भवन में शरण, खुले मैदान/पेड़ों से बचाव और सुरक्षित प्राथमिक मदद।",
      te: "ఉరుము వినిపించిన వెంటనే పక్కా భవనంలోకి వెళ్లడం, చెట్లకు దూరంగా ఉండటం మరియు ప్రథమ చికిత్స.",
    },
    localContextHint: {
      en: "Vital during pre-monsoon squalls, convective storms, and open agricultural work.",
      hi: "प्री-मॉनसून आंधी-बारिश और खेतों में काम के दौरान जीवनरक्षक सावधानियाँ।",
      te: "రుతుపవనాల ముందు ఉరుములతో కూడిన గాలులు మరియు వ్యవసాయ పనుల సమయంలో ఇది ప్రాణాధారం.",
    },
    stages: {
      before: {
        stage: "before",
        summary: {
          en: "Watch darkening skies and storm alerts before heading into open fields, ponds, or rooftops.",
          hi: "खुले खेतों, तालाबों या छतों पर जाने से पहले काले बादलों व मौसम चेतावनी पर ध्यान दें।",
          te: "బహిరంగ పొలాలు, చెరువులు లేదా డాబాలపైకి వెళ్లే ముందు నల్లని మేఘాలు మరియు వాతావరణ హెచ్చరికలను గమనించండి.",
        },
        actions: [
          {
            id: "lt-b1",
            title: {
              en: "Plan safe indoor shelters near work or fields",
              hi: "खेत या कार्यस्थल के पास सुरक्षित पक्का आश्रय पहचानें",
              te: "పని ప్రదేశం లేదా పొలం దగ్గర సురక్షిత పక్కా భవనాన్ని గుర్తించండి",
            },
            description: {
              en: "Identify an enclosed concrete building or a hard-top metal-roof closed vehicle nearby before working outdoors—open huts offer no lightning protection.",
              hi: "बाहर काम करने से पहले आसपास कोई बंद पक्की इमारत या बंद धातु छत वाला वाहन देख लें—खुली झोपड़ी या टिन शेड बिजली से नहीं बचाता।",
              te: "బయట పని చేసే ముందు సమీపంలో మూసిన పక్కా భవనం లేదా పూర్తిగా మూసిన మెటల్-రూఫ్ కారును గుర్తించండి—ఓపెన్ షెడ్లు పిడుగుల నుండి రక్షించవు.",
            },
          },
          {
            id: "lt-b2",
            title: {
              en: "Pause outdoor tasks when thunder approaches",
              hi: "दूर से भी गरज सुनाई देते ही खुले में काम रोक दें",
              te: "ఉరుము శబ్దం వినిపించిన వెంటనే బయట పనులు ఆపివేయండి",
            },
            description: {
              en: "Lightning can strike kilometres ahead of falling rain. Follow the simple rule: when thunder roars, go indoors.",
              hi: "बारिश शुरू होने से कई किलोमीटर पहले भी बिजली गिर सकती है। नियम याद रखें: गरज सुनाई दे तो तुरंत अंदर जाएँ।",
              te: "వర్షం పడకముందే కిలోమీటర్ల దూరంలో పిడుగు పడవచ్చు. ఉరుము వినిపిస్తే వెంటనే లోపలికి వెళ్లాలి.",
            },
          },
          {
            id: "lt-b3",
            title: {
              en: "Unplug sensitive electronics ahead of approaching storms",
              hi: "तूफ़ान आने से पहले बिजली के संवेदनशील उपकरण अनप्लग करें",
              te: "తుఫాను రాకముందే విద్యుత్ పరికరాల ప్లగ్‌లను తీసివేయండి",
            },
            description: {
              en: "Disconnect TV cables, routers, and chargers before lightning arrives overhead, and keep a battery torch handy.",
              hi: "बिजली सिर के ऊपर पहुँचने से पहले ही टीवी केबल, राउटर व चार्जर निकाल दें और बैटरी टॉर्च तैयार रखें।",
              te: "పిడుగులు దగ్గరపడకముందే టీవీ కేబుల్స్, రౌటర్లు మరియు ఛార్జర్లను తీసివేసి టార్చ్ అందుబాటులో ఉంచండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Do not assume clear skies overhead mean safety if dark thunderclouds or distant rumbling appear nearby.",
            hi: "पास में काले बादल या दूर गड़गड़ाहट होने पर सिर के ऊपर आसमान साफ देखकर जोखिम न लें।",
            te: "చుట్టుపక్కల నల్లని మేఘాలు లేదా దూరపు ఉరుములు ఉంటే తలపైన ఆకాశం శుభ్రంగా ఉందని అశ్రద్ధ చేయకండి.",
          },
        ],
        vulnerableCare: {
          en: "Bring children playing outdoors, cattle herders, and elderly workers indoors early before wind gusts and thunder begin.",
          hi: "तेज़ हवा व गरज शुरू होने से पहले ही बाहर खेलते बच्चों, पशुपालकों और बुजुर्ग श्रमिकों को अंदर बुला लें।",
          te: "గాలులు, ఉరుములు ప్రారంభం కాకముందే బయట ఆడుకునే పిల్లలు, పశువుల కాపరులు మరియు వృద్ధ కార్మికులను లోపలికి తీసుకురండి.",
        },
      },
      during: {
        stage: "during",
        summary: {
          en: "Get inside an enclosed building or metal-top car immediately; stay off open ground, water, and tall trees.",
          hi: "तुरंत बंद पक्की इमारत या कार के अंदर जाएँ; खुले मैदान, पानी और अकेले पेड़ों से बिल्कुल दूर रहें।",
          te: "వెంటనే మూసిన భవనం లేదా కారులోకి వెళ్లండి; బహిరంగ మైదానాలు, నీరు మరియు ఒంటరి చెట్లకు దూరంగా ఉండండి.",
        },
        actions: [
          {
            id: "lt-d1",
            title: {
              en: "Seek enclosed building or closed hard-top vehicle shelter",
              hi: "बंद पक्की इमारत या बंद छत वाले वाहन में शरण लें",
              te: "మూసిన పక్కా భవనం లేదా మూసిన కారులో ఆశ్రయం పొందండి",
            },
            description: {
              en: "Inside a closed car, roll windows fully up and keep hands in your lap without touching metal door frames or radio cords.",
              hi: "कार के अंदर सभी शीशे बंद रखें और धातु के फ्रेम या तारों को न छुएँ।",
              te: "కారులో కిటికీలు పూర్తిగా మూసి, లోహపు భాగాలు లేదా వైర్లను తాకకుండా చేతులు ఒడిలో పెట్టుకోండి.",
            },
          },
          {
            id: "lt-d2",
            title: {
              en: "Indoors: avoid water pipes, wired phones, and plugged gear",
              hi: "घर के अंदर नल, लैंडलाइन फ़ोन और प्लग लगे उपकरणों से दूर रहें",
              te: "ఇంట్లో ఉన్నప్పుడు నీటి పైపులు, వైర్ ఫోన్లు మరియు ప్లగ్ చేసిన పరికరాలకు దూరంగా ఉండండి",
            },
            description: {
              en: "Do not shower, wash utensils, touch metal windows, or hold charging phones while thunder is overhead; lightning travels along wiring and plumbing.",
              hi: "गरज-चमक के दौरान नहाने, बर्तन धोने, धातु की खिड़की छूने या चार्ज होते फ़ोन का उपयोग करने से बचें क्योंकि बिजली तारों व पाइपों से आ सकती है।",
              te: "ఉరుములు మెరుస్తున్నప్పుడు స్నానం చేయడం, లోహపు కిటికీలు తాకడం లేదా ఛార్జింగ్‌లో ఉన్న ఫోన్ వాడటం చేయకండి—కరెంట్ పైపులు, వైర్ల ద్వారా రావచ్చు.",
            },
          },
          {
            id: "lt-d3",
            title: {
              en: "If caught outdoors with zero shelter, drop metal tools and stay low",
              hi: "यदि खुले में कोई आश्रय न मिले तो धातु के औज़ार दूर रखकर नीचे झुकें",
              te: "బయట ఎటువంటి ఆశ్రయం లేకపోతే లోహపు పనిముట్లను పక్కన పెట్టి కిందకు వంగండి",
            },
            description: {
              en: "Stay away from ponds, wet fields, fences, and isolated trees; crouch low on the balls of your feet with feet together rather than lying flat on wet ground.",
              hi: "तालाब, बिजली के तार, बाड़ और अकेले पेड़ से दूर हटें; गीली ज़मीन पर सीधे लेटने के बजाय पैर मिलाकर पंजों के बल नीचे उकड़ूँ झुकें।",
              te: "చెరువులు, కంచెలు, ఒంటరి చెట్లకు దూరంగా ఉండి, నేలపై పడుకోకుండా కాళ్లు దగ్గరగా పెట్టి పాదాల మునివేళ్లపై తక్కువ ఎత్తులో కూర్చోండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never stand under an isolated tall tree, open tin farm shed, mobile tower, metallic umbrella, or on rooftops during thunder.",
            hi: "गरज के दौरान अकेले ऊँचे पेड़, खुले टिन शेड, टावर, धातु की छतरी या घर की छत पर कभी न खड़े हों।",
            te: "ఉరుముల సమయంలో ఒంటరి ఎత్తైన చెట్టు కింద, ఓపెన్ రేకుల షెడ్లు, టవర్లు, లోహపు గొడుగు లేదా ఇంటి డాబాపై ఎప్పుడూ ఉండకండి.",
          },
          {
            en: "Stay out of rivers, ponds, boats, and bicycles until the storm passes safely.",
            hi: "तूफ़ान थमने तक नदियों, तालाबों, नावों और साइकिल से तुरंत दूर हट जाएँ।",
            te: "తుఫాను తగ్గే వరకు నదులు, చెరువులు, పడవలు మరియు సైకిళ్ల నుండి దూరంగా ఉండండి.",
          },
        ],
        vulnerableCare: {
          en: "Keep children and elderly persons inside inner rooms away from metal window grills and balconies; contact 108/112 (if network is active) right away if anyone suffers shock or burns.",
          hi: "बच्चों व बुजुर्गों को धातु की ग्रिल वाली खिड़कियों व बालकनी से दूर अंदरूनी कमरे में रखें; किसी के झुलसने पर नेटवर्क होने पर तुरंत 108/112 पर कॉल करें।",
          te: "పిల్లలు మరియు వృద్ధులను ఇనుప గ్రిల్ కిటికీలు, బాల్కనీలకు దూరంగా లోపలి గదిలో ఉంచండి; ఎవరికైనా పిడుగు తాకితే సిగ్నల్ ఉంటే వెంటనే 108/112 కు కాల్ చేయండి.",
        },
      },
      after: {
        stage: "after",
        summary: {
          en: "Wait 30 minutes after the last thunder before resuming outdoor tasks; lightning victims are safe to touch immediately for first aid.",
          hi: "अंतिम गरज के 30 मिनट बाद तक अंदर रहें; बिजली गिरने से घायल व्यक्ति को तुरंत छूकर प्राथमिक उपचार देना पूरी तरह सुरक्षित है।",
          te: "చివరి ఉరుము తర్వాత కనీసం 30 నిమిషాల పాటు లోపలే ఉండండి; పిడుగు బాధితుడిని తాకి ప్రథమ చికిత్స అందించడం పూర్తిగా సురక్షితం.",
        },
        actions: [
          {
            id: "lt-a1",
            title: {
              en: "Follow the 30-minute wait rule",
              hi: "आखिरी गरज के बाद 30 मिनट प्रतीक्षा करें",
              te: "చివరి ఉరుము తర్వాత 30 నిమిషాలు వేచి ఉండండి",
            },
            description: {
              en: "Many lightning strikes occur from trailing clouds after rain stops. Wait 30 minutes after the last thunder before returning to fields or rooftops.",
              hi: "बारिश रुकने के बाद भी पिछले बादलों से बिजली गिर सकती है, इसलिए आखिरी गरज के 30 मिनट बाद ही बाहर निकलें।",
              te: "వర్షం ఆగిన తర్వాత కూడా వెనుక ఉన్న మేఘాల నుండి పిడుగు పడవచ్చు కాబట్టి చివరి ఉరుము తర్వాత 30 నిమిషాలు ఆగి బయటకు రండి.",
            },
          },
          {
            id: "lt-a2",
            title: {
              en: "Help lightning victims immediately without fear",
              hi: "बिजली से आहत व्यक्ति की बिना डर तुरंत मदद करें",
              te: "పిడుగు బాధితులకు భయపడకుండా వెంటనే సహాయం చేయండి",
            },
            description: {
              en: "A person struck by lightning holds no electrical charge—it is safe to touch them right away, check breathing, give CPR if trained, and arrange urgent medical care (108 / 112).",
              hi: "आकाशीय बिजली लगने पर शरीर में कोई करंट नहीं रहता—उन्हें तुरंत छूकर साँस जाँचें, प्रशिक्षित होने पर CPR दें और 108/112 से अस्पताल पहुँचाएँ।",
              te: "పిడుగు తగిలిన వ్యక్తి శరీరంలో విద్యుత్ మిగిలి ఉండదు—వెంటనే వారిని తాకి శ్వాస పరిశీలించి, తెలిస్తే CPR చేసి 108 / 112 ద్వారా వైద్య సహాయం అందించండి.",
            },
          },
          {
            id: "lt-a3",
            title: {
              en: "Watch for downed wires and broken trees",
              hi: "टूटे बिजली तारों और गिरी टहनियों से सावधान रहें",
              te: "తెగిన విద్యుత్ తీగలు మరియు పడిన కొమ్మల పట్ల అప్రమత్తంగా ఉండండి",
            },
            description: {
              en: "Inspect yards safely in good light, avoid puddles near electric poles, and report snapped wires to local electricity crews.",
              hi: "रोशनी में सावधानी से आसपास जाँच करें, खंभों के पास पानी से दूर रहें और टूटे तारों की सूचना बिजली विभाग को दें।",
              te: "వెలుతురులో జాగ్రత్తగా పరిశీలించి, స్తంభాల దగ్గర ఉన్న నీటి నుండి దూరంగా ఉంటూ తెగిన తీగల గురించి విద్యుత్ సిబ్బందికి తెలపండి.",
            },
          },
        ],
        avoidWarnings: [
          {
            en: "Never delay helping a lightning-struck person out of mistaken fear of electric shock—every minute counts for breathing and heart recovery.",
            hi: "करंट लगने के गलत डर से बिजली से घायल व्यक्ति की मदद करने में एक पल की भी देरी न करें।",
            te: "కరెంట్ కొడుతుందనే అపోహతో పిడుగు బాధితుడికి సహాయం చేయడం ఆలస్యం చేయకండి—ప్రతి నిమిషం విలువైనది.",
          },
        ],
        vulnerableCare: {
          en: "Check children and elderly relatives for ear ringing, burn marks, dizziness, or shock, and seek clinical evaluation even if external injuries appear minor.",
          hi: "बच्चों व बुजुर्गों में कान में झनझनाहट, जलन, चक्कर या घबराहट की जाँच करें और बाहर से चोट कम दिखने पर भी डॉक्टर को दिखाएँ।",
          te: "పిల్లలు మరియు వృద్ధులలో చెవి గింగురుమనడం, కాలిన గుర్తులు, తలతిరగడం లేదా షాక్ ఉన్నాయో గమనించి బయటకు గాయం చిన్నదిగా కనిపించినా వైద్యుడికి చూపించండి.",
        },
      },
    },
  },
];

export function getAllHazardPlaybooks(language: Language): ResolvedHazardPlaybookSummary[] {
  return HAZARD_PLAYBOOKS.map((playbook) => ({
    id: playbook.id,
    icon: playbook.icon,
    title: resolveLocalizedText(playbook.title, language),
    shortSubtitle: resolveLocalizedText(playbook.shortSubtitle, language),
    localContextHint: resolveLocalizedText(playbook.localContextHint, language),
  }));
}

export function getPlaybookStage(
  playbook: ResolvedHazardPlaybook | null | undefined,
  stageId: string | null | undefined
): ResolvedPlaybookStage | null {
  if (!playbook) return null;
  const normalizedStage: PlaybookStageId = isPlaybookStageId(stageId) ? stageId : "before";
  return playbook.stages[normalizedStage] ?? playbook.stages.before ?? null;
}

export function getHazardPlaybook(
  hazardId: string | null | undefined,
  language: Language
): ResolvedHazardPlaybook | null {
  if (!isPlaybookHazardId(hazardId)) return null;
  const found = HAZARD_PLAYBOOKS.find((item) => item.id === hazardId);
  if (!found) return null;

  const resolveStage = (stageKey: PlaybookStageId): ResolvedPlaybookStage => {
    const rawStage = found.stages[stageKey];
    return {
      stage: rawStage.stage,
      summary: resolveLocalizedText(rawStage.summary, language),
      actions: Array.isArray(rawStage.actions)
        ? rawStage.actions.map((act) => ({
            id: act.id,
            title: resolveLocalizedText(act.title, language),
            description: resolveLocalizedText(act.description, language),
          }))
        : [],
      avoidWarnings: Array.isArray(rawStage.avoidWarnings)
        ? rawStage.avoidWarnings.map((item) => resolveLocalizedText(item, language))
        : [],
      vulnerableCare: resolveLocalizedText(rawStage.vulnerableCare, language),
    };
  };

  return {
    id: found.id,
    icon: found.icon,
    title: resolveLocalizedText(found.title, language),
    shortSubtitle: resolveLocalizedText(found.shortSubtitle, language),
    localContextHint: resolveLocalizedText(found.localContextHint, language),
    stages: {
      before: resolveStage("before"),
      during: resolveStage("during"),
      after: resolveStage("after"),
    },
  };
}

export function matchSummaryHazardsToPlaybooks(
  summary: CitizenSafetySummary | null | undefined
): PlaybookHazardId[] {
  if (!summary) return [];
  const matched = new Set<PlaybookHazardId>();

  for (const card of summary.localHazards) {
    const key = (card.hazardType || "").toUpperCase();
    if (
      key.includes("FLOOD") ||
      key === "EXTREME_RAINFALL" ||
      key === "RIVERBANK_EROSION"
    ) {
      matched.add("floods");
    } else if (key.includes("CYCLONE")) {
      matched.add("cyclones");
    } else if (key.includes("LANDSLIDE")) {
      matched.add("landslides");
    } else if (key.includes("SEISMIC") || key.includes("EARTHQUAKE")) {
      matched.add("earthquakes");
    } else if (key.includes("HEAT") || key === "DROUGHT") {
      matched.add("extreme-heat");
    } else if (key.includes("LIGHTNING") || key.includes("THUNDER")) {
      matched.add("lightning");
    }
  }

  if (summary.weather.temperatureC !== null && summary.weather.temperatureC >= 40) {
    matched.add("extreme-heat");
  }

  return Array.from(matched);
}
