export const defaultSituations = [
  {
    id: 'professor_grade',
    label: '교수님께 성적 문의',
    icon: '👨‍🏫',
    requiredFields: [
      { key: 'name', label: '성함', placeholder: '예: 홍길동' },
      { key: 'studentId', label: '학번', placeholder: '예: 20261234' },
      { key: 'courseName', label: '과목명', placeholder: '예: 컴퓨터 네트워크' },
    ],
    templates: [
      {
        id: 'prof_grade_high',
        name: '정중한 세부 피드백 요청 (격식 높음)',
        formality: 'high',
        body: '안녕하세요, {courseName} 담당 교수님.\n이번 학기 강의를 수강한 {studentId} {name}입니다.\n다름이 아니라 이번 학기 성적 확인 기간을 맞아, 제가 제출한 과제와 시험의 세부적인 피드백을 여쭙고자 메일 드렸습니다.\n한 학기 동안 열정적인 강의로 많은 배움을 주셔서 감사드리며, 바쁘신 와중에 번거롭게 해드려 정말 죄송합니다.\n확인해 주시면 제 학업 보완의 소중한 밑거름으로 삼겠습니다. 감사합니다.',
      },
      {
        id: 'prof_grade_low',
        name: '일반적인 성적 문의 (격식 보통)',
        formality: 'low',
        body: '안녕하세요 교수님! {courseName} 수업을 듣는 {studentId} {name}입니다.\n성적 확인 중에 궁금한 부분이 생겨 연락드렸습니다.\n바쁘신 와중에 죄송하지만 혹시 언제 찾아뵈면 피드백을 받을 수 있는지 시간 조율이 가능할지 여쭤보고 싶습니다.\n좋은 한 학기를 보낼 수 있게 해주셔서 정말 감사합니다.',
      },
    ],
  },
  {
    id: 'professor_absent',
    label: '교수님께 결석 양해',
    icon: '🤒',
    requiredFields: [
      { key: 'name', label: '성함', placeholder: '예: 홍길동' },
      { key: 'studentId', label: '학번', placeholder: '예: 20261234' },
      { key: 'courseName', label: '과목명', placeholder: '예: 소프트웨어공학' },
      { key: 'absentReason', label: '결석 사유', placeholder: '예: 독감으로 인한 병원 내원' },
      { key: 'absentDate', label: '결석 날짜', placeholder: '예: 5월 20일' },
    ],
    templates: [
      {
        id: 'prof_absent_high',
        name: '사전 양해 공문 첨부 안내 (격식 높음)',
        formality: 'high',
        body: '안녕하세요, {courseName} 담당 교수님.\n본 과목을 수강 중인 {studentId} {name}입니다.\n다름이 아니라 {absentDate} 강의에 {absentReason}(으)로 인해 불가피하게 불참하게 되어 미리 양해를 구하고자 연락드렸습니다.\n결석계 등 증빙 서류는 차주 강의에 참석 시 바로 제출하도록 하겠습니다.\n학습 결손이 생기지 않도록 당일 강의 자료를 꼼꼼히 학습하겠습니다. 대단히 죄송합니다.',
      },
      {
        id: 'prof_absent_low',
        name: '사후 결석 보고 (격식 보통)',
        formality: 'low',
        body: '안녕하세요 교수님! {courseName} 수강생 {studentId} {name}입니다.\n제가 {absentDate} 수업을 {absentReason} 때문에 참여하지 못하게 되어 연락드렸습니다.\n빠진 부분은 동기들의 필기를 보며 확실하게 자습해 두겠습니다.\n미리 연락드리지 못해 죄송하며, 너른 양해 부탁드립니다.',
      },
    ],
  },
  {
    id: 'manager_report',
    label: '팀장님께 업무 보고',
    icon: '💼',
    requiredFields: [
      { key: 'name', label: '성함', placeholder: '예: 김철수' },
      { key: 'rank', label: '직급', placeholder: '예: 대리' },
      { key: 'reportTitle', label: '보고 제목', placeholder: '예: 신규 광고 캠페인 결과' },
      { key: 'keyResult', label: '핵심 성과', placeholder: '예: 클릭률 15% 상승 및 예산 5% 절감' },
    ],
    templates: [
      {
        id: 'mgr_rep_high',
        name: '공식 주간/결과 보고 (격식 높음)',
        formality: 'high',
        body: '팀장님, 안녕하십니까.\n마케팅팀 {name} {rank}입니다.\n금주 진행된 [{reportTitle}] 업무 관련 최종 결과 보고 드립니다.\n주요 성과로는 {keyResult}을(를) 달성하였으며, 자세한 세부 리포트는 메일로 송부드렸습니다.\n추가적인 지시 사항이나 피드백을 주시면 적극 보완하겠습니다. 감사드립니다.',
      },
      {
        id: 'mgr_rep_low',
        name: '약식 메신저 보고 (격식 보통)',
        formality: 'low',
        body: '팀장님! {name} {rank}입니다.\n방금 완료된 {reportTitle} 관련하여 간단히 요약 공유드립니다.\n이번 건은 {keyResult} 결과가 나와 성공적으로 마무리되었습니다.\n자세한 내역은 사내 보고서 링크에 첨부해 두었으니 시간 나실 때 확인 부탁드립니다. 감사합니다!',
      },
    ],
  },
  {
    id: 'buyer_meeting',
    label: '거래처 미팅 일정 조율',
    icon: '🤝',
    requiredFields: [
      { key: 'name', label: '성함', placeholder: '예: 이영희' },
      { key: 'company', label: '회사명', placeholder: '예: 에이전시 테크' },
      { key: 'buyerName', label: '상대 성함/직함', placeholder: '예: 박민수 부장님' },
      { key: 'prefDates', label: '선호 일정', placeholder: '예: 목요일 오후 2시 혹은 금요일 오전 10시' },
    ],
    templates: [
      {
        id: 'buyer_meet_high',
        name: '정중한 미팅 신청 (격식 높음)',
        formality: 'high',
        body: '안녕하세요, {buyerName}.\n{company}의 {name}입니다.\n지난 유선 협의에 이어, 본 제안서의 디테일 검토를 위한 대면 미팅을 제안하고자 연락드렸습니다.\n현재 저희 측에서 가능한 선호 일정은 {prefDates}입니다.\n바쁘신 중에 일정 확인 부탁드리며, 편하신 다른 일정이 있으시다면 언제든 말씀 주시기 바랍니다. 감사합니다.',
      },
      {
        id: 'buyer_meet_low',
        name: '약식 일정 문의 (격식 보통)',
        formality: 'low',
        body: '안녕하세요 {buyerName}! {company} {name}입니다.\n다음 주 프로젝트 관련 미팅 일정을 확인하고자 연락드렸습니다.\n저희는 {prefDates} 시간대 모두 괜찮은데 혹시 언제가 제일 편하신가요?\n회신 주시면 맞춰서 예약 진행하겠습니다. 좋은 하루 보내세요!',
      },
    ],
  },
];
