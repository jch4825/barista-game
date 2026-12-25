/**
 * 이벤트 CG (감정 포인트의 전체 화면 그림, assets/cg/cg_{id}.jpg)
 * 대본의 cg('id') 비트가 씀. 그림이 없으면 임시 그림(js/ui/cg-placeholder.js: 배경 + 얼굴 + 소품 + '대체 요망')이 대신 섬.
 * ✅ 2026-12-24 사용자 결정(PRD Q-53 바뀜, 검수 13.126 "일러스트 많이 만들어서 이벤트별로 이미지 넣어도 될 것 같은데?" → "넣고 올려 주세요"):
 *   이벤트마다 장면 그림을 씀. 하루에 한두 장, 서술이 그림과 똑같이 말하는 줄에서만 띄우고 말이 다른 일로 넘어가면 걷음.
 *   단골 대응(regulars.js: 맞는 대응에만 그림이 있으면 점수가 드러남, 원칙 1)과 사장님의 숨은 뒷받침 장면(seen: 알림 없이 숨김, 원칙 6)에는 쓰지 않음.
 *   (예전: 2026-11-06 ~ 12-24 결정적인 장면 30장만. 그때 뺀 옛 그림은 assets/_src/cg_unused/, 다시 넣은 것은 새로 그린 그림)
 *   그림 요청서는 docs/requests_full.md · docs/추가 제작.md
 *  ep: 처음 나오는 날 · title: 수첩 · 임시 그림의 제목
 *  ph: 임시 그림 { bg, v(배경 변형), cast: ['인물:표정'], props: [아이콘], desc(한 줄), night, board(칠판), refs(요청서의 참조 그림을 더함) }
 *  chalk: 칠판 글씨 자리 { x, y, w, rot }(%) — chalk() 비트가 씀
 */

const P = (bg, v, cast = [], props = [], desc = '', extra = {}) => ({ bg, v, cast, props, desc, ...extra });

