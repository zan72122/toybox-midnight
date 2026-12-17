"""Compare the same view with and without the C++ light probes (Pillow)."""
from PIL import Image, ImageChops, ImageStat
from pathlib import Path
import sys
folder = Path(sys.argv[1] if len(sys.argv)>1 else 'shots/03')
garden = (folder/'sky-plain.png').exists()
if garden or (folder/'party-plain.png').exists():
    regions = [('sky',(755,40,964,228)), ('carpet',(687,143,899,352))] if garden else [
        ('party',(246,265,597,442)), ('dressup',(420,420,687,706))]
    for shot, rect in regions:
        with Image.open(folder/(shot+'.png')) as img, Image.open(folder/(shot+'-plain.png')) as raw:
            assert img.size==raw.size
            for name, bounds in [('whole',None),('island' if garden else 'table',rect)]:
                x,y=img.convert('L').crop(bounds),raw.convert('L').crop(bounds)
                delta=ImageStat.Stat(ImageChops.difference(x,y)).mean[0]
                print(f'{shot} {name:6} baked={ImageStat.Stat(x).mean[0]:.2f} raw={ImageStat.Stat(y).mean[0]:.2f} mean absolute delta={delta:.2f}/255')
                assert delta>0
    sys.exit()
with Image.open(folder/'wide.png') as a, Image.open(folder/'no-bake.png') as b:
    assert a.size==b.size
    a,b = a.convert('L'),b.convert('L')
    for name,rect in [('whole',None),('shelf', (774,82,976,271)), ('skirting',(165,327,311,405)), ('window',(478,11,597,132))]:
        x,y = a.crop(rect),b.crop(rect)
        diff=ImageStat.Stat(ImageChops.difference(x,y))
        print(f'{name:12} baked={ImageStat.Stat(x).mean[0]:.2f} raw={ImageStat.Stat(y).mean[0]:.2f} mean absolute delta={diff.mean[0]:.2f}/255')
