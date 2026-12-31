import json
V=[]
def ab(i,col,hook,a,b,twist,shot,title,sub,music):
    V.append(dict(id=i,type='ab',col=col,hook=hook,a=a,b=b,twist=twist,shot=shot,appTitle=title,appSub=sub,dur=7.6,appLen=1.8,music=music))
G=['linear-gradient(170deg,#1e2247,#384275)','#fff','#f5c518']
gs='교대하는우리 · 무료\n프로필 링크에서 받기'
ab('g2-0101',G,'교대근무 새해 소원\n하나만 고른다면?','나이트\n절반으로','주말 휴무\n매주','둘 다 어렵다면\n쉬는 날이라도 맞추자','gyodae.png','같이 쉬는 날\n달력에서 찾기',gs,'bright')
ab('g2-0102',G,'애인이 교대근무라면\n더 힘든 건?','주말마다\n당직','밤마다\n야간','더 힘든 건\n근무표 전엔 약속 못 함','gyodae.png','둘 근무표를\n한 화면에',gs,'bright')
ab('g2-0103',G,'나이트 끝난 날\n당신은?','바로\n기절','버티고\n놀기','어느 쪽이든 친구는\n“오늘 쉬지?”','gyodae.png','진짜 쉬는 날은\n달력으로 알려 주기',gs,'bright')
D=['#fff5f5','#1b1b1d','#ffd9a8']
ds='함께 디데이 · 프로필 링크'
ab('d2-0101',D,'새해 첫 선물\n애인이 더 좋아할 건?','손편지 💌','현금 💸','정답은 애인한테\n보내서 물어보기 👀','ddayphone.png','기념일은\n미리 알려 줄게요',ds,'sweet')
ab('d2-0102',D,'애인한테\n더 서운한 건?','기념일\n까먹기','알면서\n그냥 넘기기','애인은 뭘 고를까?\n보내서 확인 👀','ddayphone.png','100일·1주년,\n2주 전에 알려 줘요',ds,'sweet')
ab('d2-0103',D,'우리 1일은\n언제부터?','처음\n만난 날','고백한\n날','둘이 다르게 골랐다면\n큰일 🚨','ddayphone.png','우리 1일 정하고\n같이 세기',ds,'sweet')
def pick(i,hook,items):
    V.append(dict(id=i,type='pick',hook=hook,items=items,shot='bible.png',appTitle='매일 아침,\n쉬운 말씀 편지 한 통',appSub="프로필 링크에서\n'성경 편지' 받기 (무료)",dur=10.6,appLen=1.8,music='lofi'))
pick('b2-0101','새해 첫 말씀 편지\n<em>하나만</em> 고르세요',[['','잠언 16:3','올해 계획, 먼저 맡기고\n시작해도 돼.'],['','신명기 31:8','처음 가는 길에도\n먼저 가 계셔.'],['','시편 37:5','혼자 다 해내지\n않아도 돼.']])
pick('b2-0102','지금 너에게 온 편지\n<em>번호 하나</em> 고르세요',[['','마태복음 11:28','무거운 짐 진 사람,\n쉬게 해 주실게.'],['','시편 23:1','부족해 보여도\n돌보는 분이 계셔.'],['','이사야 41:10','두려워하지 마.\n내가 함께할게.']])
pick('b2-0103','잠 못 드는 밤\n<em>편지 하나</em> 고르세요',[['','요한복음 14:27','걱정 많은 밤에\n평안을 주고 가셨어.'],['','시편 121:3','네가 자는 동안에도\n깨어 지켜 주셔.'],['','시편 4:8','이제 눈 감아도 돼.\n안전해.']])
json.dump(V,open('videos2.json','w'),ensure_ascii=False,indent=1)
