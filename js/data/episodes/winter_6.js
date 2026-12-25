/**
 * 겨울 6일 · 세 번째 잔: 손녀와 함께 온 해순 할머니(대응 H5) → (해순 3단계) 남편의 마지막 주문 "우유 두 잔"
 * → (노 씨 · 은주 · 지안 3단계) 처음 떨린 날, 일주일의 말, 지은의 손을 그린 종이
 */

import { bg, bgm, amb, sfx, big, place, show, enter, leave, say, narr, think, cg, mini, respond, onlyIf, secret, motion, face, end, info } from '../../core/dsl.js';

const WINTER_BOOK = ['americano', 'latte', 'warm_milk', 'hand_drip', 'strawberry_milk', 'yuja_tea', 'greentea_latte', 'vanilla_latte', 'decaf_latte', 'barley_tea', 'cocoa', 'mix_coffee'];

export default {
  id: 'winter_6',
  act: 4, season: 'winter', day: 6,
  label: '겨울 6일',
  title: '세 번째 잔',
  when: '겨울 · 오후',
  goal: '그 사람에게 소중한 것을 기억해요.',
  schedule: [],
  skills: [],
  standards: ['[12진로04-05]', '[12진로02-01]'],
  diary: '해순 할머니가 손녀를 데려왔다. 빈 의자는 돌아가신 할아버지의 자리였다. 할머니는 날마다 우유 한 잔으로 할아버지를 기억한다.',
  script: [
    big('겨울 · 6일', '세 번째 잔'),
    bg('hall', 'winter'),
    amb('cafe'),
    bgm('warm'),
    place('겨울 오후 15:00', '바닷가 마을 카페'),
    info('오늘의 칠판', '눈이 펑펑 오는 오후예요.', 'menu'), // 재미 개편 Q-43: 오늘 하나 달라지는 것(미리 알고 시작)
    show({ left: 'jieun:normal', center: 'haesun:smile', right: 'granddaughter:smile' }),
    sfx('bell'),
    respond('haesun', 'winter_granddaughter'),
    ...onlyIf({ pick: 'haesun.winter_granddaughter=three_cups|two_cups' },
      mini('brew', {
        id: 'winter_6_three', title: '세 잔', level: 'normal', book: WINTER_BOOK,
        orders: [
          { who: 'haesun', say: '늘 먹던 거요.', menu: 'warm_milk', temp: 'hot', togo: false, usual: true },
          { who: 'granddaughter', say: '저도 따뜻한 우유요!', menu: 'warm_milk', temp: 'hot', togo: false, thanks: '할머니 거랑 똑같다!' },
          { who: 'haesun', say: '한 잔 더요. 그 자리 거.', menu: 'warm_milk', temp: 'hot', togo: false, more: true, thanks: '고마워요.' },
        ],
      }),
    ),
    ...onlyIf({ pick: 'haesun.winter_granddaughter=wait_order' },
      mini('brew', {
        id: 'winter_6_two', title: '늘 먹던 거', level: 'normal', book: WINTER_BOOK,
        orders: [
          { who: 'haesun', say: '늘 먹던 거요.', menu: 'warm_milk', temp: 'hot', togo: false, usual: true },
          { who: 'haesun', say: '한 잔 더, 똑같이.', menu: 'warm_milk', temp: 'hot', togo: false, more: true },
        ],
      }),
    ),
    ...onlyIf({ pick: 'haesun.winter_granddaughter=three_cups|two_cups' },
      mini('tray', { id: 'winter_6_tray3', title: '창가로 세 잔', items: [{ icon: 'milk', name: '따뜻한 우유' }, { icon: 'milk', name: '따뜻한 우유' }, { icon: 'milk', name: '따뜻한 우유' }], to: '창가 자리' }),
      narr('한 잔은 할머니 앞에, 한 잔은 손녀 앞에, 그리고 한 잔은 빈 의자 앞에 놓는다.'),
    ),
    ...onlyIf({ pick: 'haesun.winter_granddaughter=wait_order' },
      mini('tray', { id: 'winter_6_tray2', title: '창가로 두 잔', items: [{ icon: 'milk', name: '따뜻한 우유' }, { icon: 'milk', name: '따뜻한 우유' }], to: '창가 자리' }),
      narr('할머니는 한 잔을 빈 의자 앞으로 옮기고, 남은 한 잔을 손녀와 나눠 마신다.'),
    ),

    // 모두에게: 빈 의자는 돌아가신 할아버지의 자리(2026-11-01 사용자 '두 잔의 까닭이 서야 한다' → 검수 13.25)
    show({ left: 'jieun:normal', center: 'haesun:smile', right: 'granddaughter:smile' }),
    cg('winter_granddaughter_cup'), // 2026-12-25 그림 더하기(검수 13.134): 잔의 수는 대응마다 달라 빈 의자 앞의 한 잔만 그림
    narr('손녀가 빈 의자 앞의 잔을 보다가, 나에게 작게 말한다.'),
    say('granddaughter', 'normal', '할아버지는 제가 아기 때 돌아가셨대요. 그래도 할머니는 여기 오면 할아버지 우유를 꼭 시킨대요.'),
    think('빈 의자는 돌아가신 할아버지의 자리였다. 할머니는 날마다 우유 한 잔으로 할아버지를 기억하고 계셨구나.'),
    cg(null),

    // 해순 3단계: 남편의 마지막 주문(왜 우유 두 잔인지)
    ...onlyIf({ trust: { haesun: '>=7' } },
      show({ left: 'jieun:normal', center: 'haesun:smile', right: 'granddaughter:smile' }),
      narr('손녀가 창밖의 눈사람을 보러 나간다. 할머니가 조용히 나를 부른다.'),
      cg('haesun_secret'),
      say('haesun', 'normal', '지은 씨, 내가 왜 늘 우유 두 잔을 시키는지 이야기해 줄까요.'),
      say('haesun', 'normal', '그 사람은 늘 블랙만 마셨어요. 나는 우유고요.'),
      say('haesun', 'normal', '그런데 마지막으로 여기 온 날, 그 사람이 우유를 두 잔 시켰어요.'),
      say('haesun', 'smile', '"오늘은 당신이랑 같은 걸로." 그게 그 사람의 마지막 주문이었어요.'),
      say('haesun', 'smile', '그래서 나는 지금도 두 잔을 시켜요. 그 사람 주문대로요.'),
      secret('haesun'),
      think('봄부터 내가 빈 의자 앞에 놓아 온 잔이다. 내일은 그 잔을 놓으면서, 할아버지께도 인사를 드려야겠다.'),
      cg(null),
    ),

    // 노 씨 3단계: 처음 떨린 날
    ...onlyIf({ trust: { noh: '>=7' } },
      show({ left: 'jieun:normal', right: 'noh:normal' }),
      sfx('bell'),
      narr('노 씨가 들어와, 사장님 자리 위의 랜턴을 올려다본다.'),
      cg('noh_secret'),
      say('noh', 'normal', '사장 손이 처음 떨린 날, 내가 옆에 있었어.'),
      say('noh', 'normal', '그날도 사장이 그 잔을 탔는데, 숟가락이 떨리더라. 둘 다 아무 말도 안 했어.'),
      say('noh', 'normal', '그다음 날 이 랜턴을 나한테 맡기더라. "가게 불 꺼지면 네가 켜라."'),
      say('noh', 'smile', '그런데 이번에는 네가 먼저 켰더라.'),
      secret('noh'),
      think('정전 밤에 노 씨가 꼭 그 못에 랜턴을 걸려고 하신 이유를, 이제야 알았다.'),
      cg(null),
      leave('noh'),
    ),

    // 은주 3단계: 일주일의 말
    ...onlyIf({ trust: { eunju: '>=7' } },
      show({ left: 'jieun:normal', right: 'eunju:smile' }),
      sfx('bell'),
      say('eunju', 'normal', '지은 씨, 여름에 내가 처음 왔던 날 기억나요?'),
      cg('eunju_secret'), // 그림은 여름 3일 은주가 처음 온 날(2026-11-06): 그날을 떠올리는 말 뒤에 띄움
      say('eunju', 'normal', '그 전 일주일 동안, 나는 어른이랑 말한 적이 한 번도 없었어요.'),
      say('eunju', 'smile', '여기서 지은 씨랑 나눈 말이, 그 주의 첫 대화였어요.'),
      secret('eunju'),
      think('그날 나는 커피가 식은 것만 걱정했다. 은주 씨에게는 일주일 만에 처음 하는 이야기였구나.'),
      cg(null),
      leave('eunju'),
    ),

    // 지안 3단계: 지은의 손
    ...onlyIf({ trust: { jian: '>=7' } },
      show({ left: 'jieun:normal', right: 'jian:smile' }),
      sfx('bell'),
      narr('지안이 들어와 스케치북을 펴서, 나에게 내민다.'),
      cg('jian_secret'),
      narr('종이에 손 하나가 그려져 있다. 드리퍼 위로 천천히 물을 붓는 손이다.'),
      say('jian', 'smile', '지은 씨 손이에요. 정전 밤에 촛불 옆에서 그렸어요.'),
      say('jian', 'smile', '천천히 움직여서, 그리기 좋았어요. 일 년 만에 처음으로 끝까지 그린 그림이에요.'),
      secret('jian'),
      think('내 느린 손이 그림이 되었다. 도시 카페에서는 이 손 때문에 늘 미안했는데.'),
      cg(null),
      leave('jian'),
    ),

    bg('hall', 'evening'),
    place('겨울 저녁 19:00', '마감'),
    show({ center: 'jieun:smile' }),
    mini('wash', { id: 'winter_6_wash' }),
    narr('눈이 완전히 그쳤다. 하늘이 맑다.'),
    narr('창가 의자 위에, 할머니가 두고 간 담요가 곱게 개켜져 있다.'),
    think('내일은 맑다고 한다. 왠지 좋은 일이 있을 것 같다.'),
    motion('jieun', 'nod'),
    end(),
  ],
};
