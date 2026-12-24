"""
강 씨의 양복 차림 웃는 얼굴(kang-suit_smile): 양복 그림의 머리만 원래 웃는 그림(kang_smile)의 머리로 바꿈(2026-12-24, 검수 13.129).
양복 그림은 kang_normal 을 참조로 옷만 바꾼 것이라 머리 자리가 kang_smile 과 한 점도 어긋나지 않음 → 웃는 얼굴을 새로 만들지 않아 얼굴이 흔들리지 않음.
  python -X utf8 tools/make-kang-suit-smile.py  →  assets/_src/stand/kang-suit_{normal,smile}.png  →  npm run images
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SRC = Path(__file__).resolve().parents[1] / 'assets' / '_src'
suit = Image.open(SRC / 'ref' / 'kang_suit_flow.png').convert('RGB')
smile = Image.open(SRC / 'stand' / 'kang_smile.jpg').convert('RGB')

# Flow 표시(오른쪽 아래 흐린 별)와 종이 티: 바탕을 흰색으로
ImageDraw.Draw(suit).rectangle((600, 1190, 767, 1375), fill=(255, 255, 255))

# 머리(털모자 · 귀 · 턱선): 768×1376 자리. 목과 옷깃은 양복 그림 그대로
HEAD = [(285, 40), (485, 40), (485, 205), (462, 236), (441, 238), (437, 254), (430, 266), (419, 277), (404, 289), (385, 297),
        (362, 292), (350, 283), (343, 275), (334, 265), (328, 250), (322, 236), (300, 214), (285, 200)]
mask = Image.new('L', (suit.width * 4, suit.height * 4), 0)
ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in HEAD], fill=255)
mask = mask.resize(suit.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))

suit.save(SRC / 'stand' / 'kang-suit_normal.png')
Image.composite(smile, suit, mask).save(SRC / 'stand' / 'kang-suit_smile.png')
print('kang-suit_normal · kang-suit_smile')
