/**
 * 겨울 1일 · 첫눈: 첫눈 새벽, 마을에 퍼진 "배를 팔았대" 소문 속의 강 씨(대응 K5) → 눈사람이 된 금 씨
 * → 아침, 눈길에 늦은 버스를 기다리는 손님(여기서 마시려다 버스가 와서 가져가기로: 머그컵 → 종이컵에 옮겨 담기) → 오후, 밤새 아기 곁을 지킨 은주(대응 E4)
 */

import { bg, bgm, amb, sfx, big, place, show, leave, say, narr, think, cg, mini, respond, onlyIf, motion, face, end, info } from '../../core/dsl.js';

const WINTER_BOOK = ['americano', 'latte', 'warm_milk', 'hand_drip', 'strawberry_milk', 'yuja_tea', 'greentea_latte', 'vanilla_latte', 'decaf_latte', 'barley_tea', 'cocoa', 'mix_coffee'];

export default {
  id: 'winter_1',
  act: 4, season: 'winter', day: 1,
  label: '겨울 1일',
  title: '첫눈',
  when: '겨울 · 새벽',
  goal: '소문보다 그 사람을 봐요.',
  schedule: [],
  skills: [],
  standards: ['[12진로04-05]', '[12진로03-02]'],
  diary: '첫눈이 왔다. 강 씨에 대한 소문을 들었지만 묻지 않았다. 은주 씨는 밤새 한숨도 못 잤다고 했다.',
  script: [
    // 계절 사이 (2026-11-05 사용자: 계절마다 이야기는 일주일뿐이라, 그 사이 비어 있는 시간 동안 열심히 일했음을 서술로 알려 줌): 가을이 끝나고 첫눈이 오기까지
    bg('alley', 'morning'),
    amb('street'),
    bgm('morning'),
    narr('사장님이 손을 쉬러 가신 뒤로, 가게 문은 날마다 내가 열고 닫았다.'),
    cg('pass_autumn'),
    narr('새벽 다섯 시 오십 분에 불을 켜고, 사장님 수첩에 적힌 대로 한 잔씩 내렸다. 강 씨의 블랙도, 할머니의 우유 두 잔도 그대로였다.'),
    narr('혼자라서 서두르고 싶어지는 날도 있었다. 그럴 때마다 선반의 메모 "서두르면 쏟는다"를 보고, 숨을 한 번 고르고 다시 했다.'),
    narr('그렇게 가을이 끝나고 몇 주가 지났다. 바닷바람이 하루하루 차가워졌다.'),
    cg(null),
    big('겨울 · 1일', '첫눈'),
    bg('alley', 'morning'),
    amb('street'),
    bgm('morning'),
    place('겨울 새벽 05:45', '눈 내린 골목'),
    info('오늘의 칠판', '첫눈이 와요. 문 앞 길이 미끄러워요.', 'menu'), // 재미 개편 Q-43: 오늘 하나 달라지는 것(미리 알고 시작)
    show({ center: 'jieun:normal' }),
    narr('밤사이 첫눈이 와서, 골목이 하얗게 덮였다.'),
    narr('아직 아무도 지나가지 않은 눈길에, 내가 첫 발자국을 낸다.'),
    think('사장님은 겨울에 오신다고 하셨다. 이제 정말 겨울이다.'),
    bg('hall', 'winter'),
    amb('cafe'),
    show({ left: 'jieun:normal', right: 'kang:normal' }),
    sfx('bell'),
    respond('kang', 'winter_snow'),
    mini('brew', {
      id: 'winter_1_kang', title: '첫눈의 블랙', level: 'normal', book: WINTER_BOOK,
      orders: [{ who: 'kang', say: '블랙.', menu: 'hand_drip', togo: false, usual: true, thanks: '…좋네. 사장 맛이야.' }],
    }),
    narr('배가 나갈 시간이 되자, 강 씨는 오늘도 항구 쪽으로 걸어간다. 하얀 눈길에 발자국이 한 줄로 남는다.'),
    leave('kang'),

    // 금 씨의 아아(웃음 줄기 3/3: 겨울 — 눈사람)
    sfx('door'),
    show({ left: 'jieun:surprised', right: 'geum:normal' }),
    cg('winter_geum_snowman'), // 2026-12-25 그림 더하기(검수 13.134)
    narr('문이 열리고, 커다란 눈사람 하나가 들어온다.'),
    say('geum', 'normal', '아…아… 하나요.'),
    think('눈사람이 아니라 금 씨였다. 눈썹까지 하얗다.'),
    cg(null),
    mini('brew', {
      id: 'winter_1_geum', title: '눈사람의 아아', level: 'normal', book: WINTER_BOOK,
      orders: [{ who: 'geum', say: '아…아… 하나요.', menu: 'americano', temp: 'iced', togo: true, thanks: '으으… 역시 이거죠.' }],
    }),
    leave('geum'),

    // 버스를 기다리는 손님(손님이 마음을 바꿈 2/2, 2026-11-04 사용자, 검수 13.46): 눈길에 늦은 버스 → 여기서 마시며 기다리다 버스가 일찍 옴 → 머그컵 → 종이컵
    place('겨울 아침 08:30', '눈 오는 아침'),
    sfx('bell'),
    show({ left: 'jieun:normal', right: 'customer:normal' }),
    narr('큰 가방을 멘 손님이 어깨에 쌓인 눈을 털며 들어온다. 종점에서 버스를 기다리다가 손이 너무 시려서 들어왔다고 한다.'),
    say('customer', 'normal', '길이 미끄러워서 버스가 삼십 분쯤 늦는대요. 여기서 따뜻한 걸 마시면서 기다리려고요.'),
    mini('brew', {
      id: 'winter_1_bus', title: '버스를 기다리는 손님', level: 'normal', book: WINTER_BOOK,
      orders: [{ who: 'customer', say: '따뜻한 라테 하나요. 여기서 마실게요.', menu: 'latte', temp: 'hot', togo: false,
        change: { sfx: 'bus', say: '어, 버스가 생각보다 빨리 왔네요! 미안해요, 이건 가져갈게요.', thanks: '고마워요. 버스에서 두 손으로 감싸고 마실게요.' } }],
    }),
    sfx('door'),
    leave('customer'),
    narr('손님은 종이컵을 두 손으로 감싸 쥐고, 미끄러운 눈길을 조심조심 걸어 버스에 오른다.'),
    think('여기서 마시려던 잔도 사정이 바뀌면 가져가는 잔이 된다. 컵을 바꿔 담아 드리는 것도 손님에게 맞추는 일이구나.'),

    // 오후: 은주
    place('겨울 오후 14:00', '눈 오는 오후'),
    bgm('warm'),
    show({ left: 'jieun:normal', right: 'eunju:sad' }),
    sfx('bell'),
    respond('eunju', 'winter_tired'),
    ...onlyIf({ pick: 'eunju.summer_cold=thick_cup' },
      mini('brew', {
        id: 'winter_1_eunju', title: '은주 씨의 늘 먹던 거', level: 'normal', book: WINTER_BOOK,
        orders: [{ who: 'eunju', say: '늘 먹던 거요. 오늘은 아주 따뜻하게요.', menu: 'decaf_latte', temp: 'hot', togo: false, usual: true, cup: 'thick', thanks: '…따뜻하다. 고마워요.' }],
      }),
    ),
    ...onlyIf({ pick: 'eunju.summer_cold=reheat|take_baby|' },
      mini('brew', {
        id: 'winter_1_eunju_mug', title: '은주 씨의 늘 먹던 거', level: 'normal', book: WINTER_BOOK,
        orders: [{ who: 'eunju', say: '늘 먹던 거요. 오늘은 아주 따뜻하게요.', menu: 'decaf_latte', temp: 'hot', togo: false, usual: true, thanks: '…따뜻하다. 고마워요.' }],
      }),
    ),
    narr('은주 씨가 창가 자리에서 잠깐 눈을 붙인다. 유모차 속 아기도 새근새근 잔다.'),
    narr('나는 옆 탁자의 컵을 소리 나지 않게 치운다. 지금은 조용한 것이 가장 큰 도움이다.'),
    leave('eunju'),

    bg('hall', 'evening'),
    place('겨울 저녁 19:00', '마감'),
    show({ center: 'jieun:normal' }),
    narr('혼자 하는 마감이다. 창밖에는 눈이 그치지 않고 내린다.'),
    mini('wash', { id: 'winter_1_wash' }),
    narr('사장님의 하얀 잔을 닦아서, 늘 놓던 자리에 둔다.'),
    face('jieun', 'think'),
    think('사장님은 잘 지내실까. 가을에 떠나신 뒤로 연락이 한 번도 없다.'),
    think('사장님은 원래 말이 적으시니까. 소식이 없는 것도 사장님다운 일이다.'),
    motion('jieun', 'nod'),
    end(),
  ],
};
