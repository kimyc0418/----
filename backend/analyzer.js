/**
 * Korean Text Analyzer for Spelling, Slang, and Formality Mismatch.
 */

const SPELLING_RULES = [
  { pattern: /어의없/g, replacement: '어이없', message: "'어의없다'는 잘못된 표현입니다. '어이없다'가 올바른 표기입니다.", type: 'spelling' },
  { pattern: /됬/g, replacement: '됐', message: "'됬'은 '됐'의 잘못된 표기입니다. '됐'으로 수정하세요.", type: 'spelling' },
  { pattern: /안되나요/g, replacement: '안 되나요', message: "'안되다'의 부정형인 '안 되다'는 띄어 써야 합니다.", type: 'spelling' },
  { pattern: /않하고/g, replacement: '안 하고', message: "'않하다'는 잘못된 표현이며, '안 하다'가 맞습니다.", type: 'spelling' },
  { pattern: /바램/g, replacement: '바람', message: "'바라다'의 명사형은 '바람'입니다. ('바램'은 색이 바래다 할 때 사용)", type: 'spelling' },
  { pattern: /문안하다/g, replacement: '무난하다', message: "별 다른 어려움이 없다는 뜻은 '무난(無難)하다'가 맞습니다. ('문안'은 안부를 묻는 뜻)", type: 'spelling' },
  { pattern: /구지/g, replacement: '굳이', message: "발음은 [구지]로 나지만 표기는 '굳이'가 맞습니다.", type: 'spelling' },
  { pattern: /일부로/g, replacement: '일부러', message: "'일부러'가 올바른 표기입니다.", type: 'spelling' },
  { pattern: /어떡게/g, replacement: '어떻게', message: "'어떡게'는 잘못된 표현입니다. '어떻게'가 올바른 표기입니다.", type: 'spelling' },
  { pattern: /몇일/g, replacement: '며칠', message: "어원과 관계없이 항상 '며칠'로 적습니다.", type: 'spelling' },
  { pattern: /금새/g, replacement: '금세', message: "'금시에'의 줄임말로 '금세'가 맞습니다.", type: 'spelling' },
  { pattern: /희안하다/g, replacement: '희한하다', message: "'드물고 신기하다'는 뜻의 형용사는 '희한(稀罕)하다'가 맞습니다.", type: 'spelling' },
  { pattern: /설레임/g, replacement: '설렘', message: "'설레다'의 명사형은 '설렘'이 올바릅니다.", type: 'spelling' },
];

const SLANG_RULES = [
  { pattern: /존나/g, replacement: '매우', message: "비속어 '존나'는 정중한 소통에 부적절합니다. '매우' 또는 '정말'로 대체하세요.", type: 'slang' },
  { pattern: /지랄/g, replacement: '어려움', message: "비속어 사용이 감지되었습니다. 정중한 단어로 순화해 주세요.", type: 'slang' },
  { pattern: /개소리/g, replacement: '의견', message: "비속어 사용이 감지되었습니다. 정중한 단어로 순화해 주세요.", type: 'slang' },
  { pattern: /새끼/g, replacement: '분', message: "상대를 비하하는 욕설이 포함되어 있습니다.", type: 'slang' },
  { pattern: /엠창/g, replacement: '정말로', message: "부적절한 비속어가 감지되었습니다.", type: 'slang' },
  { pattern: /렬루/g, replacement: '진짜로', message: "신조어 '렬루'는 격식 있는 표현이 아닙니다. '진짜로' 또는 '정말로'를 사용하세요.", type: 'slang' },
  { pattern: /갑분싸/g, replacement: '갑자기 분위기가 어색해짐', message: "채팅 신조어 '갑분싸'는 격식 있는 자리에 맞지 않습니다.", type: 'slang' },
  { pattern: /알잘딱깔센/g, replacement: '알아서 잘 센스있게', message: "신조어 대신 표준적인 격식 표현을 사용하세요.", type: 'slang' },
  { pattern: /ㅇㅇ/g, replacement: '네, 알겠습니다', message: "자음 초성 표현은 메신저용 사적 표현입니다. 격식 있게 고치세요.", type: 'slang' },
  { pattern: /ㄴㄴ/g, replacement: '아닙니다', message: "자음 초성 표현은 메신저용 사적 표현입니다. 격식 있게 고치세요.", type: 'slang' },
  { pattern: /ㅈㅅ/g, replacement: '죄송합니다', message: "자음 초성 표현은 메신저용 사적 표현입니다. 격식 있게 고치세요.", type: 'slang' },
  { pattern: /ㄱㅅ/g, replacement: '감사합니다', message: "자음 초성 표현은 메신저용 사적 표현입니다. 격식 있게 고치세요.", type: 'slang' },
  { pattern: /귀차니즘/g, replacement: '귀찮음', message: "신조어 대신 '귀찮음' 혹은 '번거로움'을 사용하세요.", type: 'slang' },
  { pattern: /개(맛있다|좋다|짜증|피곤)/g, replacement: (match) => {
    const word = match.substring(1);
    return `정말 ${word}`;
  }, message: "접두어 '개-'는 속어 표현입니다. '정말', '매우' 등의 부사로 대체해 주세요.", type: 'slang' },
];

