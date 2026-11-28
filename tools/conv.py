# -*- coding: utf-8 -*-
"""Kirill (özbek) -> yangi özbek alifbosi (ş ç ö ğ ʼ)"""
import re
V=set('аоуэиеёюяўАОУЭИЕЁЮЯЎ')
VL=set('aoueiöy')  # latin vowels (for 'y' decisions not needed)
MAP={'а':'a','б':'b','в':'v','г':'g','д':'d','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n',
'о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ч':'ç','ш':'ş','э':'e','ў':'ö','қ':'q','ғ':'ğ','ҳ':'h',
'ъ':'ʼ','ё':'yo','ю':'yu','я':'ya','ц':'ts','щ':'şç','ы':'i','ь':''}
def conv(w):
    w=w.lower(); out=[]; prev=''
    for i,ch in enumerate(w):
        if ch=='е':
            out.append('ye' if (i==0 or prev in V or prev=='ъ' or prev in '-') else 'e')
        else:
            out.append(MAP.get(ch,ch))
        prev=ch
    return ''.join(out)
if __name__=='__main__':
    import sys
    for a in sys.argv[1:]: print(a,'->',conv(a))
