/**
 * 봄 2일 · 컵은 깨지라고 있다: 첫 출근(가게 열기) → 해순 할머니의 우유 두 잔(대응 H1) → 금 씨의 재촉에 서두르다 컵을 깸
 * → 사장님의 빗자루 "컵은 깨지라고 있어요."(숨은 장면 1) → 다시 천천히 → 닫는 때 둘러보기 → 마감 우유
 */

import { bg, bgm, amb, sfx, big, place, show, enter, leave, say, narr, think, cg, fx, mini, respond, act, guide, seen, motion, end, info, term } from '../../core/dsl.js';

export default {
  id: 'spring_2',
  act: 1, season: 'spring', day: 2,
  label: '봄 2일',
  title: '컵은 깨지라고 있다',
  when: '봄 · 아침',
  goal: '가게 여는 순서를 배우고, 첫 손님을 맞아요.',
  schedule: [],
  skills: [],
  standards: ['[12진로03-01]', '[12진로03-02]', '[12진로04-05]'],
  diary: '첫 출근. 할머니는 우유 두 잔을 시켰다. 서두르다 컵을 깼다. 사장님은 "컵은 깨지라고 있다"고 했다.',
  script: [
    big('봄 · 2일', '컵은 깨지라고 있다'),
    bg('alley', 'morning'),
    amb('street'),
    bgm('morning'),
    place('봄 아침 07:50', '카페 가는 골목'),
    info('오늘의 칠판', '첫 출근! 가게 여는 순서를 사장님께 배워요.', 'menu'), // 재미 개편 Q-43: 오늘 하나 달라지는 것(미리 알고 시작)
    show({ center: 'jieun:normal' }),
    narr('골목의 벚나무에 꽃봉오리가 부풀어 있다. 바다 쪽에서 갈매기 소리가 들린다.'),
    think('첫 출근이라 십 분 일찍 나왔다. 늦어서 허둥대는 것보다, 일찍 와서 기다리는 게 낫다.'),

    bg('hall', 'morning'),
    amb('cafe'),
    show({ left: 'jieun:normal', right: 'owner:normal' }),
    say('owner', 'normal', '왔어요. 일찍 왔네요.'),
    say('owner', 'normal', '가게 여는 순서부터 해요. 매일 아침 똑같은 순서로 해요.'),
    mini('routine', { id: 'spring_2_open', kind: 'open', title: '가게 열기' }),
    say('owner', 'smile', '잘했어요. 순서를 지키면, 바쁜 날에도 손이 먼저 기억해요.'),
    narr('컵 선반이 높아서, 나는 까치발을 하고 컵을 꺼낸다. 사장님이 그런 나를 잠깐 보고, 아무 말 없이 고개를 돌린다.'),
    say('owner', 'normal', '이 카페는 서른 해 됐어요. 손님은 거의 다 이 동네 사람이에요.'),
    say('owner', 'normal', '단골들은 말을 많이 안 해요. 그 대신 손이랑 눈이 말을 해요.'),
    say('owner', 'normal', '얼굴과 늘 마시는 것을 기억해 둬요. 그리고 그 사람이 무엇을 보는지 잘 봐요.'),
    guide('hud-recipe', '레시피는 위쪽 [레시피]를 누르면 언제든 볼 수 있어요.', 1),

    // 해순 할머니
    sfx('bell'),
    narr('문 위의 종이 딸랑 울린다. 오늘의 첫 손님이다.'),
    show({ left: 'jieun:normal', right: 'haesun:normal' }),
    cg('spring_haesun_first'),
    narr('은빛 머리의 할머니가 천천히 들어온다. 메뉴판은 보지도 않고, 곧장 창가 자리로 간다.'),
    cg(null),
    say('haesun', 'normal', '새 사람이네. 사장님이 드디어 사람을 구했구나.'),
    say('jieun', 'nervous', '안녕하세요. 오늘부터 여기서 일하는 지은이에요.'),
    say('haesun', 'smile', '그래요. 따뜻한 우유 두 잔 줘요.'),
    think('두 잔. 혼자 오셨는데, 누가 오시기로 했을까.'),
    mini('brew', {
      id: 'spring_2_haesun', title: '해순 할머니의 우유', level: 'normal',
      book: ['warm_milk', 'americano'],
      orders: [
        { who: 'haesun', say: '따뜻한 우유 두 잔 줘요.', menu: 'warm_milk', temp: 'hot', togo: false, count: 2, ask: ['togo'], reply: { togo: '여기서 마셔요. 늘 앉는 창가에서.' } },
        { who: 'haesun', say: '한 잔 더, 똑같이요.', menu: 'warm_milk', temp: 'hot', togo: false, more: true },
      ],
    }),
    term('here'), // 말 사전: 처음으로 '드시고 가세요?'를 물어본 잔(매장)
    show({ left: 'jieun:normal', right: 'owner:normal' }),
    say('owner', 'normal', '할머니 자리는 창가예요. 쟁반에 담아서 가져다드려요.'),
    say('owner', 'normal', '천천히 걸어요. 우유가 출렁이면 넘쳐요.'),
    mini('tray', { id: 'spring_2_tray', title: '창가로 가져가기', items: [{ icon: 'milk', name: '따뜻한 우유' }, { icon: 'milk', name: '따뜻한 우유' }], to: '창가 자리' }),
    bg('hall', 'spring'),
    show({ left: 'jieun:normal', right: 'haesun:normal' }),
    respond('haesun', 'spring_cup2'),
    show({ left: 'jieun:normal', right: 'owner:normal' }),
    think('빈 의자는 누구의 자리일까. 사장님은 알고 계실 것 같다.'),
    say('owner', 'normal', '할머니 이야기는, 할머니가 하고 싶을 때 하실 거예요.'),
    say('owner', 'normal', '우리는 묻지 않고, 우유를 따뜻하게 하면 돼요.'),

    // 금 씨: 서두르다 컵을 깸 → 숨은 장면 1
    sfx('door'),
    show({ left: 'jieun:normal', right: 'geum:normal' }),
    narr('정장을 입은 아저씨가 휴대전화를 보면서 급하게 들어온다. 문도 다 닫지 않았다.'),
    say('geum', 'normal', '아이스 아메리카노요. 가져갈 거예요.'),
    say('geum', 'angry', '빨리요! 아홉 시 배를 타야 해요.'),
    narr('"빨리"라는 말에, 도시 카페의 줄이 떠오른다. 나도 모르게 손이 빨라지고, 컵을 집는 손끝이 떨린다.'),
    sfx('glass_break'),
    fx('shake'),
    narr('쨍그랑. 손에서 미끄러진 유리컵이 바닥에서 깨졌다.'),
    show({ left: 'jieun:surprised', right: 'geum:surprised' }),
    say('geum', 'surprised', '아이고, 참. 이러다 배 놓치겠네.'),
    think('또다. 여기서도, 그것도 첫날에.'),
    show({ left: 'jieun:sad', right: 'owner:normal' }),
    narr('사장님이 다가온다. 혼낼 줄 알았는데, 말없이 빗자루를 내민다.'),
    say('owner', 'normal', '컵은 깨지라고 있어요.'),
    seen(1),
    say('owner', 'normal', '손 다치지 않게 조심해서 쓸어요. 그리고 천천히, 다시 만들어요.'),
    act('빗자루로 조각을 쓸기', 'mop', 'sweep'),
    think('천천히, 다시. 서두르면 또 깨니까, 하나씩 순서대로 하자.'),
    mini('brew', {
      id: 'spring_2_geum', title: '금 씨의 아메리카노', level: 'normal',
      orders: [
        { who: 'geum', say: '아이스 아메리카노요. 가져갈 거예요.', menu: 'americano', temp: 'iced', togo: true, thanks: '…늦었지만, 맛은 괜찮네요.' },
      ],
    }),
    term('togo'), // 말 사전: 처음 가져가는 잔(포장)
    show({ left: 'jieun:normal', right: 'geum:normal' }),
    say('geum', 'normal', '내일은 좀 빨리 해요. 나는 매일 아침 이 시간이에요.'),
    leave('geum'),
    sfx('door'),
    think('내일도 오신다. 빨리 하려다 깨지 않게, 미리 컵을 꺼내 둘까.'),

    // 마감
    bg('hall', 'evening'),
    bgm('warm'),
    place('봄 저녁 19:00', '마감'),
    show({ left: 'jieun:normal', right: 'owner:normal' }),
    mini('wash', { id: 'spring_2_wash' }),
    say('owner', 'normal', '닫기 전에 가게를 한 번 둘러봐요.'),
    say('owner', 'normal', '무엇이 어디 있는지 알아 두면, 바쁠 때 손이 덜 헤매요.'),
    mini('lookaround', {
      id: 'spring_2_look', title: '닫을 때 둘러보기', bg: ['hall', 'evening'],
      spots: [
        { name: '창가 자리', icon: 'chair', x: 24, y: 60, lines: ['오늘 할머니가 앉아 계시던 창가 자리다. 할머니는 빈 자리에 우유를 한 잔 놓아 두셨다.', { t: 'think', text: '빈 자리에 우유를 두신 까닭이 무엇일까.' }] },
        { name: '문 위의 종', icon: 'bell_call', x: 75, y: 21, lines: ['손님이 문을 열면 딸랑 울리는 종이다. 오래되어서 소리가 부드럽다.', { t: 'think', text: '종소리가 나면 고개를 들고 먼저 인사하자.' }] },
        { name: '칠판', icon: 'memo', x: 83, y: 32, lines: ['오늘의 메뉴가 반듯한 글씨로 적혀 있다.', { t: 'think', text: '사장님 글씨는 자로 잰 것처럼 곧다.' }] },
        { name: '빗자루', icon: 'mop', x: 62, y: 70, lines: ['아침에 깨진 컵을 쓸었던 빗자루다. 손잡이가 반질반질하게 닳아 있다.', { t: 'think', text: '사장님도 처음에는 컵을 많이 깨 보셨을까.' }] },
        { name: '사장님의 잔', icon: 'milk', x: 92, y: 42, lines: ['하얀 잔 하나가 선반에 따로 놓여 있다. 다른 잔보다 조금 오래되어 보인다.', { t: 'think', text: '어제 저녁, 사장님이 혼자 들고 계시던 그 잔이다.' }] },
      ],
    }),
    narr('불을 하나만 남기고, 사장님이 따뜻한 우유를 데워 그 하얀 잔에 붓는다.'),
    say('jieun', 'normal', '사장님은 왜 마감 뒤에 우유를 드세요? 어제도 드시던데요.'),
    term('closing'), // 말 사전: '마감'이 처음 말로 나온 곳
    say('owner', 'normal', '…하루를 닫는 잔이에요. 무슨 일이 있었든, 이걸 다 마시면 오늘은 끝난 거예요.'),
    cg(null),
    think('하루를 닫는 잔. 컵을 깬 오늘도, 이제 끝났다.'),
    // 봄 3일은 새벽 다섯 시 오십 분에 문을 엶: 그 날 첫머리가 이 말을 되새김(2026-11-07 사용자 "봄 2일의 끝에 내일 8시 오라고 말한다 … 모순", 검수 13.74)
    say('owner', 'normal', '수고했어요. 내일은 여섯 시까지 와요.'),
    say('owner', 'normal', '새벽 손님이 있어요.'),
    motion('jieun', 'bow'),
    think('사장님은 오늘 한 번도 화내지 않으셨다. 내일은 서두르지 않고 해 보자.'),
    end(),
  ],
};