const FORMALITY_RULES = [
  { pattern: /\b너\b/g, replacement: '교수님/팀장님', message: "2인칭 대명사 '너'는 격식 있는 표현에서 부적절합니다. 호칭이나 직함을 사용하세요.", type: 'formality' },
  { pattern: /\b나\b/g, replacement: '저', message: "격식 있는 표현에서는 '나' 대신 '저'를 사용하여 자신을 낮추어야 합니다.", type: 'formality' },
  { pattern: /\b우리\b/g, replacement: '저희', message: "격식 있는 표현에서는 '우리' 대신 '저희'를 사용하는 것이 좋습니다.", type: 'formality' },
];

const INFORMAL_ENDINGS = [
  // 1. Past tense informal (e.g., 했어, 먹었어, 보냈어, 보냈다, 먹었다, 했음)
  {
    pattern: /(?<=^|[\s.,!?~])([가-힣]*(?:[었았였했]어|[었았였했]다|[었았였했]음))(?=[\s.,!?~]|$)/g,
    message: "반말조의 과거형 종결 어미가 감지되었습니다. 격식체('~했습니다', '~었습니다')를 사용하세요.",
    type: 'formality'
  },
  // 2. Present plain informal (e.g., 한다, 먹는다, 보낸다)
  {
    pattern: /(?<=^|[\s.,!?~])([가-힣]*(?:[ㄴ는]다))(?=[\s.,!?~]|$)/g,
    message: "반말조의 평서형 종결 어미가 감지되었습니다. 격식체('~합니다', '~습니다')를 사용하세요.",
    type: 'formality'
  },
  // 3. Common present tense informal verbs (e.g., 해, 보내, 알아, 몰라, 있어, 없어, 맞아, 아니야)
  {
    pattern: /(?<=^|[\s.,!?~])(해|가|와|줘|봐|먹어|받아|보내|말해|전해|일해|원해|바래|알아|몰라|안돼|좋아|싫어|맞아|아니야|이야|거야|있어|없어|부탁해|수고해|물어봐|적어|읽어|만나|아파|바빠|예뻐)(?=[\s.,!?~]|$)/g,
    message: "반말조의 종결 어미가 감지되었습니다. 격식체('~합니다', '~습니다', '~드립니다')를 사용하세요.",
    type: 'formality'
  },
  // 4. Commands, suggestions, and question informal endings (e.g., 해라, 하자, 했니, 했냐)
  {
    pattern: /(?<=^|[\s.,!?~])([가-힣]*(?:해라|가라|와라|주라|하자|가자|먹자|보자|했니|먹었니|했냐|먹었냐))(?=[\s.,!?~]|$)/g,
    message: "반말조의 명령/제안/의문형 어미가 감지되었습니다. 격식체 호칭 및 어미를 사용하세요.",
    type: 'formality'
  },
  // 5. Ending in 지, 군, 네 preceded by verbs (e.g., 했지, 먹지, 맞지, 아니지, 하지, 하는군, 하네, 먹네, 좋네)
  {
    pattern: /(?<=^|[\s.,!?~])([가-힣]+(?:했지|먹지|맞지|아니지|하지|하는군|하네|먹네|좋네|있네|없네|지|네|군))(?=[\s.,!?~]|$)/g,
    message: "반말조의 종결 어미가 감지되었습니다. 격식체 어미를 사용하세요.",
    type: 'formality'
  }
];

