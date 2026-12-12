#!/usr/bin/env python3
"""Records every line in lines.json that voices.json does not have yet, in Noura's voice.
usage: record.py lines.json voices.json   (adds the new clips to voices.json in place)
Runs anywhere edge-tts can reach its service; uses HTTPS_PROXY when it is set."""
import asyncio, base64, json, os, sys
import edge_tts

VOICE, RATE, PITCH = 'ar-KW-NouraNeural', '-5%', '+8Hz'


async def one(voweled):
    kw = {'proxy': os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}
    data = b''
    async for ch in edge_tts.Communicate(voweled, VOICE, rate=RATE, pitch=PITCH, **kw).stream():
        if ch['type'] == 'audio': data += ch['data']
    return data


async def main(lines_path, voices_path):
    lines = json.load(open(lines_path, encoding='utf-8'))
    voices = json.load(open(voices_path, encoding='utf-8'))
    todo = [(t, v) for t, v in lines if t not in voices]
    print(len(todo), 'to record')
    for k, (t, v) in enumerate(todo):
        for attempt in range(3):
            try:
                mp3 = await one(v); break
            except Exception as e:
                print('retry', t, e); await asyncio.sleep(2)
        else:
            continue
        voices[t] = base64.b64encode(mp3).decode()
        print(f'{k + 1}/{len(todo)} {t} {len(mp3) // 1024} KB')
        json.dump(voices, open(voices_path, 'w', encoding='utf-8'), ensure_ascii=False)


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1], sys.argv[2]))
