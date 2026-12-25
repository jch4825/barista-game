/**
 * 겨울 3일 · 마지막 배달: 방학이라 딸과 함께 온 한 씨(대응 Han5) → (수민 3단계) 지은 앞에서 합격 통지서를 엶
 * → 마감 무렵, 빈 가방의 박 씨(대응 D5) → 겨울에도 아이스
 */

import { bg, bgm, amb, sfx, big, place, show, enter, leave, say, narr, think, cg, mini, respond, onlyIf, secret, motion, face, end, info } from '../../core/dsl.js';

const WINTER_BOOK = ['americano', 'latte', 'warm_milk', 'hand_drip', 'strawberry_milk', 'yuja_tea', 'greentea_latte', 'vanilla_latte', 'decaf_latte', 'barley_tea', 'cocoa', 'mix_coffee'];

export default {
  id: 'winter_3',
  act: 4, season: 'winter', day: 3,
  label: '겨울 3일',
  title: '마지막 배달',
  when: '겨울 · 새벽',
  goal: '끝나는 날에도 평소처럼, 따뜻하게 맞아요.',
  schedule: [],
  skills: [],
  standards: ['[12진로04-05]', '[12진로05-04]'],
  diary: '한 씨가 딸과 함께 왔다. 마감 무렵, 박 씨가 마지막 배달을 마치고 왔다. 빈 가방을 못에 걸었다.',
  script: [
    big('겨울 · 3일', '마지막 배달'),
    bg('hall', 'winter'),
    amb('cafe'),
    bgm('morning'),
    place('겨울 새벽 06:10', '바닷가 마을 카페'),
    info('오늘의 칠판', '겨울 방학이 시작됐어요.', 'menu'), // 재미 개편 Q-43: 오늘 하나 달라지는 것(미리 알고 시작)
    show({ left: 'jieun:normal', center: 'han:normal', right: 'han_daughter:normal' }),
    sfx('bus'),
    sfx('bell'),
    narr('겨울 방학, 여섯 시 십 분에 한 씨가 들어온다. 오늘은 그 뒤로 패딩을 입은 아이가 따라 들어온다.'), // 대응 장면에 있던 것을 주문 앞으로(검수 13.97)
    mini('brew', {
      id: 'winter_3_han', title: '한 씨의 늘 먹던 거', level: 'normal', book: WINTER_BOOK,
      orders: [{ who: 'han', say: '늘 먹던 거요. 오늘은 가져가지 않고 여기서 마실게요.', menu: 'vanilla_latte', temp: 'hot', togo: false, usual: true, thanks: '고마워요.' }],
    }),
    respond('han', 'winter_daughter'),
    ...onlyIf({ pick: 'han.winter_daughter=ask_daughter|tell_dad' },
      mini('brew', {
        id: 'winter_3_cocoa', title: '딸의 코코아', level: 'normal', book: WINTER_BOOK,
        orders: [{ who: 'han_daughter', say: '코코아요. 따뜻하게요.', menu: 'cocoa', temp: 'hot', togo: false, thanks: '맛있어요!' }],
      }),
    ),
    narr('두 사람이 나란히 앉아 창밖의 눈을 본다. 그런데 10분이 지나도 한 씨는 일어나지 않는다.'),
    say('han', 'smile', '사실 오늘은 동료가 버스를 대신 넣어 준대요. 딸이랑 천천히 가도 돼요.'),
    think('한 씨가 처음으로 10분보다 오래 앉아 계신다. 벽시계는 이제 아무도 보지 않는다.'),
    leave('han'),
    leave('han_daughter'),

    // 수민 3단계: 합격 통지서
    place('겨울 오전 11:00', '바닷가 마을 카페'),
    ...onlyIf({ trust: { sumin: '>=7' } },
      show({ left: 'jieun:normal', right: 'sumin:nervous' }),
      sfx('bell'),
      narr('수민이 들어와, 카운터 바로 앞 의자에 앉는다. 그리고 어제 들고 왔던 봉투를 꺼낸다.'),
      say('sumin', 'normal', '여기서 열고 싶었어요. 혼자 열면 무서울 것 같아서.'),
      cg('sumin_secret'),
      narr('수민이 봉투를 뜯는다. 종이를 펴서 읽다가, 첫 줄로 돌아가 다시 읽는다.'),
      say('sumin', 'smile', '…합격이에요.'),
      say('jieun', 'smile', '축하해요, 수민 씨. 정말 축하해요.'),
      say('sumin', 'normal', '봄이 되면 떠나요. 바다가 없는 도시로요.'),
      say('sumin', 'smile', '무서웠는데, 여기서 열어서 다행이에요.'),
      secret('sumin'),
      think('혼자 열면 무서울 것 같던 봉투를, 수민은 여기까지 들고 왔다. 봄이 되면 늘 앉던 그 구석 자리가 비겠구나.'),
      cg(null),
      leave('sumin'),
    ),
    ...onlyIf({ trust: { sumin: '<7' } },
      show({ left: 'jieun:normal', right: 'haesun:smile' }),
      sfx('bell'),
      say('haesun', 'smile', '지은 씨, 그 고3 학생 있잖아요. 대학에 붙어서 봄에 떠난대요.'),
      think('수민은 집에서 봉투를 열었구나, 정말 잘됐다. 떠나기 전에 한 번 더 들러 주면 좋겠다.'),
      leave('haesun'),
    ),

    // 마감: 박 씨의 마지막 배달
    bg('hall', 'evening'),
    amb('cafe'),
    bgm('warm'),
    place('겨울 저녁 18:50', '마감 무렵'),
    show({ left: 'jieun:normal', right: 'do:normal' }),
    narr('문에 "오늘 영업 끝" 팻말을 걸었다. 오늘은 눈이 와서 손님이 일찍 끊겼다.'),
    respond('do', 'winter_last'),
    narr('박 씨가 카페 앞으로 온 마지막 우편 한 통을 직접 건넨다. 서른 해 동안 매일 하던 일이다.'),
    say('do', 'smile', '늘 먹던 거 줄래요? 겨울에도 아이스로.'),
    mini('brew', {
      id: 'winter_3_do', title: '마지막 날의 아이스 아메리카노', level: 'normal', book: WINTER_BOOK,
      orders: [{ who: 'do', say: '늘 먹던 거요. 겨울에도 아이스.', menu: 'americano', temp: 'iced', togo: false, usual: true, thanks: '이거지. 서른 해 동안 이걸로 버텼어요.' }],
    }),
    cg('winter_do_bag'), // 2026-12-25 그림 더하기(검수 13.134)
    narr('박 씨가 납작해진 빈 가방을 내려다본다.'),
    say('do', 'normal', '내일부터는 갈 데가 없네. 허허.'),
    cg(null),
    narr('박 씨가 웃는다. 그런데 눈은 웃지 않는다.'),
    leave('do'),
    sfx('door'),
    show({ center: 'jieun:normal' }),
    mini('wash', { id: 'winter_3_wash' }),
    think('내일도 오시면 좋겠다. 우편이 없어도, 앉으실 의자는 늘 그 자리에 있다.'),
    motion('jieun', 'nod'),
    end(),
  ],
};