function hasBatchim(char) {
  if (!char) return false;
  const code = char.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) {
    return (code - 0xAC00) % 28 !== 0;
  }
  return false;
}

function addBiupBatchim(char) {
  if (!char) return '';
  const code = char.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) {
    const offset = code - 0xAC00;
    const jong = offset % 28;
    if (jong === 0) {
      return String.fromCharCode(code + 17);
    }
  }
  return char;
}

function conjugateToPolite(verb) {
  const staticMap = {
    '해': '합니다',
    '해라': '해주시기 바랍니다',
    '가라': '가시기 바랍니다',
    '주라': '주시기 바랍니다',
    '수고해': '수고 많으십니다',
    '부탁해': '부탁드립니다',
    '맞아': '맞습니다',
    '아니야': '아닙니다',
    '이야': '입니다',
    '거야': '것입니다',
    '지': '습니다/합니다',
    '네': '습니다/드립니다',
    '반가워': '반갑습니다',
    '고마워': '감사합니다',
    '미안해': '죄송합니다',
    '안돼': '안 됩니다',
    '안된다': '안 됩니다',
    '좋아': '좋습니다',
    '싫어': '어렵습니다',
    '있어': '있습니다',
    '없어': '없습니다',
    '물어봐': '여쭤봅니다',
    '말해': '말씀드립니다',
    '전해': '전해드립니다',
    '보내': '보냅니다'
  };

  if (staticMap[verb]) return staticMap[verb];

  // Past tense: ~었어, ~았어, ~였어, ~했어 -> ~었습니다/았습니다/었습니다/했습니다
  if (/[었았였했]어$/.test(verb)) {
    return verb.slice(0, -1) + '습니다';
  }

  // Past tense: ~었다, ~았다, ~였다, ~했다 -> ~었습니다/았습니다/었습니다/했습니다
  if (/[었았였했]다$/.test(verb)) {
    return verb.slice(0, -1) + '습니다';
  }

  // Present plain: ~는다 -> ~습니다 (e.g. 먹는다 -> 먹습니다, 읽는다 -> 읽습니다)
  if (/는다$/.test(verb)) {
    return verb.slice(0, -2) + '습니다';
  }

  // Present plain: ~간다, ~온다, ~한다 -> ~갑니다, ~옵니다, ~합니다
  if (/ㄴ다$/.test(verb)) {
    const stem = verb.slice(0, -2);
    const lastChar = stem.slice(-1);
    return stem.slice(0, -1) + addBiupBatchim(lastChar) + '니다';
  }

  // Written style: ~었음, ~았음, ~였음, ~했음 -> ~었습니다
  if (/[었았였했]음$/.test(verb)) {
    return verb.slice(0, -1) + '습니다';
  }

  // Present ending in 어/아 after batchim (e.g. 먹어 -> 먹습니다, 읽어 -> 읽습니다)
  if (/[가-힣]어$/.test(verb)) {
    const prevChar = verb.slice(-2, -1);
    if (hasBatchim(prevChar)) {
      return verb.slice(0, -1) + '습니다';
    }
  }

  // Present ending in 어/아 without batchim (e.g. 보내 -> 보냅니다, 가 -> 갑니다)
  const lastChar = verb.slice(-1);
  if (!hasBatchim(lastChar)) {
    return verb.slice(0, -1) + addBiupBatchim(lastChar) + '니다';
  }

  // Default fallback: add 요
  return verb + '요';
}

/**
 * Analyzes Korean text based on guidelines and formality selection.
 * @param {string} text 
 * @param {'high' | 'low'} formality 
 * @returns {Array<Object>} list of issues found
 */
