# Listening: what a clip says (Whisper, on this machine), and how close that is to the text it should say
import re,subprocess,difflib,numpy as np,sherpa_onnx
D='/home/claude/v2work/asr/sherpa-onnx-whisper-turbo/'
SR=16000
def norm(s):
    s=re.sub(r'\[[^\]]*\]','',s); s=re.sub(r'[\u064B-\u0652\u0640\u0670]','',s); s=re.sub(r'[أإآٱ]','ا',s)
    s=s.replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('ء','').replace('گ','ق').replace('چ','ج')
    s=re.sub(r'[^\u0621-\u064A0-9a-z]','',s.lower()); return s
_rec=None
def hear(x):
    global _rec
    if _rec is None: _rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'turbo-encoder.int8.onnx',decoder=D+'turbo-decoder.int8.onnx',tokens=D+'turbo-tokens.txt',language='ar',task='transcribe',num_threads=2,tail_paddings=-1)
    a=np.concatenate([np.zeros(4800,np.float32),x,np.zeros(8000,np.float32)]); s=_rec.create_stream(); s.accept_waveform(SR,a); _rec.decode_stream(s); return s.result.text.strip()
def pcm(f): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
def sim(a,b):
    if not a or not b: return 0
    return difflib.SequenceMatcher(None,a,b).ratio()
