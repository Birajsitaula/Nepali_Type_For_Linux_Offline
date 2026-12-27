// Guided typing lessons (adapted to Preeti, Unicode Traditional, Unicode Romanized, and English)
// plus Preeti vs Unicode Bridge Drills.

export const GUIDED_LESSONS = [
  {
    id: 'home-row',
    order: 1,
    title: 'Home Row',
    nepaliTitle: 'गृह पङ्क्ति (ASDFGHJKL;)',
    badge: 'Foundation',
    description: 'Build finger muscle memory on the center row without looking down.',
    nepaliWords: [
      'कम', 'मन', 'नमन', 'बस', 'सब', 'कसम', 'जम', 'जल', 'बल', 'पल',
      'काम', 'नाम', 'माम', 'साम', 'जाल', 'पाल', 'काल', 'मास', 'बास', 'पास',
      'किस', 'किन', 'बिन', 'सिन', 'पिन', 'कवि', 'रवि', 'बानी', 'पानी', 'नानी',
      'माली', 'काली', 'जाली', 'साली', 'नव', 'सवा', 'जवाफ', 'कमल', 'सफल', 'सबल'
    ],
    englishWords: [
      'as', 'all', 'ask', 'add', 'lad', 'sad', 'had', 'has', 'fall', 'hall',
      'glass', 'flash', 'slash', 'flask', 'half', 'dash', 'gash', 'lash', 'sash', 'ash',
      'glad', 'flag', 'slag', 'jag', 'lag', 'sag', 'bag', 'gag', 'ask', 'tasks',
      'salad', 'salsa', 'alaska', 'falls', 'halls', 'shall', 'small', 'class', 'glass', 'staff'
    ]
  },
  {
    id: 'top-row',
    order: 2,
    title: 'Top Row',
    nepaliTitle: 'माथिल्लो पङ्क्ति (QWERTYUIOP)',
    badge: 'Extension',
    description: 'Reach cleanly to top-row vowels, matras, and high-frequency consonants.',
    nepaliWords: [
      'नेपाल', 'सेवा', 'आयोग', 'पेश', 'देश', 'तेल', 'खेल', 'मेल', 'रेल', 'जेठ',
      'मित्र', 'पात्र', 'पुत्र', 'यात्रा', 'मात्रा', 'नेत्र', 'क्षेत्र', 'मन्त्र', 'तन्त्र', 'यन्त्र',
      'योग', 'भोग', 'रोग', 'लोग', 'सुख', 'दुख', 'फूल', 'मूल', 'धुलो', 'चुलो',
      'अतिथि', 'समिति', 'नीति', 'रीति', 'प्रीति', 'थप', 'तप', 'जप', 'यति', 'गति'
    ],
    englishWords: [
      'type', 'wire', 'quit', 'quiet', 'write', 'power', 'query', 'route', 'quite', 'tower',
      'equity', 'poetry', 'report', 'output', 'pretty', 'thirty', 'writer', 'triple', 'purity', 'worthy',
      'you', 'your', 'true', 'tree', 'free', 'peer', 'pier', 'tier', 'ripe', 'wipe',
      'root', 'port', 'sort', 'word', 'work', 'fork', 'port', 'type', 'euro', 'upper'
    ]
  },
  {
    id: 'bottom-row',
    order: 3,
    title: 'Bottom Row',
    nepaliTitle: 'तल्लो पङ्क्ति (ZXCVBNM,./)',
    badge: 'Full Alpha',
    description: 'Integrate bottom-row consonants, halant, danda (।), and full 3-row fluency.',
    nepaliWords: [
      'खबर', 'दमन', 'लहर', 'शहर', 'नहर', 'पहरा', 'बहन', 'असर', 'अमर', 'अवसर',
      'खर्च', 'चर्चा', 'दश', 'शत', 'हद', 'बल', 'फल', 'हल', 'सल', 'तल',
      'सरकार', 'दरबार', 'बजार', 'विचार', 'आधार', 'उधार', 'प्रहार', 'संस्कार', 'सञ्चार', 'विस्तार',
      'लेख।', 'देख।', 'बोल।', 'खोल।', 'रोक।', 'सोक।', 'काम', 'राम', 'श्याम', 'नाम।'
    ],
    englishWords: [
      'zero', 'zone', 'exam', 'next', 'text', 'menu', 'name', 'move', 'main', 'calm',
      'zinc', 'civic', 'mix', 'box', 'max', 'six', 'verb', 'comb', 'bomb', 'numb',
      'brave', 'crave', 'exact', 'index', 'inbox', 'civil', 'valid', 'value', 'above', 'cover',
      'never', 'seven', 'event', 'minor', 'bench', 'branch', 'machine', 'combine', 'number', 'member'
    ]
  },
  {
    id: 'numbers-symbols',
    order: 4,
    title: 'Numbers & Symbols',
    nepaliTitle: 'अङ्क र विराम चिन्ह (१–०, रु., वि.सं., ।)',
    badge: 'Precision',
    description: 'Master Nepali/English digits, Bikram Sambat dates, currency, decimals, and punctuation.',
    nepaliWords: [
      '१', '२', '३', '४', '५', '६', '७', '८', '९', '०',
      '२०८३', '२०८२', '२०८१', '२०८०', '१५', '२५', '५०', '१००', '२५०', '५००',
      'रु.', 'वि.सं.', 'प्र.नं.', '१,०००', '१५,०००', '२५,५००', '९५.५', '९९.८',
      '२०८३.०९.१२', '२०८३.०१.०१', '२०७२.०६.०३',
      'नेपाल,', 'काठमाडौं,', 'पोखरा।', 'ललितपुर।', 'भक्तपुर।', 'धन्यवाद।'
    ],
    englishWords: [
      '10', '25', '50', '100', '2026', '365', '99.5', '85%', '90%', '100%',
      '(a)', '(b)', '(1)', '(2)', '[ok]', 'email@gov.np', 'port:8080', 'v2.4.1',
      'budget:', 'total,', 'report.', 'verify?', 'check!', 'admin-01', 'user_id', 'C:/docs'
    ]
  },
  {
    id: 'half-letters',
    order: 5,
    title: 'Half-Letters (आधा अक्षर)',
    nepaliTitle: 'आधा अक्षर अभ्यास',
    badge: 'Core Skill',
    description: 'Build speed on half-consonants (Shift keys in Preeti vs halant \\ in Unicode Traditional).',
    nepaliWords: [
      'शब्द', 'कम्प्युटर', 'व्यवस्था', 'अभ्यास', 'मन्त्रालय', 'अध्यक्ष', 'तथ्य', 'सत्य', 'मुख्य', 'योग्य',
      'मध्य', 'विश्व', 'उच्च', 'नमस्ते', 'कल्याण', 'शक्ति', 'भक्ति', 'प्रत्येक', 'अन्य', 'पुस्तक',
      'दस्तावेज', 'हस्ताक्षर', 'प्रस्ताव', 'उपलब्ध', 'सम्बन्ध', 'सम्पत्ति', 'जिल्ला', 'सल्लाह', 'उल्लेख', 'प्रसिद्ध',
      'अवस्था', 'संस्था', 'समस्या', 'कल्पना', 'न्याय', 'त्याग', 'भविष्य', 'लक्ष्य', 'इच्छा', 'शिक्षक'
    ],
    englishWords: [
      'system', 'syntax', 'strict', 'script', 'access', 'accept', 'attach', 'effect', 'effort', 'office',
      'official', 'connect', 'collect', 'correct', 'current', 'address', 'process', 'success', 'account', 'support',
      'common', 'command', 'comment', 'commit', 'session', 'mission', 'pattern', 'written', 'letter', 'better'
    ]
  },
  {
    id: 'conjuncts',
    order: 6,
    title: 'Conjuncts & Special Glyphs',
    nepaliTitle: 'संयुक्त अक्षर (क्ष, त्र, ज्ञ, श्र, क्र, द्व, द्ध, ऋ, र्)',
    badge: 'Exam Critical',
    description: 'Master क्ष, त्र, ज्ञ, श्र, क्र, प्र, द्व, द्ध, द्य, त्त, ङ्क, ङ्ग, ट्र, ऋ, र् (रेफ), and ॐ.',
    nepaliWords: [
      'शिक्षा', 'क्षेत्र', 'क्षमता', 'परीक्षा', 'सुरक्षा', 'दक्षता', 'पत्र', 'मन्त्र', 'स्वतन्त्र', 'नियन्त्रण',
      'ज्ञान', 'विज्ञान', 'विज्ञप्ति', 'संज्ञान', 'श्री', 'श्रम', 'श्रमिक', 'प्रथम', 'प्रशासन', 'प्रविधि',
      'क्रम', 'विक्रम', 'प्रक्रिया', 'द्वारा', 'विद्वान', 'बुद्ध', 'सिद्धान्त', 'उद्धार', 'शुद्धता', 'विद्यार्थी',
      'उद्योग', 'उत्तर', 'पत्ता', 'सत्ता', 'अङ्क', 'सङ्घ', 'गङ्गा', 'मूल्याङ्कन', 'राष्ट्र', 'राष्ट्रिय',
      'ऋषि', 'कृषि', 'कृतज्ञ', 'धर्म', 'कर्म', 'पूर्व', 'ऊर्जा', 'सूर्य', 'पर्व', 'ॐ'
    ],
    englishWords: [
      'architecture', 'authentication', 'authorization', 'configuration', 'cryptography', 'cybersecurity',
      'documentation', 'infrastructure', 'implementation', 'initialization', 'jurisdiction', 'normalization',
      'optimization', 'specification', 'synchronization', 'troubleshooting', 'virtualization', 'vulnerability'
    ]
  },
  {
    id: 'loksewa-passages',
    order: 7,
    title: 'Lok Sewa Official Passages',
    nepaliTitle: 'लोक सेवा कार्यालय तथा संविधान अनुच्छेद',
    badge: 'Exam Sim',
    description: 'Practice full authentic Nepal Lok Sewa administrative, IT, and constitutional paragraphs.',
    isPassage: true,
    nepaliWords: [],
    englishWords: []
  }
];

