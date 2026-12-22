# While the recording service is down: the nearest thing Lulu has already said, cut from the checked recordings of the first
# version. Every piece is heard again after cutting. usage: interim.py → ../assets/voice_interim/<id>.mp3 + text.json
import json,os,subprocess,sys,numpy as np
from align import pcm,norm,sim,hear,pieces,SR
Q=lambda k,w=None:(k,w); A=lambda *p:list(p); LET=Q('هلا قموري! أنا لولو. يلا نلعب؟','يلا نلعب'); TRY='يلا جرّبي'; COL=Q('يلا نلوّن! اختاري لون وارسمي','يلا نلون'); CLEV=Q('شاطرة! قصيتي أظافرك كلها!','شاطرة'); YAS=Q('يا سلام عليك يا قموري! كملتيها كلها!','يا سلام عليك يا قموري'); LOV='اشتقت لك يا قمر!'; WASH=Q('يلا نسوي شعرك! أول شي نغسله','أول شي نغسله'); VRY=Q('نشفت المناكير! حلوة مرة!','حلوة مرة'); FNG='لوّنيه بإصبعك!'; SEE='تعالي نشوف رسمتك!'; BR=Q('برافو! لقيتيه!','برافو')
M=dict(hi1=A('هلا قموري!'),hi2=A(LOV),w_spin=A(TRY),w_where=A('وش نلعب؟'),w_touch=A('وش نلعب؟'),l_tickle=A('مياو! أنا لولو!'),l_love=A(LOV),l_meow=A('مياو! أنا لولو!'),pl_balloons=A(Q('كم بالونة؟','بالونة')),pl_paint=A('التلوين'),pl_animals=A('الحيوانات'),pl_ducks=A('بطة'),pl_salon=A('يلا نتجهز!'),pl_music=A('يلا نرقص!'),pl_bed=A('قرّب وقت النوم!'),pl_draw=A('الرسم'),pl_letters=A('الحروف'),pl_shapes=A('الأشكال'),
go_balloons=A(LET),go_paint=A(COL),go_animals=A(LET),go_ducks=A(LET),go_cake=A(LET),go_salon=A('يلا نتجهز!'),go_music=A('يلا نرقص!'),go_bed=A('قرّب وقت النوم!'),go_draw=A(Q('يلا نلوّن! اختاري لون وارسمي','اختاري لون وارسمي')),go_letters=A(COL),go_shapes=A(LET),e_egg=A(Q('مفاجأة!','مفاجأة')),e_tap=A(TRY),e_new=A(Q('مفاجأة!','مفاجأة')),
ok1=A(CLEV),ok2=A(VRY),ok3=A(YAS),ok4=A(Q('ممتاز! شاطرة شاطرة يا قمر!','ممتاز')),ok5=A('برافو يا قمر!'),ok6=A(Q('الله الله! أشطر بنت في الدنيا!','الله الله')),ok7=A(Q('مبروك قموري! إنتي أشطر بنت!','إنتي أشطر بنت')),ok8=A(BR),
a_who=A(Q('مفاجأة!','مفاجأة')),a_find=A(TRY),a_yum=A(BR),a_all=A(YAS),b_go=A(TRY),b_big=A(TRY),b_count=A('كم بالونة؟'),p_who=A(TRY),p_go=A(FNG),p_wand=A(Q('مفاجأة!','مفاجأة')),p_live=A(Q('رسمتك صارت حيّة! راحت للحديقة!','رسمتك صارت حية')),d_go=A(TRY),d_trace=A(FNG),k_layer=A(TRY),k_more=A('مرة ثانية'),k_yum=A(VRY),s_mud=A(WASH),s_soap=A('الصابون'),s_dry=A('السشوار'),s_brush=A('المشط'),s_hair=A('التسريحة'),s_dress=A(Q('يلا نلبس! اختاري فستان حلو','اختاري فستان حلو')),s_acc=A('الزينة'),s_done=A('واو! صرتي أميرة يا قموري!'),s_photo=A(Q('يلا نتصوّر! اضغطي الكاميرا','يلا نتصور')),m_go=A(TRY),m_song=A('مرة ثانية'),m_wow=A(Q('يا سلام! حذاء جديد!','يا سلام')),z_star=A('نجمة'),z_night=A('تصبحين على خير يا قمر'),z_time=A('قرّب وقت النوم!'),
g_go=A(Q('يلا نلوّن! اختاري لون وارسمي','اختاري لون وارسمي')),g_live=A(Q('رسمتك صارت حيّة! راحت للحديقة!','رسمتك صارت حية')),g_look=A('يلا نرقص!'),t_go=A(FNG),t_name=A('قمر'),h_rocket=A('صاروخ'),h_house=A('البيت'),h_car=A('سيارة'),h_fish=A('سمكة'),h_fly=A('فراشة'),h_flower=A('وردة'),u_done=A(Q('خلصنا! إنتي أحلى قمر في الدنيا!','خلصنا')),w_old=A(SEE),n_doodle=A(SEE))
for k,v in {'red':'الأحمر','blue':'الأزرق','yellow':'الأصفر','green':'الأخضر','pink':'الوردي','orange':'البرتقالي','purple':'البنفسجي'}.items(): M['b_'+k]=A('وين اللون %s؟'%v)
for k,(v,e) in {'rabbit':('أرنب','ياكل'),'bear':('دب','ياكل'),'dog':('كلب','ياكل'),'sheep':('خروف','ياكل'),'lion':('أسد','ياكل'),'elephant':('فيل','ياكل'),'duck':('بطة','تاكل'),'frog':('ضفدع','ياكل'),'fox':('ثعلب','ياكل'),'giraffe':('زرافة','تاكل'),'horse':('حصان','ياكل'),'camel':('جمل','ياكل'),'cat':('قطة','تاكل'),'unicorn':('حصان','ياكل')}.items(): M['n_'+k]=A(v); M['w_'+k]=A(v,'وش %s؟'%e)
for i,w in enumerate(['واحد','اثنين','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة']): M['d%d'%(i+1)]=A(w)
if __name__=='__main__':
    L=json.load(open('lines.json')); mp=json.load(open('old_clips/map.json')); out='../assets/voice_interim'; os.makedirs(out,exist_ok=True); X={}; T={}; memo={}
    def part(k,w):
        if (k,w) in memo: return memo[k,w]
        if k not in mp: raise SystemExit('no old line: '+k)
        x=pcm('old_clips/'+mp[k]['f'])
        if w is None: r=(x,1.0,k); memo[k,w]=r; return r
        S=pieces(x,.05,.08); best=(-1,None,'')
        for i in range(len(S)):
            for j in range(i,len(S)):
                a,b=max(0,S[i][0]-.04),min(len(x)/SR,S[j][1]+.09); h=hear(x[int(a*SR):int(b*SR)]); q=sim(norm(w),norm(h))
                if q>best[0]+.001: best=(q,(a,b),h)
        a,b=best[1]; y=x[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); y[:f]*=np.linspace(0,1,f); g=int(.06*SR); y[-g:]*=np.linspace(1,0,g); memo[k,w]=(y,best[0],w); print('  part:',w,'→',best[2],round(best[0],2)); return memo[k,w]
    for i,ps in M.items():
        assert i in L,i
        P=[part(*(p if isinstance(p,tuple) else (p,None))) for p in ps]; y=np.concatenate([np.concatenate([p[0],np.zeros(int(.06*SR))]) if n<len(P)-1 else p[0] for n,p in enumerate(P)]); subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000','-ar','24000','-ac','1','-b:a','48k',f'{out}/{i}.mp3'],stdin=subprocess.PIPE).communicate(y.astype(np.float32).tobytes()); T[i]=' '.join(p[2] for p in P)
    json.dump(T,open(out+'/text.json','w'),ensure_ascii=False,indent=0); need=[k for k,v in L.items() if 'say' in v]; print('interim',len(T),'of',len(need),'· still silent:',' '.join(k for k in need if k not in T)); print('weak parts:',[(k,round(v[1],2)) for k,v in memo.items() if v[1]<.8])
