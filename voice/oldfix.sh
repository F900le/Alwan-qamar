python3 refine.py /home/claude/el2/raw old_clips 'برافو يا قمر!' 'جات القطوة!' 'برافو! لقيتيه!' 'وين السمكة؟' 'هلا قموري!' 2>&1 | grep "→" > refine.log
python3 - <<'PY'
import json,base64
M=json.load(open('old_clips/map.json')); V=json.load(open('/home/claude/alwan-qamar/src/voices.json'))
N={k:base64.b64encode(open('old_clips/'+M[k]['f'],'rb').read()).decode() for k in V}
json.dump(N,open('voices_fixed.json','w'),ensure_ascii=False); print(len(N))
PY
rm -f /home/claude/v2work/asr/heard_fixed.json
cd /home/claude/v2work/asr && python3 asr.py /home/claude/q2/voice/voices_fixed.json heard_fixed.json > asr_fixed.log 2>&1
