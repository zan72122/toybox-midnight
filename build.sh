#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist .cache
g++ -std=c++17 -O3 src/bake.cpp -o .cache/bake
.cache/bake > .cache/probes
python3 - <<'PY'
from pathlib import Path
from base64 import b64encode
three, exports=Path('vendor/three.module.min.js').read_text().rsplit('export{',1)
pairs=[p.strip().split(' as ') for p in exports.split('}')[0].split(',')]
lib=three+'return {'+','.join(p[-1]+':'+p[0] for p in pairs)+'}'
code='\n'.join(Path('src/'+p+'.js').read_text() for p in ['engine','room','plush','magic','party','garden','flight','friends','wonders','play','game'])
html="""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover">
<title>真夜中のおもちゃ箱・いのちのキラキラ魔法</title>
<style>*{margin:0;touch-action:none;user-select:none}body{background:#121932;overflow:hidden}canvas{display:block;cursor:pointer}</style>
<body><script type="module">
const THREE=(()=>{"""+lib+"})();\nconst baked='"+b64encode(Path('.cache/probes').read_bytes()).decode()+"';\n"+code+"</script></body></html>"
Path('dist/index.html').write_text(html)
print(len(html),'chars')
PY
