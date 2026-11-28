# -*- coding: utf-8 -*-
import re,sys,json,random,collections
sys.path.insert(0,'/home/claude/tools')
from conv import conv
ns={};exec(open('/mnt/user-data/uploads/uzwords.py',encoding='utf-8').read(),ns);SRC=ns['words']

FIX_E={'мутавозе':'мутавозеъ','тавозе':'тавозеъ','хуштавозе':'хуштавозеъ','сертавозе':'сертавозеъ','воқе':'воқеъ','дарвоқе':'дарвоқеъ',
 'мавқе':'мавқеъ','мавзе':'мавзеъ','жоме':'жомеъ','муте':'мутеъ','моне':'монеъ','соме':'сомеъ','тобе':'тобеъ','толе':'толеъ','шафе':'шафеъ'}
CONS=set('бвгджзйклмнпрстфхчшқғҳъцщь')
def cyr_ok(w): return re.fullmatch(r'[а-яёўқғҳъь]+',w) is not None

C='бвгджзйклмнпрстфхчшқғҳ'
def why_drop(w):
    if re.search('[цщыь]',w): return 'letter(ц щ ы ь)'
    if re.search('['+C+']ъ[еёюя]',w): return 'ъ-ajratuvçi'
    if re.search('['+C+'][юя]',w): return 'undosh+ю/я'
    if re.search('э',w[1:]) and not re.search('эъ',w): return 'э ichida'
    if len(w)>1 and w[0] in CONS and w[1] in CONS: return 'boşida undoşlar'
    if re.search('['+C+'ъ]{4,}',w): return '4 undosh'
    # yevropa/ruscha qö'şimça va ildizlar
    if re.search(r'(ия|ика|ура|изм|изми|ист|истик|ент|ант|ёр|тор|сор|ология|графия|график|метр|скоп|граф|логия|ментал|изация|ационн|аж)$',w): return 'ruscha qö\'şimça'
    if re.search(r'^(авто|аэро|био|гео|гидро|электро|электр|микро|макро|термо|фото|радио|теле|кино|мото|агро|анти|архи|астро|поли|мульти|супер|ультра|интер|контр|псевдо|квази|экзо|экстра|моно|нео|зоо|кибер|мини|мега|эко|экс|эпи)',w) and len(w)>5: return 'ruscha boşlanma'
    if re.search(r'(актёр|режиссёр|боксёр|репортёр|гимнастёр|шахтёр|суфлёр|дублёр|мушкетёр|разведчик|ёрка|ёртка)',w): return 'ruscha -ёр'
    if re.search(r'(оид|оидлар|фаг|икс|ейс|ив|ивлик|ионлар|ион|итет|ация|атив|ология|ологик|емик|емия|ометр|афия|азия|рия|тия|ция)$',w): return 'lotin/yunon qö\'şimça'
    if re.search('[тчшлнрвзсм]ка$',w): return 'ruscha -ka'
    return None

def build():
    kept=[];drop=collections.defaultdict(list);bad=[]
    seen=set()
    for raw in SRC:
        w=FIX_E.get(raw,raw)
        if not cyr_ok(w): bad.append(raw);continue
        r=why_drop(w)
        l=conv(w)
        if r: drop[r].append(l);continue
        if len(l)<3 or len(l)>14: drop['uzunlik'].append(l);continue
        if l in seen: continue
        seen.add(l);kept.append(l)
    return kept,drop,bad
if __name__=='__main__':
    kept,drop,bad=build()
    print('kept',len(kept),'bad',len(bad))
    for k,v in drop.items(): print(k,len(v),random.sample(v,min(25,len(v))))
    random.seed(1)
    print('KEPT sample:',' '.join(random.sample(kept,250)))

EXTRA_RU=set("""avgust mazut serial post ray atom integral asteroidlar orbital appendiks sarkofag tabletka anketa bank bankir lombard balans razmer maket panorama parabola kilogramm kilometr millimetr santimetr litr biplan zefir parnik podval badminton samokat velosiped traktor motor kamikadze formatli aforizmlar epidemik totem kaverna passajir simvolik viveska peseta poyezd avanpost nekroz torf stul stol vagon vokzal vrach""".split())