function analyzeText(text, formality = 'high') {
  if (!text || typeof text !== 'string') return [];

  const issues = [];

  // 1. Check Spelling Rules
  SPELLING_RULES.forEach((rule) => {
    let match;
    rule.pattern.lastIndex = 0; // Reset regex
    while ((match = rule.pattern.exec(text)) !== null) {
      const rep = typeof rule.replacement === 'function' ? rule.replacement(match[0]) : rule.replacement;
      issues.push({
        original: match[0],
        suggestion: rep,
        message: rule.message,
        type: rule.type,
        index: match.index,
        length: match[0].length
      });
    }
  });

  // 2. Check Slang Rules
  SLANG_RULES.forEach((rule) => {
    let match;
    rule.pattern.lastIndex = 0;
    while ((match = rule.pattern.exec(text)) !== null) {
      const rep = typeof rule.replacement === 'function' ? rule.replacement(match[0]) : rule.replacement;
      issues.push({
        original: match[0],
        suggestion: rep,
        message: rule.message,
        type: rule.type,
        index: match.index,
        length: match[0].length
      });
    }
  });

  // 3. Formality checks (only if formality is 'high')
  if (formality === 'high') {
    FORMALITY_RULES.forEach((rule) => {
      let match;
      rule.pattern.lastIndex = 0;
      while ((match = rule.pattern.exec(text)) !== null) {
        issues.push({
          original: match[0],
          suggestion: rule.replacement,
          message: rule.message,
          type: rule.type,
          index: match.index,
          length: match[0].length
        });
      }
    });

    INFORMAL_ENDINGS.forEach((rule) => {
      let match;
      rule.pattern.lastIndex = 0;
      while ((match = rule.pattern.exec(text)) !== null) {
        const matchedVerb = match[1];

        // 1. Skip '을/를 맞아' connective false positive
        if (matchedVerb === '맞아') {
          const precedingText = text.substring(0, match.index).trim();
          if (precedingText.endsWith('을') || precedingText.endsWith('를')) {
            continue;
          }
        }

        // 2. Skip standalone polite '네'
        if (matchedVerb === '네') {
          const precedingText = text.substring(0, match.index);
          if (precedingText.length === 0 || /[\s\n]$/.test(precedingText)) {
            continue;
          }
        }

        // 3. Skip common nouns ending in '지' (e.g. 메시지, 이미지)
        if (matchedVerb === '지') {
          const lastSpace = text.lastIndexOf(' ', match.index);
          const wordStart = lastSpace === -1 ? 0 : lastSpace + 1;
          const fullWord = text.substring(wordStart, match.index + 1);
          const NOUNS_ENDING_IN_JI = /^(메시지|메세지|이미지|페이지|공지|동지|기지|복지|용지|휴지|인지|부지|단지|현지|간지|도화지|아버지|어머니|할아버지|할머니|허벅지|낙하지|오렌지|스펀지|소시지|소세지|패키지|마사지|시너지|게이지|라운지|빌리지|스테이지|헤리티지|크로플지|신문지|편지|종이|도하지|보관지|도착지|출발지|목적지|예정지|근무지|거주지|소재지|원산지|의지|유지)$/;
          if (NOUNS_ENDING_IN_JI.test(fullWord)) {
            continue;
          }
        }

        // 4. Skip name titles or counties ending in '군' (e.g. 길동 군, 평창군)
        if (matchedVerb === '군') {
          const lastSpace = text.lastIndexOf(' ', match.index);
          const wordStart = lastSpace === -1 ? 0 : lastSpace + 1;
          const fullWord = text.substring(wordStart, match.index + 1);
          if (fullWord.length === 1 || fullWord.endsWith('군')) {
            const NOUNS_ENDING_IN_GUN = /^(아군|적군|장군|육군|해군|공군|평창군|횡성군|홍성군|칠곡군|성주군|창녕군|하동군|남해군|산청군|함양군|거창군|합천군|김군|박군|이군|최군)$/;
            if (NOUNS_ENDING_IN_GUN.test(fullWord) || fullWord.length <= 2) {
              continue;
            }
          }
        }

        issues.push({
          original: matchedVerb,
          suggestion: conjugateToPolite(matchedVerb),
          message: rule.message,
          type: rule.type,
          index: match.index,
          length: matchedVerb.length
        });
      }
    });
  }

  // Sort and remove duplicates based on index and original
  const uniqueIssues = [];
  const seen = new Set();
  
  issues.forEach(issue => {
    const key = `${issue.index}-${issue.original}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueIssues.push(issue);
    }
  });

  return uniqueIssues.sort((a, b) => a.index - b.index);
}

module.exports = {
  analyzeText
};