export const CGS = {
  /* ---------- 봄 ---------- */
  spring_bus_window: { ep: 'spring_1', title: '봄 · 바닷가로 가는 버스', ph: P('bus_terminal', 'evening', ['jieun:nervous'], ['bus', 'bag'], '큰 가방을 안고 바라보는, 바다 건너로 멀어지는 도시') },
  spring_first_cup: { ep: 'spring_1', title: '봄 · 첫 컵', ph: P('hall', 'evening', ['owner', 'jieun:nervous'], ['milk'], '사장님이 건네는 따뜻한 우유') },
  spring_haesun_first: { ep: 'spring_2', title: '봄 · 곧장 창가로 가는 할머니', ph: P('hall', 'morning', ['haesun'], ['door'], '메뉴판은 보지도 않고 창가 자리로') },
  spring_kang_harbor: { ep: 'spring_3', title: '봄 · 항구로 내려가는 뒷모습', ph: P('harbor', 'dawn', ['kang'], ['light'], '배가 나가는 새벽, 말없이 내려가는 강 씨') },
  do_candy: { ep: 'spring_4', title: '봄 · 박 씨의 사탕 주머니', ph: P('cafe_front', 'morning', ['do:smile'], ['hand'], '비 오는 날, 우비 입은 아이들에게 사탕을') },
  spring_crew: { ep: 'spring_5', title: '봄 · 벚꽃 주간의 촬영', ph: P('alley', 'morning', ['actor', 'agent'], ['camera'], '골목에 벚꽃, 촬영 팀') },
  spring_gull_bread: { ep: 'spring_6', title: '봄 · 빵과 그 갈매기', ph: P('cafe_front', 'morning', ['jieun:surprised'], ['bread'], '빵 바구니로 슬금슬금 다가오는 갈매기') },
  haesun_jar: { ep: 'spring_7', title: '봄 · 한 번에 열린 병뚜껑', ph: P('hall', 'spring', ['haesun:smile', 'jieun:surprised'], ['hand'], '꿈쩍 않던 딸기청 병뚜껑이 펑') },
  spring_badge: { ep: 'spring_7', title: '봄 · 앞치마에 단 첫 배지', ph: P('hall', 'evening', ['owner:smile', 'jieun:smile'], ['badge', 'apron'], '이제 견습은 아니에요', { night: true }) },

  /* ---------- 여름 ---------- */
  summer_rumor: { ep: 'summer_1', title: '여름 · 사진 속의 그 카페', ph: P('cafe_front', 'morning', ['customer:smile'], ['phone'], '휴대전화의 사진과 카페를 맞춰 보는 사람들') },
  summer_cameo: { ep: 'summer_1', title: '여름 · 바다 보러 온 두 사람', ph: P('hall', 'summer', ['yeonwoo:smile', 'dohyun:smile'], ['icecup'], '쉬는 날 바다를 보러 온 도시의 바리스타') },
  summer_machine_puff: { ep: 'summer_2', title: '여름 · 푸슉!', ph: P('hall', 'summer', ['owner', 'jieun:surprised'], ['coffee'], '커피 가루를 뒤집어쓰고 신문을 넘기는 사장님') },
  summer_stroller_step: { ep: 'summer_3', title: '여름 · 문턱에 걸린 유모차', ph: P('cafe_front', 'morning', ['eunju'], ['door'], '덜컹 걸린 바퀴, 칭얼거리는 아기') },
  summer_jian_blank: { ep: 'summer_4', title: '여름 · 빈 스케치북', ph: P('hall', 'busy_summer', ['jian'], ['book', 'pen'], '연필만 쥐고 있는 지안') },
  summer_tourist_window: { ep: 'summer_5', title: '여름 · 창밖에 늘어나는 사람들', ph: P('hall', 'busy_summer', ['owner', 'jieun:nervous'], ['window'], '내일은 여름에서 가장 바쁜 날') },
  summer_line: { ep: 'summer_6', title: '여름 · 골목 끝까지 선 줄', ph: P('alley', 'morning', ['jieun:nervous'], ['team'], '골목 끝까지 선 줄') },
  summer_village_time: { ep: 'summer_7', title: '여름 · 동네 시간', ph: P('hall', 'morning', ['haesun:smile', 'do:smile', 'noh'], ['coffee', 'milk'], '아무도 크게 말하지 않는 아침') },

  /* ---------- 가을 ---------- */
  pass_summer: { ep: 'autumn_1', title: '계절 사이 · 새벽마다 하는 연습', ph: P('hall', 'morning', ['owner', 'jieun:determined'], ['coffee', 'note'], '사장님 옆에서 물 붓는 높이를 눈에 담는 새벽') },
  autumn_first_drip: { ep: 'autumn_1', title: '가을 · 처음 내리는 새벽 블랙', ph: P('hall', 'autumn', ['owner', 'jieun:determined'], ['coffee'], '사장님이 하던 그대로') },
  autumn_kang_suit_back: { ep: 'autumn_2', title: '가을 · 양복 입은 강 씨', ph: P('bus_terminal', 'evening', ['kang'], ['bus'], '항구가 아니라 버스 정류장 쪽으로') },
  autumn_alone_hall: { ep: 'autumn_3', title: '가을 · 혼자 보는 가게', ph: P('hall', 'autumn', ['jieun:determined'], ['book'], '조금 넓어 보이는 가게') },
  festival_rush: { ep: 'autumn_4', title: '가을 · 바다 축제', ph: P('festival_alley', 'autumn', [], ['team'], '깃발과 천막, 카페 앞의 긴 줄') },
  autumn_broom: { ep: 'autumn_4', title: '가을 · 컵은 깨지라고 있대요', ph: P('hall', 'autumn', ['jieun', 'owner:think'], ['mop', 'cup'], '깨진 컵 앞, 빗자루를 들고 사장님께') },
  machine_stop: { ep: 'autumn_4', title: '가을 · 툭 꺼진 머신', ph: P('hall', 'autumn', ['jieun:nervous'], ['light_off'], '골목의 차단기가 내려갔다') },
  autumn_key: { ep: 'autumn_4', title: '가을 · 가게 열쇠', ph: P('hall', 'evening', ['owner', 'jieun'], ['door'], '내일은 네가 연다', { night: true }) },
  haesun_alley_greet: { ep: 'autumn_5', title: '가을 · 먼저 흔드는 손', ph: P('alley', 'morning', ['haesun:smile', 'jieun'], ['hand'], '오늘은 내가 첫 손님 할게요') },
  autumn_dawn_open: { ep: 'autumn_5', title: '가을 · 혼자 여는 새벽', ph: P('cafe_front', 'morning', ['jieun:determined'], ['door'], '열쇠를 넣고, 천천히 돌린다', { night: true }) },
  do_first_sit: { ep: 'autumn_5', title: '가을 · 서른 해 만에 앉은 의자', ph: P('hall', 'autumn', ['do:smile'], ['icecup'], '가방은 문 옆 못에') },
  sumin_gull: { ep: 'autumn_5', title: '가을 · 갈매기와 수민', ph: P('hall', 'autumn', ['jieun:surprised', 'sumin:nervous'], ['window'], '유리창을 톡톡 두드리는 그 갈매기') },
  jieun_spill: { ep: 'autumn_6', title: '가을 · 쏟아진 라테', ph: P('hall', 'autumn', ['jieun:sad'], ['caution'], '두 잔을 한 번에 든 점심시간') },
  noh_same: { ep: 'autumn_7', title: '가을 · 종이컵을 감싼 두 손', ph: P('hall', 'evening', ['noh:smile'], ['coffee'], '천천히 끝까지 마시는 그 잔', { night: true }) },

  /* ---------- 겨울 ---------- */
  pass_autumn: { ep: 'winter_1', title: '계절 사이 · 혼자 켜는 불', ph: P('hall', 'evening', ['jieun:determined'], ['light'], '새벽 다섯 시 오십 분', { night: true }) },
  winter_geum_snowman: { ep: 'winter_1', title: '겨울 · 눈사람의 아아', ph: P('hall', 'winter', ['jieun:surprised', 'geum'], ['door', 'icecup'], '문을 열고 들어온 커다란 눈사람') },
  kang_secret: { ep: 'winter_2', title: '배를 판 날', ph: P('harbor', 'dawn', ['kang:think'], ['window'], '그날 바다가 참 잔잔했어') },
  winter_noh_plant: { ep: 'winter_2', title: '겨울 · 노 씨와 시든 화분', ph: P('hall', 'winter', ['noh:smile'], ['hand'], '춥지? 여기 있으면 금방 따뜻해진다') },
  sumin_secret: { ep: 'winter_3', title: '합격 통지서', ph: P('hall', 'winter', ['sumin:smile', 'jieun:smile'], ['note'], '여기서 열고 싶었어요') },
  winter_do_bag: { ep: 'winter_3', title: '겨울 · 박 씨의 빈 가방', ph: P('hall', 'evening', ['do:worried'], ['bag'], '서른 해를 멘 가방이 납작해진 저녁', { night: true }) },
  winter_storm: { ep: 'winter_4', title: '겨울 · 폭설의 골목', ph: P('alley', 'morning', [], ['light_off'], '하나씩 꺼지는 마을의 불', { night: true }) },
  blackout_cafe_lit: { ep: 'winter_4', title: '겨울 · 불 켜진 카페', ph: P('hall', 'blackout', [], ['light'], '마을에서 불이 켜진 곳은 카페뿐', { night: true }) },
  kang_peekaboo: { ep: 'winter_4', title: '겨울 · 강 씨의 까꿍', ph: P('hall', 'blackout', ['kang:smile', 'eunju:smile'], ['light'], '울다 말고 깔깔 웃는 아기', { night: true }) },
  winter_gathering: { ep: 'winter_4', title: '겨울 · 단골 여덟 명', ph: P('hall', 'blackout', ['haesun:smile', 'kang', 'do:smile', 'jian:smile'], ['light', 'coffee'], '각자의 방식으로 돕는 밤', { night: true }) },
  winter_dawn_power: { ep: 'winter_4', title: '겨울 · 불이 들어온 새벽', ph: P('hall', 'winter', ['jieun:smile'], ['light'], '담요를 덮은 사람들의 박수') },
  do_secret: { ep: 'winter_5', title: '마지막 우편', ph: P('hall', 'winter', ['do:smile', 'jieun'], ['note'], '지은 씨 앞으로 온 편지') },
  han_secret: { ep: 'winter_5', title: '컵 속의 쪽지', ph: P('hall', 'winter', ['han:smile'], ['note'], '아빠가 먼저 갈게') },
  winter_strollers: { ep: 'winter_5', title: '겨울 · 나란히 세운 유모차', ph: P('hall', 'winter', ['eunju:smile', 'mom2:smile'], ['coffee', 'coffee'], '마주 보고 웃는 두 엄마') },
  winter_granddaughter_cup: { ep: 'winter_6', title: '겨울 · 빈 의자 앞의 잔', ph: P('hall', 'winter', ['haesun:smile', 'granddaughter'], ['milk'], '할아버지의 자리를 보는 손녀') },
  haesun_secret: { ep: 'winter_6', title: '남편의 마지막 주문', ph: P('hall', 'winter', ['haesun:smile'], ['milk', 'milk'], '우유 두 잔') },
  noh_secret: { ep: 'winter_6', title: '처음 떨린 날', ph: P('hall', 'winter', ['noh:think'], ['light'], '가게 불 꺼지면 네가 켜라') },
  eunju_secret: { ep: 'winter_6', title: '일주일의 말', ph: P('hall', 'winter', ['eunju:smile'], ['speech'], '여기서 처음 말했어요') },
  jian_secret: { ep: 'winter_6', title: '지은의 손', ph: P('hall', 'winter', ['jian:smile', 'jieun:surprised'], ['book', 'hand'], '커피 내리는 손') },
  winter_wipe_cups: { ep: 'winter_7', title: '겨울 · 눈 그친 아침', ph: P('hall', 'winter', ['jieun'], ['cloth', 'cup'], '안쪽부터 천천히 닦는 컵') },
  winter_owner_return: { ep: 'winter_7', title: '겨울 · 컵 닦았냐', ph: P('hall', 'winter', ['owner:smile', 'jieun:surprised'], ['door'], '눈이 그친 아침') },
  winter_owner_seat: { ep: 'winter_7', title: '겨울 · 손님 자리의 사장님', ph: P('hall', 'winter', ['jieun', 'owner:smile'], ['milk'], '내가 만드는 것을 조용히 보는 사장님') },
  winter_milk_handover: { ep: 'winter_7', title: '겨울 · 두 손에 쥐여 준 우유', ph: P('hall', 'evening', ['jieun:smile', 'owner:smile'], ['milk'], '받던 사람이 받치는 사람이 된다', { night: true }) },
  winter_chalk_name: { ep: 'winter_7', title: '마지막 컷 · 칠판의 빈칸', ph: P('hall', 'morning', ['owner:smile'], ['memo'], '오른쪽 아래 빈칸', { board: true }), chalk: { x: 38.6, y: 61.5, w: 9, rot: -4 } },
  ending_last_cup: { ep: 'ending', title: '엔딩 · 따뜻한 우유 두 잔', ph: P('hall', 'morning', ['jieun:smile', 'owner:smile'], ['milk', 'milk'], '나란히 앉아 마시는 따뜻한 우유') },
  // 엔딩 '사장의 눈' 11컷(js/data/eyes.js): 같은 장면을 사장님 자리에서 본 그림. 지은은 조금 멀리, 사장님의 손이 앞에 보임
  eye_1: { ep: 'ending', title: '사장의 눈 1 · 컵을 깬 날', ph: P('hall', 'spring', ['jieun:sad'], ['mop'], '빗자루를 두 손으로 꼭 쥔 아이') },
  eye_2: { ep: 'ending', title: '사장의 눈 2 · 한 칸 내린 선반', ph: P('hall', 'morning', [], ['cup', 'hand'], '새벽, 컵을 한 칸 아래로 옮기는 손', { night: true }) },
  eye_3: { ep: 'ending', title: '사장의 눈 3 · 맛은 시간이 만든다', ph: P('hall', 'spring', ['jieun:nervous', 'geum'], ['clock'], '카운터 앞으로 나가며 본 두 사람') },
  eye_4: { ep: 'ending', title: '사장의 눈 4 · 빈 컵만', ph: P('hall', 'spring', ['jieun:determined'], ['cup', 'icecup'], '그 아이 뒤에 빈 컵을 놓는 손') },
  eye_5: { ep: 'ending', title: '사장의 눈 5 · 칠판의 빈칸', ph: P('hall', 'evening', [], ['memo', 'pen'], '오른쪽 아래만 비워 둔 칠판', { board: true, night: true }) },
  eye_7: { ep: 'ending', title: '사장의 눈 7 · 앞치마 끈', ph: P('hall', 'evening', ['jieun'], ['apron', 'hand'], '등 뒤에서 다시 매 주는 끈', { night: true }) },
  eye_6: { ep: 'ending', title: '사장의 눈 6 · 저 친구가 내립니다', ph: P('hall', 'busy_summer', ['jieun:nervous', 'customer'], ['coffee'], '앞치마 주머니에서 손을 꺼내며', { refs: ['customer-sporty_normal'] }) },
  eye_8: { ep: 'ending', title: '사장의 눈 8 · 동네 시간', ph: P('hall', 'evening', ['jieun'], ['cup', 'memo'], '선반의 단골 잔들, 칠판 앞의 분필', { board: true, night: true }) },
  eye_9: { ep: 'ending', title: '사장의 눈 9 · 열쇠', ph: P('hall', 'evening', ['jieun:nervous'], ['lock', 'hand'], '주머니에서 꺼낸 낡은 열쇠', { night: true }) },
  eye_10: { ep: 'ending', title: '사장의 눈 10 · 서두르면 쏟는다', ph: P('hall', 'evening', [], ['note', 'cup'], '마감 선반에 붙이는 작은 메모', { night: true }) },
  eye_11: { ep: 'ending', title: '사장의 눈 11 · 먼 창의 불빛', ph: P('alley', 'morning', [], ['window', 'light'], '깜깜한 마을, 불이 켜진 창 하나', { night: true }) },
  // 덤 12번째 컷(재미 개편 3.2 웃음 줄기 '그 갈매기'의 끝): 사장님이 몰래 갈매기에게 빵을 줌
  eye_12: { ep: 'ending', title: '사장의 눈 덤 · 그 갈매기', ph: P('cafe_front', 'morning', ['owner'], ['bread'], '사장님이 몰래 갈매기에게 빵을 준다') },
};

export const CG_IDS = Object.keys(CGS);
