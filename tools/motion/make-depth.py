"""장면 그림의 원근 지도(2.5D 카메라 움직임용) 만들기: assets/cg/cg_{id}.jpg → assets/depth/{cg_id}.webp

엔딩의 모션 그래픽(js/ui/motion.js)이 그림 한 장을 앞 · 뒤로 나눠 움직일 때 씁니다. 밝을수록 가까운 곳.
모델은 Depth Anything V1 Large(Apache-2.0). 이 컴퓨터의 허깅페이스 저장소에 이미 있는 것만 쓰고 내려받지 않습니다.
그림을 바꾸면 그 그림의 원근 지도도 다시 만듭니다(그림과 지도가 어긋나면 윤곽이 찢어져 보임).

  "C:/AI/Voice Generator-Local/.venv/Scripts/python.exe" -X utf8 tools/motion/make-depth.py [cg_eye_9 …]   (이름이 없으면 그림보다 오래된 것만)
"""
import os, sys
from pathlib import Path
os.environ['HF_HUB_OFFLINE'] = '1'; os.environ['TRANSFORMERS_OFFLINE'] = '1'
import numpy as np, torch
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'assets/cg', ROOT / 'assets/depth'
W, H = 1024, 576          # 지도 크기
IW, IH = 14 * 82, 14 * 46  # 모델에 넣는 크기(16:9 에 가까운 14의 배수)
MEAN, STD = np.array([.485, .456, .406], np.float32), np.array([.229, .224, .225], np.float32)


def box(a, r):
    k = 2 * r + 1
    p = np.pad(a, ((r + 1, r), (r + 1, r)), mode='edge').cumsum(0).cumsum(1)
    return (p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k]) / (k * k)


def guided(g, d, r=6, eps=4e-4):
    """그림의 윤곽선에 지도의 가장자리를 맞춤(guided filter)"""
    mg, md = box(g, r), box(d, r)
    a = (box(g * d, r) - mg * md) / (box(g * g, r) - mg * mg + eps)
    b = md - a * mg
    return box(a, r) * g + box(b, r)


def main():
    names = [n if n.startswith('cg_') else f'cg_{n}' for n in sys.argv[1:]]
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [SRC / f'{n}.jpg' for n in names] or [f for f in sorted(SRC.glob('cg_*.jpg')) if not (OUT / f'{f.stem}.webp').exists() or (OUT / f'{f.stem}.webp').stat().st_mtime < f.stat().st_mtime]
    if not todo:
        print('모두 새것입니다.'); return
    from transformers import AutoModelForDepthEstimation
    dev = 'cuda' if torch.cuda.is_available() else 'cpu'
    model = AutoModelForDepthEstimation.from_pretrained('LiheYoung/depth-anything-large-hf', local_files_only=True).to(dev).eval()
    for f in todo:
        im = Image.open(f).convert('RGB')
        x = (np.asarray(im.resize((IW, IH), Image.BICUBIC), np.float32) / 255 - MEAN) / STD
        t = torch.from_numpy(x.transpose(2, 0, 1))[None].to(dev)
        with torch.no_grad():
            d = model(pixel_values=t).predicted_depth
            d = d + torch.flip(model(pixel_values=torch.flip(t, [3])).predicted_depth, [2])  # 좌우를 뒤집어 한 번 더: 흔들림을 줄임
            d = torch.nn.functional.interpolate(d[None], size=(H, W), mode='bicubic', align_corners=False)[0, 0].float().cpu().numpy()
        lo, hi = np.percentile(d, .5), np.percentile(d, 99.5)
        d = np.clip((d - lo) / (hi - lo), 0, 1).astype(np.float64)
        g = np.asarray(im.convert('L').resize((W, H), Image.LANCZOS), np.float64) / 255
        d = np.clip(guided(g, d), 0, 1)
        m = Image.fromarray(np.rint(d * 255).astype(np.uint8))
        # 앞 물건을 조금 넓혀(윤곽선까지 앞 물건과 함께 움직이게) 살짝 부드럽게
        m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.1))
        m.save(OUT / f'{f.stem}.webp', quality=88, method=6)
        print(f.stem, (OUT / f'{f.stem}.webp').stat().st_size)


main()