export const BRIDGE_DRILLS = [
  {
    id: 'bridge-short-i',
    title: '1. Short-i (ि) Placement',
    ruleTitle: 'Preeti places `l` BEFORE the consonant cluster; Unicode Traditional places `l` AFTER.',
    ruleDetail: 'Example: `वि` is typed `l + j` in Preeti, but `j + l` in Unicode Traditional. For conjuncts like `क्ति`, Preeti puts `l` before the entire cluster (`lSt`), while Unicode puts `l` at the end (`s\\tl`).',
    items: [
      { word: 'विकास', note: 'वि = lj (Preeti) vs jl (Trad); स = ;' },
      { word: 'विधि', note: 'Both ि precede consonant in Preeti: ljlw vs jlw + l' },
      { word: 'मिति', note: 'Preeti: ldtl | Trad: dlTl -> dltl' },
      { word: 'नीति', note: 'Long ी uses Shift+L after consonant in BOTH layouts!' },
      { word: 'अधिकृत', note: 'ध + ि: Preeti l before w (clws[t) | Trad w before l (cwl{t)' },
      { word: 'सिफारिस', note: 'Preeti: l;kmfl/; | Trad: ;lKf/l;' },
      { word: 'लिपि', note: 'Preeti: lnlk | Trad: nlk + l -> nlkl' },
      { word: 'अतिथि', note: 'Preeti: cltly | Trad: ctlTl -> ctlyl' },
      { word: 'शक्ति', note: 'Cluster क्ति: Preeti l before S+t (zlSt) | Trad s+\\+t+l' },
      { word: 'स्थिति', note: 'Cluster स्थि: Preeti l before :+y (l:ylt) | Trad ;+\\+y+l+t+l' }
    ]
  },
  {
    id: 'bridge-halant',
    title: '2. Half-Letters vs Halant (\\)',
    ruleTitle: 'Preeti uses Shift+letter for half forms; Unicode Traditional joins with Halant (\\).',
    ruleDetail: 'In Preeti, `D`=म्, `K`=प्, `A`=ब्, `G`=न्, `T`=त्, `:`=स्. In Unicode Traditional, Shift+letter maps to different symbols (`D`=ङ्ग, `K`=फ, `A`=आ!), so you type `base + \\` (`d\\`, `k\\`, `a\\`, `g\\`, `t\\`, `;\\`).',
    items: [
      { word: 'शब्द', note: 'Preeti: zAb (A=ब्) | Trad: za\\b (a+\\=ब्)' },
      { word: 'कम्प्युटर', note: 'Preeti: sDKo\'6/ | Trad: sd\\k\\o\'^/' },
      { word: 'व्यवस्था', note: 'Preeti: Joj:yf | Trad: j\\oj;\\yf' },
      { word: 'अभ्यास', note: 'Preeti: cEof; | Trad: ce\\of;' },
      { word: 'तथ्य', note: 'Preeti: tYo | Trad: ty\\o' },
      { word: 'मुख्य', note: 'Preeti: d\'Vo | Trad: d\'v\\o' },
      { word: 'योग्य', note: 'Preeti: of]Uo | Trad: oJu\\o (J=ो in Trad!)' },
      { word: 'नमस्ते', note: 'Preeti: gd:t] | Trad: gd;\\t]' },
      { word: 'मन्त्रालय', note: 'Preeti: dGqfno | Trad: dg\\qfno' },
      { word: 'अध्यक्ष', note: 'Preeti: cWoIf | Trad: cw\\oI' }
    ]
  },
  {
    id: 'bridge-reph-rakar',
    title: '3. Reph (र्) & Rakar (्र)',
    ruleTitle: 'Preeti types Reph `{` AFTER the target syllable; Unicode types `[` BEFORE.',
    ruleDetail: 'For `धर्म`, Preeti is `w d {` while Unicode Traditional is `w [ d`. For foot-ra (`्र`) like `प्र`, Preeti uses `k|` (`|` = Shift+\\), whereas Unicode joins `k + \\ + /` (`प + ् + र`).',
    items: [
      { word: 'धर्म', note: 'Preeti: wd{ | Trad: w[d' },
      { word: 'कर्म', note: 'Preeti: sd{ | Trad: s[d' },
      { word: 'पूर्व', note: 'Preeti: k"j{ | Trad: k"[j' },
      { word: 'विद्यार्थी', note: 'Preeti: ljBfyL{ | Trad: jlNfyL[ -> jlb\\of[yL' },
      { word: 'कार्य', note: 'Preeti: sfo{ | Trad: sf[o' },
      { word: 'प्रशासन', note: 'Preeti: k|zf;g | Trad: k\\/zf;g' },
      { word: 'प्रणाली', note: 'Preeti: k|0ffnL | Trad: k\\/)ffnL' },
      { word: 'चन्द्र', note: 'Preeti: rGb| | Trad: rg\\b\\/' },
      { word: 'क्रम', note: 'Preeti: qmd | Trad: s\\/d' },
      { word: 'राष्ट्र', note: 'Preeti: /fi6« | Trad: /fi^\\^\\/ (or ^\\&)' }
    ]
  },
  {
    id: 'bridge-vowels-digits',
    title: '4. Digits, Vowels & Signs',
    ruleTitle: 'Preeti puts digits on Shift+1..0 (`!..)`); Unicode Traditional puts digits on unshifted `1..0`.',
    ruleDetail: 'Also watch compound vowels: Preeti builds `आ=cf`, `ऊ=pm`, `ऐ=P]`, `ओ=cf]`, `औ=cf}`, whereas Unicode Traditional has single keys `आ=A`, `ई=@`, `ऊ=U`, `ऐ=E`, `ओ=_`, `औ=-`, `ं=|`.',
    items: [
      { word: '२०८३', note: 'Preeti: @)*# | Trad: 2083' },
      { word: '१५', note: 'Preeti: !% | Trad: 15' },
      { word: 'आयोग', note: 'Preeti: cfof]u | Trad: AoJ]u (J=ो in Trad!)' },
      { word: 'ऊर्जा', note: 'Preeti: pmhf{ | Trad: U[hf' },
      { word: 'इतिहास', note: 'Preeti: Oltxf; | Trad: Otlxf;' },
      { word: 'ऐतिहासिक', note: 'Preeti: P]ltxfl;s | Trad: Etlxfl;s -> Etlxf;ls' },
      { word: 'औपचारिक', note: 'Preeti: cf}krfl/s | Trad: -krf/ls' },
      { word: 'संविधान', note: 'Preeti: ;+ljwfg | Trad: ;|jlwfg (|=ं in Trad!)' },
      { word: 'आँखा', note: 'Preeti: cfFvf | Trad: AFvf' },
      { word: 'दुःख', note: 'Preeti: b\'Mv | Trad: b\'mv (m=ः in Trad!)' }
    ]
  },
  {
    id: 'bridge-exam-mix',
    title: '5. Lok Sewa Bridge Exam Mix',
    ruleTitle: 'High-frequency official phrases combining `ि`, halant, reph, rakar, and digits.',
    ruleDetail: 'Drill switching seamlessly between Preeti legacy rules and modern Unicode Traditional logic.',
    items: [
      { word: 'नेपाल सरकार', note: 'Essential official header' },
      { word: 'लोक सेवा आयोग', note: 'Watch `ो` (`f]` in Preeti vs `J` in Trad)' },
      { word: 'विद्युतीय सुशासन', note: 'Watch `वि` (`lj` vs `jl`) & `द्य` (`B` vs `N`)' },
      { word: 'प्रशासनिक प्रतिवेदन', note: 'Watch `प्र` (`k|` vs `k\\/`) & `ति` (`lt` vs `tl`)' },
      { word: 'संविधान २०७२', note: 'Watch `ं` (`+` vs `|`) & digits (`@)&@` vs `2072`)' },
      { word: 'कम्प्युटर अपरेटर', note: 'Watch half-consonants (`D/K` vs `d\\/k\\`) & `ट` (`6` vs `^`)' }
    ]
  }
];
