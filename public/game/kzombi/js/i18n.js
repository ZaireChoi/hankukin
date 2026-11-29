/* K Zombi 언어 층: 게임 코드는 한국어 그대로 두고, 영어일 때 화면에 그려지는 글자만 바꾼다.
   언어 결정: ?lang=en|ko > localStorage('kz_lang') > navigator.language */
(function () {
'use strict';
let L = null;
const q = /[?&]lang=(en|ko)\b/.exec(location.search);
if (q) { L = q[1]; try { localStorage.setItem('kz_lang', L); } catch (e) {} }
if (!L) { try { const s = localStorage.getItem('kz_lang'); if (s === 'en' || s === 'ko') L = s; } catch (e) {} }
if (!L) L = /^ko/i.test(navigator.language || 'ko') ? 'ko' : 'en';
window.JZL = L; window.IS_EN = L === 'en';
window.JZsetLang = function (l) { try { localStorage.setItem('kz_lang', l); } catch (e) {} const u = new URL(location.href); u.searchParams.set('lang', l); location.href = u.toString(); };

/* 언어 바꾸기 작은 단추 (첫 화면 오른쪽 위) */
function langBtn() {
  if (document.getElementById('kzLangBtn')) return;
  const b = document.createElement('button'); b.id = 'kzLangBtn'; b.textContent = L === 'en' ? '한국어' : 'EN';
  b.style.cssText = 'position:fixed;top:8px;right:8px;z-index:99999;padding:4px 10px;border-radius:12px;border:2px solid #e8c868;background:rgba(20,18,24,.8);color:#ffe08a;font:900 13px sans-serif;cursor:pointer';
  b.addEventListener('click', ev => { ev.stopPropagation(); window.JZsetLang(L === 'en' ? 'ko' : 'en'); });
  document.body.appendChild(b);
  /* 첫 화면에서만 보이게 */
  const upd = () => { const t = document.getElementById('s-title'); const inBattle = window.JZB && window.JZB.G; b.style.display = (!inBattle && (!t || t.classList.contains('on'))) ? '' : 'none'; };
  setInterval(upd, 500); upd();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', langBtn); else langBtn();

if (L !== 'en') return;
document.documentElement.lang = 'en';

const DICT = {
  "불 바퀴가 처용 둘레를 태운다": "A fire wheel burns around Cheoyong", "서리 장판이 적을 얼려 멈춘다": "A frost field freezes enemies in place", "뇌성이 둘레 적을 치고 멈춘다": "A thunder pulse strikes and stuns nearby enemies", "정화의 빛기둥이 내려 저승 적을 녹인다": "A pillar of purifying light melts underworld foes", "칼춤 칼날이 사방으로 날아간다": "Sword-dance blades fly in all directions", "큰 검기가 일직선으로 벤다": "A great sword wave slashes in a straight line", "질풍이 둘레 적을 멀리 밀어낸다": "A gale pushes nearby enemies far away", "회오리가 적을 빨아들이며 벤다": "A whirlwind pulls in and slashes enemies", "저승 사슬이 적을 묶고 처용을 조금 회복한다": "Underworld chains bind enemies and heal Cheoyong a little", "덩굴이 솟아 적을 묶는다": "Vines burst up and bind enemies", "천화 부채": "Heavenfire Fan", "화륜천": "Blazing Wheel", "설한 부채": "Snowcold Fan", "만년 서리": "Eternal Frost", "천둥 북채": "Thunder Drumstick", "벽력 뇌성": "Thunderclap Roar", "벽사 광명": "Warding Radiance", "천광 정화": "Heavenly Purge", "검무 천지": "Sword Dance of Heaven and Earth", "천검": "Heaven Sword", "태풍": "Typhoon", "용권풍": "Dragon Twister", "백귀 야행": "Night Parade of Ghosts", "명부 사슬": "Ledger Chains", "천년 덩굴": "Thousand-Year Vines", "오방 꽃비": "Five-Color Petal Rain",
  "처용 기운 숙련": "Cheoyong element mastery", "화염 처용무": "Flame Dance", "빙설 처용무": "Frost Dance", "뇌성 처용무": "Thunder Dance", "벽사진경": "Exorcism Light", "검무 회오리": "Blade Whirl", "회오리 춤": "Whirlwind Dance", "백귀 행렬": "Ghost Parade", "오방 꽃": "Five-Color Bloom", "불부채 장판": "Fire Fan Field", "화륜": "Fire Wheel", "얼음 부채": "Ice Fan", "서리 장판": "Frost Field", "북채 번개": "Drumstick Lightning", "뇌성 파동": "Thunder Wave", "벽사 빛살": "Exorcism Rays", "정화 기둥": "Purifying Pillar", "칼춤": "Sword Dance", "검기": "Sword Wave", "질풍": "Gale", "회오리": "Whirlwind", "귀신 부리기": "Ghost Servant", "저승 사슬": "Underworld Chain", "덩굴 묶기": "Vine Bind", "꽃비": "Flower Rain", "진화: 위력과 범위가 크게 오른다": "Evolve: much stronger and wider",
  "약점!": "Weak!", "저항": "Resist", "이번 장 적 계열": "Enemy element",
  "물·얼음": "Water/Ice", "빛": "Light", "바람": "Wind", "저승": "Underworld", "자연": "Nature", "추천 계열": "Best elements", "상성 ↑ ": "Synergy ↑ ",
  "가위눌림": "Sleep Paralysis", "꿈 나비": "Dream Butterfly", "물기둥": "Water Spout", "거북선 포격": "Turtle Ship Barrage", "연금 약병": "Alchemy Flask", "시계 톱니": "Clockwork Blade", "모래 회오리": "Sand Twister", "활시위 바람": "Bowstring Gale", "번개 북": "Thunder Drum", "은하수 화살": "Milky Way Arrow", "혼불 사슬": "Soulfire Chain", "저승 명부": "Book of the Dead", "아수라 육도": "Asura Six Paths", "용암 분출": "Lava Burst", "거울 반사": "Mirror Reflection", "그림자 분신": "Shadow Clones", "태초의 춤": "Dance of Creation", "별자리 낙하": "Falling Constellation", "천년 가위": "Thousand-Year Paralysis", "호접몽": "Butterfly Dream", "용오름": "Dragon Spout", "학익진 일제 포격": "Crane Wing Salvo", "만병통치 대약": "Panacea", "천년 시계": "Thousand-Year Clock", "황사 폭풍": "Yellow Dust Storm", "신궁 바람": "Divine Bow Gale", "뇌고 천둥": "Thunder Drum Roar", "은하 대전": "Galactic Volley", "백귀 사슬": "Hundred Ghost Chain", "염라 판결": "Yeomra Verdict", "육도윤회": "Six Paths of Rebirth", "화산 대분화": "Great Eruption", "명경지수": "Still Mirror", "천의 그림자": "Thousand Shadows", "태초의 노래": "Song of Creation", "은하 낙성": "Galactic Starfall", "진화: 묶는 시간 두 배, 묶인 적이 받는 피해 +30%": "Evolve: binds twice as long", "진화: 나비가 터지면 작은 나비 둘로 갈라진다": "Evolve: butterflies split in two", "진화: 물기둥이 두 배로 넓다": "Evolve: spouts twice as wide", "진화: 포탄이 다섯 발, 불바다를 남긴다": "Evolve: five shells", "진화: 웅덩이가 두 배로 오래 남고 독이 세진다": "Evolve: longer, stronger poison", "진화: 톱니가 두 겹으로 돈다": "Evolve: double blade ring", "진화: 회오리가 둘로 갈라진다": "Evolve: twister splits in two", "진화: 화살이 두 배, 맞은 적을 밀어낸다": "Evolve: twice the arrows", "진화: 멈춤이 길고 범위가 넓다": "Evolve: longer stun, wider", "진화: 화살이 끝까지 뚫는다": "Evolve: arrows pierce all", "진화: 회복 두 배, 맞은 적이 얼어붙는다": "Evolve: double heal, freezes", "진화: 바로 쓰러뜨리는 기준이 25%로": "Evolve: execute below 25%", "진화: 열두 방향": "Evolve: twelve directions", "진화: 용암이 더 크고 오래 탄다": "Evolve: bigger, longer lava", "진화: 반경이 넓고 위력 두 배": "Evolve: wider, double power", "진화: 분신이 두 배": "Evolve: twice the clones", "진화: 사당을 더 고치고 처용도 회복": "Evolve: repairs more, heals Cheoyong", "진화: 별이 두 배": "Evolve: twice the stars", "천지개벽": "Heaven and Earth", "만리장성": "Great Wall", "영웅 각성": "Hero Awakening", "풍년 잔치": "Harvest Feast", "가진 공격 기술이 모두 한 단계 오른다": "All attack skills +1 level", "세운 시설이 모두 한 단계 오른다": "All buildings +1 level", "이번 판 영웅 큰 기술 대기 시간이 절반이 된다": "Hero ultimate charge halved this run", "엽전 +600, 사당 내구도를 모두 되살린다": "+600 coins, shrine fully repaired", "희귀 · 한 번에 +2단계": "Rare · +2 levels", "전설 · 한 판 한 번": "Legendary · once per run", "처용 둘레를 한 바퀴 벤다": "slashes around Cheoyong", "북소리 번개가 둘레 적을 치고 잠깐 멈춘다": "Drum thunder strikes nearby enemies and stuns", "혼불": "Soulfire", "명부에 적힌 적을 친다. 체력 12% 아래 일반 적은 바로 쓰러진다": "Strikes the listed; normal enemies under 12% HP fall at once", "거울 빛이 둘레 적을 치고 날아오는 적 탄을 지운다": "Mirror light hits nearby enemies and erases enemy shots", "처음의 춤이 넓게 퍼져 적을 치고 사당을 조금 고친다": "The first dance spreads wide, hits enemies and repairs the shrine",
"출시 기념 990원": "Launch price 990 KRW", "1,900원": "1,900 KRW",
"신화 활 · 천궁": "Mythic Bow · Cheongung", "천궁의 세 화살": "Cheongung's Triple Arrow", "화살이 세 갈래로 나가 적을 둘씩 꿰뚫는다": "Arrows split three ways and pierce two foes", "하늘 사냥": "Sky Hunt", "정예·우두머리 피해 +60%, 치명 피해 +60%": "Elite/Boss damage +60%, crit damage +60%", "계정당 한 번 · 착용하면 막힌 판을 바로 넘어요. 진행할수록 함께 강해지는 성장형 신화.": "Once per account · Equip it to clear the stage you are stuck on. A growing Mythic that gets stronger as you progress.", "이 판이 어렵다면? 천궁을 착용하면 막힌 판을 바로 넘을 수 있어요.": "Stuck on this stage? Equip Cheongung to break through right away.", "시험 쿠폰": "Test coupon", "이미 받았어요": "Already claimed", "계정당 한 번 · 확정 구매(확률 상품 아님) · 결제 즉시 지급되는 디지털 상품이에요. 환불·청약 철회는 유료 상품 이용 안내를 따라요.": "Once per account · Guaranteed purchase (not a random item) · Digital item delivered instantly. Refunds follow the paid item terms.", "신화 활은 계정당 한 번이에요": "The Mythic Bow is once per account", "성장형": "Growing",
"유니크": "Unique", "청룡궁": "Azure Dragon Bow", "비취 금관립": "Jade Crown Hat", "봉황 도포": "Phoenix Robe", "비취 토시": "Jade Bracers", "청운혜": "Blue Cloud Shoes", "옥룡 노리개": "Jade Dragon Norigae", "이번 주 전설 무기": "Legendary weapons this week", "확정 구매 · 주 1개": "Guaranteed purchase · 1 per week", "고유 효과 1개 확정 · 품질 90~105%": "1 unique effect guaranteed · Quality 90–105%", "이번 주 구매함": "Bought this week", "이 칸은 비어 있어요": "This slot is empty", "공격력": "ATK", "체력": "HP", "치명 확률": "Crit chance", "치명 피해": "Crit damage", "공격 속도": "Attack speed", "이동 속도": "Move speed", "기술 대기 감소": "Skill cooldown", "시설 피해": "Tower damage", "영웅 피해": "Hero damage", "엽전 획득": "Coin gain", "피흡": "Lifesteal", "정예·우두머리 피해": "Elite/Boss damage", "받는 피해 감소": "Damage taken", "숙적 보상 상자": "Nemesis reward chest", "전설 무기 상점(확정)": "Legendary weapon shop (guaranteed)", "가끔 나오는 등급(뽑기 기준): 전설 10~29장 0.5%, 30~59장 1%, 60장부터 정식. 우두머리 상자: 영웅 15~29장 8%, 전설 10~29장 2%·30~59장 4%, 유니크 90~119장 1.5%. 숙적 상자: 전설 5%, 유니크 2%, 신화 160~199장 1%. 천장 50회: 30장 전엔 열린 최고 등급(10% 확률로 전설), 30장부터 전설.": "Rare early grades (summons): Legendary Ch.10–29 0.5%, Ch.30–59 1%, regular from Ch.60. Boss chest: Epic Ch.15–29 8%, Legendary Ch.10–29 2% · Ch.30–59 4%, Unique Ch.90–119 1.5%. Nemesis chest: Legendary 5%, Unique 2%, Mythic Ch.160–199 1%. Pity at 50: before Ch.30 the highest open grade (10% Legendary), from Ch.30 a Legendary.", "등급마다 열리는 장이 있어요(악몽 2막은 31장부터 이어서 셉니다). 50번 안에 그때 뽑을 수 있는 가장 높은 등급(최대 전설)을 1개 줘요. 10번 뽑기는 희귀가 열린 뒤 희귀 이상 1개를 꼭 줘요.": "Each grade opens at a chapter (Nightmare Act 2 counts on from Ch.31). Within 50 summons you get one item of the highest grade you can currently pull (up to Legendary). A 10-pull guarantees Rare or better once Rare is open.", "일반 수노기": "Common Repeating Crossbow", "일반 조총": "Common Musket", "일반 승자총통": "Common Hand Cannon", "일반 각궁": "Common Horn Bow", "고급 수노기": "Uncommon Repeating Crossbow", "고급 조총": "Uncommon Musket", "고급 승자총통": "Uncommon Hand Cannon", "고급 각궁": "Uncommon Horn Bow", "희귀 수노기": "Rare Repeating Crossbow", "희귀 조총": "Rare Musket", "희귀 승자총통": "Rare Hand Cannon", "희귀 각궁": "Rare Horn Bow", "영웅 수노기": "Epic Repeating Crossbow", "영웅 조총": "Epic Musket", "영웅 승자총통": "Epic Hand Cannon", "영웅 각궁": "Epic Horn Bow", "전설 수노기": "Legendary Repeating Crossbow", "전설 조총": "Legendary Musket", "전설 승자총통": "Legendary Hand Cannon", "전설 각궁": "Legendary Horn Bow", "유니크 수노기": "Unique Repeating Crossbow", "유니크 조총": "Unique Musket", "유니크 승자총통": "Unique Hand Cannon", "유니크 각궁": "Unique Horn Bow", "신화 수노기": "Mythic Repeating Crossbow", "신화 조총": "Mythic Musket", "신화 승자총통": "Mythic Hand Cannon", "신화 각궁": "Mythic Horn Bow",
'흑룡 대장': 'Black Dragon Warlord',
'일괄 승급': 'Bulk upgrade', '일괄 분해': 'Bulk salvage', '해제': 'Unequip', '교체': 'Swap', '착용 (교체)': 'Equip (swap)', '×10': 'x10', '최대': 'Max', '🔒 잠금': '🔒 Lock', '잠금 풀기': 'Unlock', '분해하기': 'Salvage', '전체': 'All', '등급순': 'By grade', '레벨순': 'By level', '새것순': 'Newest', '▲ 크게': '▲ Expand', '▼ 접기': '▼ Collapse', '착용 중': 'Equipped', '이 칸은 비어 있어요': 'This slot is empty', '이전 기록 없음': 'No record', '처음 장비': 'Starter gear', '장비 뽑기': 'Gear summon', '승급(합성)': 'Upgrade (merge)', '바꿀 장비를 눌러 착용해요': 'Tap an item to equip it', '최대 레벨이에요. 승급으로 등급을 올려요': 'Max level. Upgrade to raise the grade', '엽전이나 정련석이 모자라요': 'Not enough coins or refine stones', '승급할 장비가 없어요': 'Nothing to upgrade', '장비를 얻었다!': 'Gear obtained!', '최대 레벨이에요. 같은 장비로 승급하면 더 올라가요': 'Max level. Upgrade with matching gear to go higher',
'공성 좀비': 'Siege Zombie', '자폭 좀비': 'Bomber Zombie', '방패 좀비': 'Shield Zombie', '둥지 좀비': 'Nest Zombie', '역병 술사': 'Plague Shaman', '박쥐 떼': 'Bat Swarm', '역병 염라': 'Plague King of Hell', '독룡 이무기': 'Venom Imugi', '바위 두꺼비 거인': 'Boulder Toad Giant', '도깨비불 정령': 'Dokkaebi Wisp', '폐허 약탈 좀비': 'Ruin Looter Zombie', '염라의 사슬!': 'Chains of Yeomra!', '독룡의 독숨!': 'Venom breath!', '두꺼비 거인이 뛰어오른다!': 'The toad giant leaps!',
'아레나': 'Arena', '아레나 결투': 'Arena Duel', '아레나로': 'To Arena', '결투': 'Duel', '연습': 'Practice', '내일': 'Tomorrow', '결투 승리!': 'Duel won!', '결투 패배': 'Duel lost', '결투 시작!': 'Duel start!', '상대 처용': 'Rival Cheoyong', '연습 상대 · 가상 AI (실제 사람 아님)': 'Practice rival · virtual AI (not a real player)', '연습 상대 · 가상 AI': 'Practice rival · virtual AI', '(연습 상대)': '(practice)', '연습 허수아비': 'Practice Dummy', '연습 목각 처용': 'Practice Wooden Cheoyong', '연습 그림자 처용': 'Practice Shadow Cheoyong', '상대를 찾는 중...': 'Finding rivals...', '상대 다시 찾기': 'Find new rivals', '이번 주 아레나 순위': 'This week\'s Arena ranking', '내 방어 편성 · 전투력': 'My defense · Power', '오늘 결투': 'Duels today', '90초 안에 상대 처용을 쓰러뜨리면 승리. 이기면 점수가 오르고 지면 내려가요. 남이 나에게 도전해도 내 점수는 줄지 않아요.': 'Defeat the rival Cheoyong within 90s to win. Wins raise your score, losses lower it. Others challenging you never lowers your score.', '주간 보상: 1위 옥 800 · 2~3위 500 · 4~10위 300 · 11~50위 150 · 참여 50 (다음 주 첫 접속 때)': 'Weekly reward: #1 800 Jade · #2-3 500 · #4-10 300 · #11-50 150 · joined 50 (on first visit next week)', '연습 결투는 점수와 보상이 없어요.': 'Practice duels give no score or rewards.', '아레나 점수': 'Arena score', '시간 안에 이기지 못했다': 'Out of time', '아직 이번 주에 편성을 올린 다른 처용이 없어요. 내 편성은 올라갔으니 곧 누군가 도전해 올 거예요. 그동안 연습해 보세요.': 'No other Cheoyong has posted a defense this week yet. Yours is posted, so rivals will come. Practice meanwhile.', '진짜 처용들과 결투하고 주간 순위에 올라요. 지금은 연습 상대(가상 AI)만 열려요.': 'you can duel real players and join the weekly ranking. For now only practice rivals (virtual AI) are open.', '오늘 결투를 다 했어요': 'No duels left today', '이벤트': 'Event', '레이스': 'Race', '출석 축제': 'Check-in Festival', '한정 레이스': 'Limited Race', '한정 레이스 · 좀비 사냥': 'Limited Race · Zombie Hunt', '금~일 사흘 동안 물리친 좀비 수로 겨뤄요. 모든 전투가 들어가요.': 'Compete by zombies defeated over Fri-Sun. Every battle counts.', '남은 시간': 'Time left', '내 기록': 'My record', '마리': '', '레이스는 매주 금요일 0시부터 일요일 밤 12시까지 열려요.': 'The race runs every week from Friday 00:00 to Sunday midnight.', '다음 레이스까지': 'Next race in', '순위 보상: 1위 옥 1000 · 2~3위 600 · 4~10위 300 · 11~50위 150 · 참여 50 (끝난 뒤 첫 접속 때)': 'Rank reward: #1 1000 Jade · #2-3 600 · #4-10 300 · #11-50 150 · joined 50 (on first visit after it ends)', '순위 불러오는 중...': 'Loading ranking...', '레이스가 열리면 순위가 보여요.': 'Ranking appears when the race opens.', '아직 이번 레이스 기록이 없어요. 첫 번째가 되어 보세요!': 'No records yet this race. Be the first!', '레이스 순위에 이름이 올라가고 순위 보상을 받아요.': 'your name joins the race ranking and you get rank rewards.', '레이스 단계 보상을 받았어요': 'Race reward claimed', 
'월드 보스': 'World Boss', '월드보스': 'World Boss', '문파 보스': 'Guild Boss', '돌장승 거신': 'Stone Totem Colossus', '화마': 'Fire Demon', '역병 대장군': 'Plague General', '탈것': 'Mounts', '타기': 'Ride', '내리기': 'Dismount', '탈것에 올랐어요': 'Mounted!', '제주 조랑말': 'Jeju Pony', '아기 백호': 'Baby White Tiger', '아기 해태': 'Baby Haetae', '선학': 'Sacred Crane', '조건 미달성': 'Locked', '도전 (횃불 없음)': 'Challenge (no torch)', '내일 다시': 'Tomorrow', '도전': 'Challenge', '이동 속도 +10%': 'Move speed +10%', '이동 속도 +15%': 'Move speed +15%', '타면 전투에서 처용이 더 빨리 움직여요 (공격·체력은 그대로)': 'Riding makes Cheoyong move faster in battle (attack and HP unchanged)',
'새 건물이 열렸어요!': 'New buildings unlocked!', '새 기술이 열렸어요!': 'New skills unlocked!', '영웅을 데려가면 그 영웅 전용 카드도 나와요': 'Bring a hero to get that hero\'s own cards', '신규 스타트팩': 'Starter Pack', '스타트팩': 'Starter', '홍길동 + 영웅 장비 4점': 'Hong Gil-dong + 4 Epic gear', '1회': 'Once', '990원': '₩990', '시험 쿠폰 입력': 'Enter test coupon', '장비 끼러 가기': 'Go equip', '신규 스타트팩을 받았어요!': 'Starter Pack claimed!', '스타트팩은 계정당 한 번이에요': 'Starter Pack is once per account', '이미 받았어요': 'Already claimed', '분신 둔갑': 'Shadow Clones', '방망이 잔치': 'Club Feast', '해치 불길 돋우기': 'Haechi Blaze', '학익 화살비': 'Crane Wing Volley', '살수 돌격': 'Salsu Charge', '여우불 홀림': 'Foxfire Charm', '세 발 햇살': 'Three-Leg Sunbeam', '홍길동 위력 +35%, 큰 기술이 10% 빨리 찬다': 'Hong Gil-dong power +35%, ultimate charges 10% faster', '도깨비 위력 +35%, 좀비가 엽전을 더 자주 떨군다': 'Dokkaebi power +35%, zombies drop coins more often', '해태 위력 +35%': 'Haetae power +35%', '이순신 위력 +35%, 시설 위력 +10%': 'Yi Sun-sin power +35%, buildings +10%', '을지문덕 위력 +35%': 'Eulji Mundeok power +35%', '구미호 위력 +35%, 큰 기술이 10% 빨리 찬다': 'Gumiho power +35%, ultimate charges 10% faster', '삼족오 위력 +35%': 'Samjok-o power +35%', '바리공주 위력 +35%': 'Princess Bari power +35%', '밤을 넘길 때마다 엽전 +35': '+35 coins each night survived', '유리': 'Bonus', '불': 'Fire', '번개': 'Lightning', '얼음': 'Ice', '쇠': 'Metal',
'장영실': 'Jang Yeong-sil', '불가사리': 'Bulgasari', '장산범': 'Jangsanbeom', '자격루의 종': 'Water-Clock Bell', '자격루의 종! 공격 속도 상승': 'Water-clock bell! Attack speed up', '발명 · 화포': 'Inventor · Cannon', '장치 설치': 'Gadgets', '발명가': 'Inventor', '장영실 + 화차': 'Jang Yeong-sil + Hwacha', '화포 장치가 더 오래 버티고 위력 +60%': 'Cannon gadgets last longer, +60% power', '불가사리가 쇠를 먹는다!': 'Bulgasari devours the iron!', '장산범의 울음소리… 병사들이 홀렸다!': "Jangsanbeom's cry… soldiers are entranced!", '선비': 'Scholar', '유생 도포와 유건, 책을 든 선비': 'A scholar in a Confucian robe and cap, holding a book', '포도청 포졸': 'Police Constable', '검은 전립과 붉은 철릭, 육모방망이': 'Black felt hat, red coat and a hexagonal club', '작은 화포 장치를 세워 한동안 저절로 쏘게 한다': 'Sets up small cannon gadgets that fire on their own', '자격루 종이 울려 아군 공격 속도가 크게 오른다': 'The water-clock bell rings and greatly speeds up allied attacks',
'모두 받기': 'Claim all',
'악몽의 조선': 'Nightmare Joseon', '2막 · 악몽의 조선': 'Act 2 · Nightmare Joseon', '2막 열림': 'Act 2 unlocked', '평범': 'Normal', '악몽': 'Nightmare', '악몽 도전': 'Challenge Nightmare', '악몽 지도로': 'To the Nightmare map', '악몽을 넘은 자': 'Nightmare Conqueror', '칭호 획득!': 'Title earned!', '프로필에 칭호가 새겨졌어요.': 'The title has been added to your profile.', '역병 걸린': 'Plagued', '적이 훨씬 세고 많아요. 우두머리는 일찍 분노하고, 역병 걸린 좀비는 죽으며 독 웅덩이를 남겨요.': 'Enemies are far stronger and more numerous. Bosses enrage early, and plagued zombies leave poison pools when they die.', '역신을 물리쳤지만 조선의 밤은 끝나지 않았다. 더 강한 좀비와 역병이 몰려온다.': 'The plague god has fallen, but the night over Joseon is not over. Stronger zombies and plague are coming.', '지도에서': 'On the map, tap', '를 눌러 2막에 도전하세요. 신화 장비와 칭호가 기다려요.': 'to take on Act 2. Mythic gear and a title await.',
'추천:': 'Recommended:', '건설 위주': 'build-focused', '공격 위주': 'attack-focused', '영웅·병사 위주': 'hero/soldier-focused', '신력(기술) 위주': 'skill-focused', '(피해 +25%)': '(+25% damage)', '판 등급': 'Stage tier', '최후의 결전!': 'Final battle!', '역신 강림': 'The Plague God descends', '조선의 마지막 밤': 'The last night of Joseon', '자유': 'any',
'사당이 위험하다!': 'The shrine is in danger!', '짝 완성!': 'Pair complete!', '진화 짝 ·': 'Evolution pair ·', '기습!': 'Ambush!', '기절': 'Stun', '구출!': 'Rescued!', '피난민': 'Refugees', '봉화대': 'Beacon tower', '영웅 결속': 'Hero Bond', '진동 켬': 'Vibration on', '진동 끔': 'Vibration off', '달성!': 'Complete!', '실패': 'Failed', '목표 ·': 'Goal ·', '사당 지키기': 'Defend the shrine', '시간 버티기': 'Survive', '피난민 호위': 'Escort refugees', '우두머리 속전': 'Boss rush', '봉화대 지키기': 'Defend the beacon', '섬멸': 'Annihilate',
'의상': 'Outfits', '모습만 바뀌어요': 'cosmetic only', '모습만 바뀌고 능력치는 같아요': 'Changes your look only; stats stay the same', '기본 처용': 'Classic Cheoyong', '흰 도포에 갓을 쓴 처용': 'Cheoyong in a white robe and gat', '암행어사': 'Secret Royal Inspector', '낡은 도포에 마패를 찬 비밀 어사': 'A secret inspector in a worn robe with a royal horse tally', '저승사자': 'Grim Reaper', '검은 도포와 흑립, 이름 적힌 두루마리': 'Black robe, black gat and a scroll of names', '장수복': 'General Armor', '붉은 두정갑과 투구를 갖춘 조선 장수': 'A Joseon general in red studded armor and helmet', '곤룡포': 'Royal Dragon Robe', '금빛 용무늬 붉은 곤룡포와 익선관': 'Red royal robe with golden dragons and a winged royal hat', '착용 중': 'Wearing', '착용': 'Wear', '의상을 바꿨어요': 'Outfit changed', '옥이 모자라요': 'Not enough jade',
/* 이름: 영웅·신수 */
'처용': 'Cheoyong', '이순신': 'Yi Sun-sin', '을지문덕': 'Eulji Mundeok', '강감찬': 'Gang Gam-chan', '원효대사': 'Wonhyo', '홍길동': 'Hong Gil-dong',
'구미호': 'Gumiho', '바리공주': 'Princess Bari', '전우치': 'Jeon Woo-chi', '사명대사': 'Samyeong', '대장금': 'Dae Jang-geum', '화랑 사다함': 'Hwarang Sadaham',
'김충선': 'Kim Chung-seon', '이무기': 'Imugi', '도깨비': 'Dokkaebi', '해태': 'Haetae', '삼족오': 'Samjogo',
'청룡': 'Azure Dragon', '백호': 'White Tiger', '주작': 'Vermilion Bird', '현무': 'Black Tortoise', '사방신을 깨운다': 'Awaken the Four Guardians',
'사당': 'Shrine', '엽전': 'coins', '망루': 'Watchtower', '병영': 'Barracks', '성벽': 'Wall', '성문': 'Gate', '천하대장군': 'Great General Totem', '지하여장군': 'Lady General Totem',
'좀비': 'zombie', '본부': 'HQ', '옥': 'Jade', '신력': 'Spirit', '신력석': 'Spirit Stone', '횃불': 'Torch', '조각': 'Shards', '도면': 'Blueprints',
/* 전투 */
'번째 밤': 'Night', '우두머리 토벌': 'Defeat the boss', '적': 'enemies', '마리 물리치기': 'defeated', '사당 내구도 절반 넘게 지키기': 'Keep the Shrine above half HP',
'신력 기술 하나 각성하기': 'Awaken one Spirit skill', '처형': 'Execute', '회피': 'Dodge', '흑립의 가호! 잠시 무적': 'Black Gat ward! Briefly invincible',
'사당이 공격받고 있어!': 'The Shrine is under attack!', '격파!': 'Destroyed!', '비틀이': 'Staggerer', '질주 좀비': 'Sprinter zombie', '절뚝이': 'Limper',
'기어오는 좀비': 'Crawler zombie', '팔 부러진 좀비': 'Broken-arm zombie', '외다리 좀비': 'One-leg zombie', '물구나무 좀비': 'Handstand zombie', '뒷걸음 좀비': 'Backwalker zombie',
'우두머리 출현!': 'Boss incoming!', '정예 출현!': 'Elite incoming!', '진지 구축': 'Fortify', '하나를 골라 공짜로 짓거나 올립니다': 'Pick one to build or upgrade for free',
'레벨': 'Lv.', '이미 세운': 'Upgrade your', '을 강화한다 (위력 +40%)': '(power +40%)', '사당 내구도와 밤 보상이 오르고 시설을 더 높이 올릴 수 있다': 'Raises Shrine HP and night rewards, and unlocks higher building levels',
'· 둘째 동료 합류': '· 2nd hero joins', '레벨 성벽': 'Wall', '성벽과 성문을 강화한다': 'Reinforce walls and gate', '성벽과 성문을 세워 지상 좀비를 막는다': 'Build walls and a gate to stop ground zombies',
'공짜': 'Free', '레벨!': 'Lv. up!', '합류!': 'joins!', '조총수': 'Musketeer', '연노병': 'Repeating crossbowman', '궁수': 'Archer', '명이 쏜다': 'shooting',
'병사 최대': 'Max soldiers', '명 ·': '·', '밤마다 엽전 +': 'Coins per night +', '주변 회복': 'Heals nearby', '/초': '/s', '광선 피해': 'Beam dmg', '· 사거리': '· Range',
'· 짝 효과: 피해 +40%, 옆 적에게 튐': '· Pair bonus: dmg +40%, chains to a nearby enemy', '· 지하여장군과 짝이면 더 강해짐': '· Stronger when paired with the Lady General',
'느려짐 50% · 초당 피해': 'Slow 50% · DPS', '· 짝 효과: 범위 +30%': '· Pair bonus: area +30%', '· 천하대장군과 짝이면 범위 확대': '· Wider area when paired with the Great General',
'피해': 'Dmg', '초당 피해': 'DPS', '성벽 (없음)': 'Wall (none)', '지상 좀비가 성벽부터 부숴야 들어온다. 성문 포함': 'Ground zombies must break the wall to get in. Includes the gate.',
'레벨: 성벽 체력': ': wall HP', '최고 레벨': 'Max level', '강화': 'Upgrade', '건설': 'Build', '레벨 사당(본부)': 'Shrine (HQ)', '시설 최대': 'Buildings up to Lv.',
'레벨 · 동료': '· Heroes', '명': '', '다음: 시설': 'Next: buildings up to Lv.', '레벨까지': '', ', 동료 +1': ', +1 hero', ', 밤마다 엽전 +': ', coins per night +',
'다음': 'Next', '레벨:': ':', '(사당 레벨 필요)': '(needs higher Shrine)', '사당 레벨 필요': 'needs higher Shrine', ' · 건설 칸 +1': ' · build slots +1', ' · 건설 칸 +2': ' · build slots +2', '거두기': 'Remove', '· 우두머리의 밤': '· Boss night',
'진화!': 'evolved!', '신력이 차올랐다!': 'Spirit is full!', '하나를 고르십시오': 'Choose one', '다시 뽑기': 'Reroll', '새 기술': 'New skill', '진화': 'Evolve',
'각성:': 'Awaken:', '진화:': 'Evolve:', '연계 ·': 'Combo ·', '(위력 +20%, 동료 피해 +15%)': '(power +20%, hero dmg +15%)', '최대 ·': 'Max ·', '와 짝이면 진화': 'evolves with',
'처용 진노': "Cheoyong's Wrath", '어의의 탕약!': "Royal Physician's Brew!", '노릴 원거리·마법 적이 없다': 'No ranged or magic enemies to target', '동이 튼다': 'Dawn breaks',
'보상 엽전 +': 'Reward coins +', '+30 엽전': '+30 coins', '검은 무녀의 결계!': "Dark Shaman's barrier!", '어명이오! 장승과 신수가 묶였다': 'Royal decree! Totems and guardians are bound',
'성벽이 버티지 못해!': 'The wall is failing!', '시설이 무너졌다': 'A building fell', '레벨 성벽 완성!': 'Wall built!', '성문이 부서졌다!': 'The gate is broken!',
'성벽이 무너졌다!': 'The wall collapsed!', '승리!': 'Victory!', '사당이 무너졌다': 'The Shrine has fallen', '처용이 쓰러졌다': 'Cheoyong has fallen', '수호 성공': 'defended',
'을 넘기지 못했다': 'was not survived', '패배': 'Defeat', '물리친 적': 'Enemies defeated', '동료': 'Heroes', '건물': 'Buildings', '자': 'Me', '폭': 'Bomb', '약': 'Heal', '전': 'Hero',
'준비': 'Prepare', '극한 도전': 'Extreme challenge', '무한 방어선': 'Endless defense', '엽전 던전': 'Coin dungeon', '경험치 던전': 'XP dungeon', '본부 2': 'HQ 2', '자동': 'Auto',
'원활 모드 켬': 'Smooth mode on', '원활 모드': 'Smooth mode', '돌판으로 걸어가 시설을 세우세요': 'Walk to a stone pad to build', '소리 켬': 'Sound on', '소리 끔': 'Sound off',
/* 적 */
'역병 백성': 'Plague villager', '좀비 궁수': 'Zombie archer', '좀비 군졸': 'Zombie soldier', '좀비 기마병': 'Zombie cavalry', '좀비 기마궁수': 'Zombie horse archer',
'좀비 양반': 'Zombie noble', '좀비 문신': 'Zombie official', '좀비 들개': 'Zombie dog', '역병 쥐': 'Plague rat', '좀비 까마귀': 'Zombie crow', '좀비 멧돼지': 'Zombie boar',
'좀비 황소': 'Zombie ox', '좀비 반달곰': 'Zombie bear', '좀비 범': 'Zombie tiger', '좀비 검사': 'Zombie swordsman', '좀비 왜군': 'Zombie raider', '좀비 사무라이': 'Zombie samurai',
'좀비 승려': 'Zombie monk', '좀비 대장군': 'Zombie grand general', '좀비 왕비': 'Zombie queen', '역신': 'Plague God', '검은 무녀': 'Dark Shaman', '좀비 무장': 'Zombie general', '역병 든 임금': 'Plague King',
/* 챕터 */
'역병 도는 마을': 'Plague Village', '버려진 장터': 'Abandoned Market', '눈 덮인 고개': 'Snowy Pass', '불타는 관아': 'Burning Magistracy', '안개 낀 나루': 'Misty Ferry',
'무너진 산성': 'Ruined Fortress', '귀신 나는 서원': 'Haunted Academy', '얼어붙은 궁궐 뒤뜰': 'Frozen Palace Garden', '황천 다리': 'Bridge of the Underworld',
'역병 든 궁궐': 'Plague Palace', '피어린 성곽길': 'Bloody Rampart Road', '역병 돈 포구': 'Plague Harbor', '버려진 광산': 'Abandoned Mine', '귀신 우는 대숲': 'Wailing Bamboo Forest',
'얼음 동굴': 'Ice Cave', '무너진 탑골': 'Fallen Pagoda Valley', '핏빛 단풍 산사': 'Crimson Maple Temple', '저주받은 왕릉': 'Cursed Royal Tomb', '불타는 한양 저잣거리': 'Burning Hanyang Streets',
'역병 군영': 'Plague Camp', '안개 덮인 섬': 'Fog Island', '검은 늪': 'Black Swamp', '쟿빛 고개': 'Ashen Pass', '잿빛 고개': 'Ashen Pass', '저승 문턱': "Death's Threshold", '해골 성채': 'Skull Citadel',
'얼어붙은 백두': 'Frozen Baekdu', '독기 서린 궁궐 지하': 'Toxic Palace Vaults', '하늘 다리': 'Sky Bridge', '어둠의 종묘': 'Dark Royal Shrine', '역신의 옥좌': "Plague God's Throne",
/* 시설 */
'눈에서 붉은 광선을 쏜다': 'Fires red beams from its eyes', '푸른 기운으로 적을 느리게 한다': 'Slows enemies with a blue aura', '탑 위 병사가 쏜다 (궁수 → 연노병 → 조총수로 강화, 단계마다 인원 증가)': 'Soldiers shoot from the tower (Archer → Crossbow → Musket, more each level)',
'금광': 'Gold Mine', '밤을 넘길 때마다 엽전 +20': '+20 coins every night survived', '화덕탑': 'Fire Tower', '가까이 온 적에게 불길을 뿜는다': 'Breathes fire at nearby enemies',
'화차': 'Hwacha', '신기전 여덟 발을 한꺼번에': 'Fires eight rocket arrows at once', '화포': 'Cannon', '포탄이 날아가 넓게 터진다': 'Shells burst over a wide area', '부적탑': 'Talisman Tower',
'번개가 적에서 적으로 옮겨 붙는다': 'Lightning jumps from enemy to enemy', '조선 병사가 나와 성문 앞을 지킨다 (강화할수록 병종과 인원 증가)': 'Joseon soldiers guard the gate (more types and troops each level)',
'우물': 'Well', '주변 처용과 시설의 체력을 되살린다': 'Restores HP of Cheoyong and buildings nearby',
'검사': 'Swordsman', '창수': 'Spearman', '극사': 'Halberdier', '조총병': 'Musketeer', '승병': 'Warrior monk', '기마병': 'Cavalry', '도사': 'Taoist',
/* 무기 */
'각궁': 'Horn Bow', '금빛 화살이 적 하나를 뚫고 나간다': 'A golden arrow pierces an enemy', '수노기': 'Repeating Crossbow', '푸른 쇠뇌살을 쉴 새 없이 쏜다': 'Fires blue bolts nonstop',
'조총': 'Musket', '느리지만 세고 멀리 간다. 적 셋을 뚫는다': 'Slow but strong and long-range. Pierces three enemies', '만파식적': 'Manpasikjeok Flute', '피리 소리가 부채꼴 음파로 퍼져 적을 밀어내고 뚫는다': 'Flute sound waves fan out, pushing and piercing enemies',
'칠지도': 'Seven-Branched Sword', '일곱 갈래 검기를 한꺼번에 날린다': 'Unleashes seven sword waves at once', '승자총통': 'Seungja Gun', '철환 여러 알을 흩뿌린다': 'Sprays iron pellets',
/* 신수 */
'사당 왼편': 'Left of Shrine', '사당 피해 30% 감소. 영혼이 나와 물결 방패로 적을 밀어내고 느리게 한다': 'Shrine takes 30% less damage. Its spirit pushes back and slows enemies with a wave shield',
'사당 오른편': 'Right of Shrine', '영혼이 날아올라 내리꽂으며 불길 자국을 남긴다': 'Its spirit dives down, leaving trails of fire', '성문 앞 왼편': 'Left of Gate',
'영혼이 적 무리로 뛰어들어 세 번 할퀴고 포효로 밀쳐 낸다': 'Its spirit leaps into the horde, claws three times and roars them back', '성문 앞 오른편': 'Right of Gate',
'영혼이 하늘을 휘감으며 번개를 다섯 번 내리친다': 'Its spirit coils through the sky and strikes lightning five times',
/* 영웅 */
'원거리': 'Ranged', '화살 다섯 대를 부채꼴로 쏜다': 'Fires five arrows in a fan', '학익진': 'Crane Wing Formation', '거북선이 나타나 포탄을 퍼붓는다': 'A Turtle Ship appears and bombards',
'근거리': 'Melee', '적에게 뛰어들어 회전 베기': 'Leaps in with a spinning slash', '살수대첩': 'Battle of Salsu', '거대한 물결이 적을 쓸어 간다': 'A huge wave sweeps enemies away',
'법사': 'Mage', '염주에서 금빛 광선을 쏜다': 'Fires golden beams from prayer beads', '정화 결계': 'Purifying Barrier', '큰 결계로 적을 태우고 아군을 치유': 'A big barrier burns enemies and heals allies',
'번개': 'Lightning', '벼락이 적에서 적으로 옮겨 붙는다': 'Lightning jumps from enemy to enemy', '귀주대첩': 'Battle of Gwiju', '화면 모든 적에게 벼락': 'Lightning on every enemy on screen',
'날쌘 공격': 'Swift strike', '분신 둘이 함께 비수를 던진다': 'Two clones throw daggers with him', '둔갑 연속베기': 'Shapeshift Slashes', '순간이동하며 적 열둘을 벤다': 'Teleports and slashes twelve enemies',
'마법': 'Magic', '여우불 셋이 적을 쫓아간다': 'Three fox fires chase enemies', '홀림': 'Bewitch', '적 여덟을 홀려 서로 싸우게 한다': 'Charms eight enemies into fighting each other',
'혼령술': 'Spiritcraft', '쓰러진 좀비의 혼을 인도해 잠시 아군 혼령으로 싸우게 한다': 'Guides fallen zombie souls to fight briefly as ally spirits', '저승길 인도': 'Path to the Afterlife',
'화면 안 적에게 피해를 주고 쓰러진 적을 혼령 아군으로 일으킨다': 'Damages enemies on screen and raises the fallen as spirit allies', '도술 검객': 'Sorcerer swordsman',
'칼을 휘둘러 적을 꿰뚫는 검기를 날린다': 'Swings his sword to send piercing sword waves', '화중병': 'Painted Soldiers', '그림 속 먹물 병사 여섯을 불러내 함께 싸운다': 'Summons six ink soldiers from a painting',
'권법': 'Martial arts', '권법 연타로 적을 기절시킨다': 'Stuns enemies with rapid punches', '승병 봉기': 'Monk Uprising', '승병 다섯을 불러 앞을 막는다': 'Calls five warrior monks to block the way',
'치유': 'Healer', '약재 주머니를 던지고 주변 처용과 동료를 치유한다': 'Throws herb pouches and heals Cheoyong and heroes nearby', '어의의 탕약': "Royal Physician's Brew",
'사당과 처용, 시설을 크게 회복하고 잠시 받는 피해를 줄인다': 'Greatly heals the Shrine, Cheoyong and buildings, and briefly reduces damage taken',
'적 사이를 오가며 세 번 연달아 벤다': 'Dashes between enemies, slashing three times', '화랑 검무': 'Hwarang Sword Dance', '일직선으로 돌진하며 앞의 적을 모두 벤다': 'Charges in a line, cutting down everything ahead',
'암살': 'Assassin', '귀화한 사무라이. 적진의 원거리·마법 유닛만 노려 뒤로 파고들어 벤다': 'A naturalized samurai. Slips behind enemy lines to cut down ranged and magic units',
'귀순의 칼': 'Blade of Allegiance', '화면 안 원거리·마법 적을 차례로 순간이동하며 모두 벤다': 'Teleports to every ranged and magic enemy on screen and cuts them down',
'비행': 'Flying', '하늘을 날며 불길을 뿜는다': 'Flies and breathes fire', '승천': 'Ascension', '하늘로 솟구치며 불덩이 비를 쏟는다': 'Soars up and rains fireballs',
'도깨비방망이를 던져 되돌아오게 한다': 'Throws a goblin club that boomerangs back', '방망이 지진': 'Club Quake', '땅을 세 번 내리쳐 적을 기절시킨다': 'Pounds the ground three times to stun enemies',
'수호': 'Guardian', '불길을 내뿜어 앞의 적을 태운다': 'Breathes fire to burn enemies ahead', '해치의 불바다': "Haechi's Sea of Fire", '앞쪽 땅을 불바다로 만든다': 'Turns the ground ahead into a sea of fire',
'태양 광선으로 여러 적을 꿰뚫는다': 'Pierces many enemies with sunbeams', '태양 강림': 'Descent of the Sun', '하늘에서 태양 광선이 쏟아진다': 'Sunbeams pour from the sky',
'불': 'Fire', '얼음': 'Ice', '기': 'Qi', '쇠': 'Metal', '해': 'Sun',
/* 신력 기술 */
'백귀야행': 'Night Parade of Ghosts', '천벌 유성우': 'Meteor Judgment', '뇌신강림': 'Thunder God Descends', '빙룡': 'Ice Dragon', '처용 대무': 'Great Cheoyong Dance',
'팔괘 부적진': 'Eight Trigram Talismans', '해모수 광선': 'Haemosu Beam', '화룡 회오리': 'Fire Dragon Whirl',
'진화: 귀신불이 맞으면 작게 터진다, 발수 +3': 'Evolve: ghost fire bursts on hit, +3 shots', '진화: 불바다가 두 배로 넓고 오래 탄다': 'Evolve: fire field twice as wide and long',
'진화: 벼락이 주변 적 셋에게 옮겨 붙는다': 'Evolve: lightning jumps to three nearby enemies', '진화: 맞은 적이 반드시 얼어붙는다': 'Evolve: hit enemies always freeze',
'진화: 부채가 커지고 불꽃 자국을 남긴다': 'Evolve: bigger fans that leave flame trails', '진화: 부적이 두 번 터진다': 'Evolve: talismans explode twice',
'진화: 광선이 굵어지고 맞은 적이 불탄다': 'Evolve: thicker beam that burns', '진화: 불회오리가 둘로 나뉜다': 'Evolve: the firestorm splits in two',
'귀화탄': 'Ghost Fire', '보랏빛 귀신불': 'purple ghost fires', '발이 적을 쫓아간다': 'chase enemies', '별똥불': 'Meteor Fire', '불타는 운석': 'burning meteors', '개가 떨어져 불바다를 남긴다': 'fall and leave fire fields',
'벼락': 'Thunderbolt', '하늘에서 벼락': 'lightning bolts', '줄기가 내리꽂힌다': 'strike from the sky', '얼음송곳': 'Ice Spikes', '개를 부채꼴로 쏘아 얼린다': 'fired in a fan to freeze',
'처용무': 'Cheoyong Dance', '부채': 'fans', '개가 처용 둘레를 돌며 벤다': 'circle Cheoyong and slash', '벽사부': 'Warding Talisman', '부적': 'talismans', '장이 날아가 터진다': 'fly out and explode',
'신궁 광선': 'Divine Bow Beam', '붉은 광선이 이어지며': 'A red beam chains through', '명을 꿰뚫는다': 'enemies', '불회오리': 'Firestorm', '불회오리가 적을 빨아들이며 태운다 (위력': 'A firestorm pulls in and burns enemies (power',
'속사': 'Rapid Fire', '쏘는 간격이 15% 짧아진다': 'Fire interval -15%', '겹발': 'Multishot', '한 번에 쏘는 발수가 하나 늘어난다': '+1 shot per volley', '관통': 'Pierce', '적 하나를 더 뚫는다': 'Pierces one more enemy',
'모든 공격 위력이 20% 오른다': 'All attack power +20%', '급소': 'Vital Strike', '치명타 확률 +8% (치명타는 두 배)': 'Crit chance +8% (crits deal double)', '축지': 'Swift Step', '이동이 15% 빨라진다': 'Move speed +15%',
'옥구슬 끌기': 'Bead Magnet', '옥구슬을 끌어오는 거리 +60%': 'Jade bead pickup range +60%', '정화수': 'Pure Water', '체력 40 회복, 최대 체력 +20': 'Heal 40 HP, max HP +20',
'사당 보수': 'Shrine Repair', '사당 내구도를 100 되살린다': 'Restore 100 Shrine HP', '장승 가호': 'Totem Blessing', '세운 시설의 위력과 속도 +25%': 'Buildings power and speed +25%',
/* 장비 */
'무기': 'Weapon', '모자': 'Hat', '옷': 'Robe', '토시': 'Bracers', '신': 'Shoes', '노리개': 'Charm',
'일반': 'Common', '우수': 'Uncommon', '희귀': 'Rare', '영웅': 'Hero', '전설': 'Legendary', '신화': 'Mythic', '강쇠 · 수문장': 'Gangsoe · Gate Captain', '김홍도 · 화원': 'Kim Hong-do · Court Painter', '곽재우 · 의병장': 'Gwak Jae-u · Righteous Army Leader', '강쇠': 'Gangsoe', '김홍도': 'Kim Hong-do', '곽재우': 'Gwak Jae-u', '철벽': 'Iron Wall', '풍속화': 'Genre Painting', '홍의장군': 'The Red-Robed General', '김만덕 · 해녀': 'Kim Man-deok · Haenyeo', '김만덕': 'Kim Man-deok', '물질': 'Deep Dive', '최무선 · 화약 장인': 'Choe Mu-seon · Gunpowder Smith', '아기 호랑이 범이': 'Beomi the Tiger Cub', '진돗개 백구': 'Baekgu the Jindo Dog', '까치': 'Magpie', '최무선': 'Choe Mu-seon', '범이': 'Beomi', '백구': 'Baekgu', '담금질': 'Tempering', '어흥': 'Roar', '충견': 'Loyal Dog', '반가운 소식': 'Good News', '최무선 + 화덕탑': 'Choe Mu-seon + Fire Furnace', '홍범도 · 포수': 'Hong Beom-do · Hunter', '이지함 · 도사': 'Yi Ji-ham · Taoist', '바우덕이 · 줄타기 광대': 'Baudeogi · Tightrope Dancer', '홍범도': 'Hong Beom-do', '이지함': 'Yi Ji-ham', '바우덕이': 'Baudeogi', '호랑이 사냥': 'Tiger Hunt', '회오리 부적': 'Whirlwind Talisman', '줄타기': 'Tightrope Walk', '장붕익 · 포도대장': 'Jang Bung-ik · Police Chief', '백달원 · 보부상': 'Baek Dal-won · Peddler', '무념 · 동자승': 'Munyeom · Child Monk', '돌쇠 · 나무꾼': 'Dolsoe · Woodcutter', '장붕익': 'Jang Bung-ik', '백달원': 'Baek Dal-won', '무념': 'Munyeom', '돌쇠': 'Dolsoe', '오랏줄': 'Binding Rope', '장날': 'Market Day', '백팔 염주': '108 Prayer Beads', '큰 도끼 회오리': 'Great Axe Whirl', '아래 등급 효과도 함께 적용': 'Lower-grade effects also apply', '고급': 'Fine',
'쇠뿔로 만든 활. 금빛 화살이 적을 뚫는다': 'A bow of ox horn. Golden arrows pierce enemies', '화살 관통 +1': 'Arrow pierce +1', '다섯 발마다 불화살이 터진다': 'Every fifth shot is an exploding fire arrow',
'화살이 세 갈래로 나간다': 'Arrows split three ways', '연달아 쏘는 쇠뇌': 'A rapid-fire crossbow', '쏘는 속도 +15%': 'Attack speed +15%', '맞은 적이 느려진다': 'Hit enemies are slowed',
'쇠뇌살이 두 번 튕긴다': 'Bolts bounce twice', '느리지만 세고 멀리 가는 총': 'A slow but strong long-range gun', '치명타 확률 +10%': 'Crit chance +10%', '처치한 적이 폭발한다': 'Slain enemies explode',
'총알이 모든 적을 뚫는다': 'Bullets pierce all enemies', '철환을 흩뿌리는 총통': 'A gun that sprays iron pellets', '철환 +2알': '+2 pellets', '가까운 적을 크게 밀쳐 낸다': 'Knocks nearby enemies far back',
'철환에 불이 붙는다': 'Pellets catch fire', '흑립': 'Black Gat', '선비의 검은 갓': "A scholar's black gat", '받는 피해 -10%': 'Damage taken -10%',
'체력 30% 아래로 떨어지면 2초 무적(한 판 한 번)': 'Below 30% HP, 2s invincibility (once per battle)', '5초마다 체력 3% 회복': 'Heal 3% HP every 5s', '전립': 'Jeollip Hat',
'무관이 쓰던 붉은 술 모자': "A military officer's tasseled hat", '치명타 확률 +5%': 'Crit chance +5%', '치명타 피해 +30%': 'Crit damage +30%', '큰 기술 대기 -20%': 'Ultimate cooldown -20%',
'봉시투구': 'Iron Helm', '쇠로 만든 장수의 투구': "A general's iron helmet", '가까이서 때린 적에게 피해를 돌려준다': 'Reflects damage to melee attackers', '사당 내구도 +20%': 'Shrine HP +20%',
'도포': 'Dopo Robe', '넓은 소매의 흰 도포': 'A white wide-sleeved robe', '옥구슬 경험치 +15%': 'Jade bead XP +15%', '옥구슬 끄는 거리 +50%': 'Jade bead pickup range +50%', '카드 다시 뽑기 +1': 'Card reroll +1',
'철릭': 'Cheollik', '무관의 군복': "An officer's uniform", '사당 내구도 +15%': 'Shrine HP +15%', '시설 위력 +20%': 'Building power +20%', '시작 엽전 +60': 'Starting coins +60',
'두정갑': 'Studded Armor', '쇠못을 박은 갑옷': 'Armor studded with iron nails', '밤마다 체력 25% 보호막': 'Shield of 25% HP each night', '비단 토시': 'Silk Bracers', '가벼운 비단 토시': 'Light silk bracers',
'쏘는 속도 +10%': 'Attack speed +10%', '신력 기술 대기 -10%': 'Spirit skill cooldown -10%', '한 번에 쏘는 발수 +1': '+1 shot per volley', '가죽 깍지': 'Leather Thumb Ring', '활 쏘는 손을 지키는 깍지': "An archer's thumb ring",
'정예·우두머리에게 피해 +25%': 'Damage vs elites and bosses +25%', '체력 10% 아래 일반 적은 바로 쓰러진다': 'Normal enemies below 10% HP die instantly', '미투리': 'Hemp Sandals', '삼으로 엮은 가벼운 신': 'Light woven hemp sandals',
'이동 속도 +10%': 'Move speed +10%', '10% 확률로 피해를 피한다': '10% chance to dodge', '목화': 'Official Boots', '관리의 검은 목화신': "An official's black boots", '움직이는 동안 받는 피해 -20%': 'Damage taken while moving -20%',
'옥노리개': 'Jade Charm', '푸른 옥을 단 노리개': 'A charm with blue jade', '각성까지 필요한 별 -1': '-1 star needed to awaken', '범 발톱 노리개': 'Tiger Claw Charm', '나쁜 기운을 막는 범 발톱': 'A tiger claw against evil',
'적 50마리마다 체력 10% 회복': 'Heal 10% HP every 50 kills', '삼작노리개': 'Triple Charm', '세 갈래 술이 달린 노리개': 'A charm with three tassels', '엽전 줍는 양 +30%': 'Coin pickup +30%', '동료 피해 +30%': 'Hero damage +30%',
'자석 부적': 'Magnet Talisman', '떨어진 옥구슬을 모두 끌어온다': 'Pulls in all dropped jade beads', '벼락 폭탄': 'Thunder Bomb', '화면 안 적 모두에게 큰 피해': 'Heavy damage to all enemies on screen',
'약과': 'Yakgwa', '체력 30% 회복': 'Heal 30% HP', '엽전 꾸러미': 'Coin Pouch', '엽전 +30': 'Coins +30', '챕터': 'Chapter',
'나무 활': 'Wooden Bow', '흑각궁': 'Black Horn Bow', '용각궁': 'Dragon Horn Bow', '천궁': 'Heaven Bow', '신궁': 'Divine Bow', '갓': 'Gat', '삿갓': 'Straw Hat', '옥로립': 'Jade Gat', '주립': 'Red Gat',
'금관립': 'Gold Crown Gat', '신령 갓': 'Spirit Gat', '무명 도포': 'Cotton Robe', '비단 도포': 'Silk Robe', '청 도포': 'Blue Robe', '자색 도포': 'Purple Robe', '금실 도포': 'Gold Thread Robe', '신선 도포': 'Immortal Robe',
'가죽 토시': 'Leather Bracers', '쇠 토시': 'Iron Bracers', '은 토시': 'Silver Bracers', '자개 토시': 'Pearl Bracers', '금 토시': 'Gold Bracers', '용 토시': 'Dragon Bracers',
'짚신': 'Straw Shoes', '가죽신': 'Leather Shoes', '태사혜': 'Taesa Shoes', '운혜': 'Cloud Slippers', '구름신': 'Cloud Shoes',
'매듭 노리개': 'Knot Charm', '호박 노리개': 'Amber Charm', '산호 노리개': 'Coral Charm', '비취 노리개': 'Jadeite Charm', '금 노리개': 'Gold Charm', '삼작 신물': 'Triple Relic',
/* 영웅 소개 */
'암살 · 왜검': 'Assassin · Katana',
'임진왜란 때 조선에 귀화한 사무라이 사야가예요. 적진의 원거리·마법 좀비만 노려 뒤로 순간이동해 베어요. 큰 기술 귀순의 칼은 화면 안 원거리·마법 적을 차례로 벱니다.': 'Sayaka, a samurai who joined Joseon during the Imjin War. He teleports behind ranged and magic zombies to cut them down. Ultimate, Blade of Allegiance, slays every ranged and magic enemy on screen in turn.',
'치유 · 약선': 'Healer · Herbal', '회복': 'Recovery',
'조선 최초의 어의녀예요. 약재 주머니를 던지며 처용과 동료를 치유해요. 큰 기술 어의의 탕약은 사당과 시설을 크게 회복하고 받는 피해를 줄여요.': "Joseon's first female royal physician. She throws herb pouches to heal Cheoyong and heroes. Ultimate, Royal Physician's Brew, greatly heals the Shrine and buildings and reduces damage taken.",
'도술 · 검기': 'Sorcery · Sword wave', '도술을 부리는 검객이에요. 칼을 휘둘러 적을 꿰뚫는 검기를 날려요. 큰 기술 화중병은 그림 속 먹물 병사 여섯을 불러내요.': 'A sorcerer swordsman. His sword sends out piercing sword waves. Ultimate, Painted Soldiers, summons six ink soldiers from a painting.',
'혼령 소환': 'Spirit summoning', '저승길을 안내하는 무조신이에요. 곁에서 쓰러진 좀비의 혼을 인도해 잠시 아군 혼령으로 싸우게 해요.': 'The shaman goddess who guides souls to the afterlife. She leads fallen zombie souls to fight briefly as ally spirits.',
'비행 · 불': 'Flying · Fire', '비행 화염': 'Flying flame', '승천을 꿈꾸는 비룡이에요. 하늘을 날며 불길을 뿜어요. 큰 기술 승천은 날아오르며 불덩이 비를 쏟아요.': 'A young dragon dreaming of ascension. It flies and breathes fire. Ultimate, Ascension, soars up and rains fireballs.',
'근거리 · 검무': 'Melee · Sword dance', '열다섯에 대가야를 친 신라 화랑이에요. 적 사이를 오가며 세 번 연달아 베어요.': 'A Silla Hwarang who fought Daegaya at fifteen. He dashes between enemies, slashing three times.',
'권법 · 승병': 'Martial arts · Monk', '임진왜란의 승병장이에요. 권법 연타로 적을 기절시키고, 큰 기술로 승병을 불러 앞을 막아요.': 'A warrior-monk leader of the Imjin War. Stuns with rapid punches, and his ultimate calls monks to hold the line.',
'원거리 · 활': 'Ranged · Bow', '멀리서 화살을 쏟아부어요. 큰 기술 학익진은 학의 날개처럼 펼친 화살비로 적 무리를 덮어요.': 'Pours arrows from afar. Ultimate, Crane Wing Formation, covers the horde in a wing-shaped arrow storm.',
'칼끝에서 번개를 내리쳐요. 큰 기술 귀주대첩은 넓은 땅에 벼락을 연달아 떨어뜨려요.': 'Calls lightning from his blade. Ultimate, Battle of Gwiju, drops bolt after bolt over a wide area.',
'원거리 화력': 'Ranged firepower', '태양 광선으로 여러 적을 한꺼번에 꿰뚫어요. 큰 기술은 태양 강림이에요.': 'Pierces many enemies at once with sunbeams. Ultimate: Descent of the Sun.',
'근거리 · 검': 'Melee · Sword', '앞장서서 검으로 적을 베어요. 큰 기술 살수대첩은 거센 물살로 적을 쓸어 버려요.': 'Leads the charge with his sword. Ultimate, Battle of Salsu, sweeps enemies away with a torrent.',
'법사 · 염주': 'Mage · Prayer beads', '염주에서 빛줄기를 쏘아요. 큰 기술 정화 결계는 둘레의 역병을 씻어 내고 아군을 지켜요.': 'Shoots beams of light from prayer beads. Ultimate, Purifying Barrier, cleanses the plague around him and protects allies.',
'여우불': 'Fox fire', '유도탄': 'Homing', '여우불이 적을 쫓아가 터져요. 큰 기술 홀림은 적들을 잠시 멍하게 만들어요.': 'Fox fires chase and burst on enemies. Ultimate, Bewitch, dazes enemies for a while.',
'분신': 'Clones', '분신을 만들어 함께 싸워요. 큰 기술 둔갑 연속베기는 순식간에 여러 적을 베어요.': 'Fights alongside his clones. Ultimate, Shapeshift Slashes, cuts down many enemies in an instant.',
'화염 방어': 'Flame defense', '불길을 내뿜어 앞의 적을 태워요. 큰 기술은 해치의 불바다예요.': "Breathes fire on enemies ahead. Ultimate: Haechi's Sea of Fire.",
'도깨비불': 'Goblin fire', '돌격': 'Charge', '도깨비방망이를 던지면 적을 뚫고 되돌아와요. 큰 기술은 방망이 지진이에요.': 'His thrown club pierces enemies and comes back. Ultimate: Club Quake.',
'보랏빛 귀신불이 적을 쫓아가요.': 'Purple ghost fires chase enemies.', '불타는 운석이 떨어져 불바다를 남겨요.': 'Burning meteors fall and leave fire fields.', '하늘에서 벼락이 내리꽂혀요.': 'Lightning strikes from the sky.',
'얼음송곳을 부채꼴로 쏘아 얼려요.': 'Fires ice spikes in a fan to freeze.', '부채가 처용 둘레를 돌며 베어요.': 'Fans circle Cheoyong and slash.', '부적이 날아가 터져요.': 'Talismans fly out and explode.',
'붉은 광선이 이어지며 적을 꿰뚫어요.': 'A red beam chains through enemies.', '불회오리가 적을 빨아들이며 태워요.': 'A firestorm pulls in and burns enemies.',
'처용 세트': 'Cheoyong Set', '공격력 +8%': 'Attack +8%', '처용 진노 대기 -20%': "Cheoyong's Wrath cooldown -20%", '처용무로 시작': 'Start with Cheoyong Dance', '무관 세트': 'Officer Set', '체력 +10%': 'HP +10%',
'병영 병사 +2': 'Barracks soldiers +2', '선비 세트': 'Scholar Set', '경험치 +10%': 'XP +10%', '공격 기술 하나로 시작': 'Start with one attack skill',
'피리 소리가 부채꼴 음파로 퍼져 적을 밀어내고 뚫어요.': 'Flute sound waves fan out, pushing and piercing enemies.', '일곱 갈래 검기를 한꺼번에 날려요.': 'Unleashes seven sword waves at once.',
'천부인': 'Heavenly Seals', '모든 능력치가 크게 오르는 하늘의 신물이에요.': 'A heavenly relic that greatly raises all stats.', '독보': 'Peerless',
/* 로비 */
'챕터 1번 도전하기': 'Play a chapter once', '장비 1번 강화하기': 'Upgrade gear once', '뽑기 1번 하기': 'Summon once', '터치하여 시작': 'Tap to Start', '역병 든 밤, 처용이 마을을 지킨다': 'A night of plague. Cheoyong guards the village.',
'시제품 0.4': 'Prototype 0.4', '가득': 'Full', '상점': 'Shop', '장비': 'Gear', '모험': 'Adventure', '· 밤': '·', '번': '', '지도 ▸': 'Map ▸', '출석': 'Check-in', '임무': 'Quests', '패스': 'Pass', '축제': 'Event',
'랭킹': 'Ranking', '우편': 'Mail', '설정': 'Settings', '업적': 'Achievements', '도감': 'Collection', '이야기': 'Story', '깨어난 수호자': 'Awakened Guardians', '오프닝 다시 보기': 'Replay opening', '최후의 결전! ': 'Final Battle! ', '우두머리 출현! ': 'Boss appears! ', '친구': 'Friends', '문파': 'Clan', '순찰 보상': 'Patrol Reward', '모험 시작': 'Start Adventure', '시간': 'h', '분': 'm',
'착용': 'Equip', '영웅까지 같은 장비 3개 · 전설·신화는 같은 칸 2개를 먹여 +1~+3 · 도면': 'Up to Epic: 3 identical items · Legendary/Mythic: feed 2 of the same slot for +1~+3 · Blueprints',
'부위': 'pieces', '공격': 'ATK', '체력': 'HP', '일괄 착용': 'Equip best', '일괄 합성': 'Merge all', '가진 장비가 없어요. 상점에서 뽑아 보세요.': 'No gear yet. Try summoning in the Shop.',
'출전': 'Deployed', '함께 싸울 영웅을 2명까지 데려가요': 'Bring up to 2 heroes into battle', '큰 기술 ·': 'Ultimate ·', '· 조각': '· Shards', '출전 빼기': 'Remove', '출전하기': 'Deploy', '레벨업': 'Level up',
'별을 올려야 해요': 'Raise stars first', '별 올리기': 'Star up', '최고': 'Max', '조각 10개를 모으면 함께할 수 있어요. 상점의 영웅 뽑기에서 얻어요.': 'Collect 10 shards to recruit. Get them from Hero Summon in the Shop.',
'맞이하기': 'Recruit', '뽑으러 가기': 'Go summon', '위력': 'Power', '5단계': 'Lv.5', '개 · 별을 올리면 전투 속 기술이 세져요': '· Raise stars to power up skills in battle', '진화 짝 (전투 중)': 'Evolution pair (in battle)',
'무료 엽전': 'Free coins', '엽전 500': '500 coins', '무료': 'Free', '내일 다시': 'Tomorrow', '매일': 'Daily', '엽전 5,000': '5,000 coins', '옥 50': '50 Jade', '신력석 상자': 'Spirit Stone Box', '신력석 20': '20 Spirit Stones',
'옥 80': '80 Jade', '인기': 'Popular', '횃불 묶음': 'Torch Bundle', '횃불 30': '30 Torches', '옥 40': '40 Jade', '옥 주머니': 'Jade Pouch', '옥 300': '300 Jade', '시험용 무료': 'Free (test)', '시제품': 'Prototype',
'옥 상자': 'Jade Chest', '옥 1,000': '1,000 Jade', '옥으로 장비와 동료를 뽑아요': 'Summon gear and heroes with Jade', '장비 뽑기': 'Gear Summon',
'10번 뽑으면 희귀 이상 1개 보장. 전설, 신화 장비가 나올 수 있어요.': '10 pulls guarantee one Rare or better. Legendary and Mythic gear can appear.', '확률 안내': 'Odds', '1번': 'x1', '10번': 'x10', '영웅 뽑기': 'Hero Summon',
'이순신, 강감찬, 삼족오 같은 전설 영웅 조각이 나와요. 조각으로 영웅을 맞이하고 별을 올려요.': 'Get shards of legendary heroes like Yi Sun-sin, Gang Gam-chan and Samjogo. Use shards to recruit heroes and raise stars.',
'물건': 'Items', '옥이 부족해요': 'Not enough Jade', '신력석 5': '5 Spirit Stones', '엽전 800': '800 coins', '확인': 'OK', '한 번 더': 'Again', '장비 뽑기 확률': 'Gear Summon Odds',
'10번 뽑기는 희귀 이상 1개를 꼭 줘요. 칸(무기, 갓, 도포, 토시, 신, 노리개)은 똑같은 확률이에요.': 'A 10-pull always gives one Rare or better. Every slot (weapon, gat, robe, bracers, shoes, charm) has equal odds.',
'영웅 뽑기 확률': 'Hero Summon Odds', '전설 영웅 조각 2개 (이순신, 강감찬, 삼족오)': '2 Legendary hero shards (Yi Sun-sin, Gang Gam-chan, Samjogo)', '영웅 등급 조각 3개 (을지문덕, 원효대사, 구미호)': '3 Epic hero shards (Eulji Mundeok, Wonhyo, Gumiho)',
'희귀 조각 5개 (홍길동, 해태)': '5 Rare shards (Hong Gil-dong, Haetae)', '일반 조각 5개 (도깨비)': '5 Common shards (Dokkaebi)', '신력석 5개': '5 Spirit Stones', '같은 등급 안의 영웅은 똑같은 확률이에요.': 'Heroes of the same grade have equal odds.',
'모험 지도': 'Adventure Map', '밤': 'Night', '번을 버티면 이겨요. 마지막 밤에는 우두머리가 나와요.': 'nights to win. The boss appears on the last night.', '권장 전투력': 'Recommended power', '· 내 전투력': '· My power',
'최고 기록:': 'Best:', '없음': 'None', '도전하기': 'Challenge', '다른 방식으로 도전하기': 'Other modes', '미션 3개 별 3개': '3 missions, 3 stars', '끝없이 버티기': 'Survive endlessly', '엽전 3배': 'Coins x3', '경험치 3배': 'XP x3',
'피해량 기록': 'Damage record', '횃불이 모자라요': 'Not enough Torches', '챕터에 들어가려면 횃불 5개가 필요해요. 횃불은 6분마다 1개씩 차요.': 'Entering a chapter costs 5 Torches. 1 Torch refills every 6 minutes.',
'옥 40으로 30개 채우기': 'Refill 30 for 40 Jade', '전투를 열지 못했어요': "Couldn't open the battle", '시험 전투 중... (챕터': 'Test battle... (Chapter', '완료': 'Done', '실패': 'Failed', '승리': 'Victory',
'· 다음 챕터 열림!': '· Next chapter unlocked!', '물리친 좀비': 'Zombies defeated', '초': 's', '피해 비율': 'Damage share', '전체 피해': 'Total damage', '보상': 'Rewards', '레벨 올라감!': 'Level up!',
'광고 보고 2배': 'Watch ad for x2', '시제품: 광고 없이 바로': 'Prototype: no ad needed', '경험': 'XP', '잠김': 'Locked', '· 레벨': '· Lv.', '공격력 +': 'ATK +', '체력 +': 'HP +', '(착용': '(equipped',
'/6) · 2부위': '/6) · 2 pcs', '· 4부위': '· 4 pcs', '· 6부위': '· 6 pcs', '· 강화에': '· Upgrade uses', '개 (보유': '(own', '지금 착용:': 'Equipped:', '분해': 'Salvage',
'처용 일행이': "Cheoyong's party patrolled the village for", '동안 마을을 돌았어요. (최대 16시간)': '(max 16h).', '챕터를 깰수록 한 시간에 얻는 양이 늘어요.': 'Clear more chapters to earn more per hour.',
'받기': 'Claim', '빠른 순찰': 'Quick Patrol', '횃불 5 · 2시간치': '5 Torches · 2h worth', '7일 출석': '7-Day Check-in', '일': 'Day', '받음': 'Claimed', '일째 받기': 'Claim', '내일 또 와요': 'Come back tomorrow',
'오늘의 임무': "Today's Quests", '새 우편이 없어요.': 'No new mail.', '처용, 조선좀비에 오신 것을 반겨요!': 'Welcome to K Zombi!', '마을을 지켜 줄 처용님께 첫 선물을 보내요.': 'Here is a first gift for Cheoyong, guardian of the village.',
'음악 켬': 'Music on', '음악 끔': 'Music off', '저장은 이 기기에 자동으로 돼요.': 'Progress is saved on this device automatically.', '처음부터 다시': 'Start over',
'시즌 패스': 'Season Pass', '년': '/', '월 시즌 · 전투를 하면 패스 점수가 쌓여요': 'season · Battles earn pass points', '단계 ·': 'Tier ·', '단계': 'Tier', '황금 패스': 'Golden Pass', '황금 패스 사용 중': 'Golden Pass active',
'황금 패스 열기 990원': 'Unlock Golden Pass ₩990', '결제 준비 중': 'Payments coming soon', '좀비 100마리 물리치기': 'Defeat 100 zombies', '좀비 1,000마리 물리치기': 'Defeat 1,000 zombies', '좀비 10,000마리 물리치기': 'Defeat 10,000 zombies',
'첫 승리': 'First victory', '10번 승리': '10 victories', '50번 승리': '50 victories', '챕터 3 열기': 'Unlock Chapter 3', '챕터 5 열기': 'Unlock Chapter 5', '챕터 10 열기': 'Unlock Chapter 10',
'영웅 3명 모으기': 'Collect 3 heroes', '영웅 8명 모으기': 'Collect 8 heroes', '뽑기 10번': '10 summons', '뽑기 50번': '50 summons', '장비 강화 20번': '20 gear upgrades', '진행': 'Progress',
'모은 것': 'Collected', '· 새로 모은 칸을 누르면 옥을 받아요': '· Tap newly collected entries to get Jade', '일째': 'Day', '처용 맞이 축제': 'Cheoyong Welcome Festival',
'이번 달 안에 7일을 들르면 날마다 선물을 받아요. 하루에 한 칸씩!': 'Visit on 7 days this month for a daily gift. One box per day!', '남은 기간': 'Time left', '이번 축제 선물을 모두 받았어요': 'All festival gifts claimed',
'주간 랭킹': 'Weekly Ranking', '이번 주(': 'This week (', ') 물리친 좀비 수 + 승리 300점 · 내 점수': '): zombies defeated + 300 per win · My score', '불러오는 중...': 'Loading...',
'온라인 순위표에 연결되지 않았어요.': 'Not connected to the online leaderboard.', 'hankuk-in.com 에서 열면 순위가 보여요.': 'Open on hankuk-in.com to see rankings.', '순위를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.': "Couldn't load rankings. Please try again later.",
'아직 이번 주 기록이 없어요. 첫 번째가 되어 보세요!': 'No scores this week yet. Be the first!', '로그인하고 내 점수 올리기': 'Log in to post my score', '내 친구 코드': 'My friend code', '곧 열려요': 'Coming soon',
'친구 추가, 하루 한 번 횃불 선물 주고받기, 친구 동료 빌려 쓰기를 준비하고 있어요.': "Coming: add friends, trade a daily Torch gift, and borrow friends' heroes.",
'문파를 세우거나 들어가서 문파원과 함께 우두머리 좀비를 잡고, 문파 상점과 문파 출석 보상을 받게 돼요.': 'Found or join a clan to hunt boss zombies together and earn clan shop and check-in rewards.',
'문파 만들기': 'Create clan', '문파 찾기': 'Find clan', '내 문파:': 'My clan:', '아직 문파가 없어요': 'No clan yet', '챕터에 들어갈 때 5개를 써요. 6분마다 1개씩 차오르고 최대 30개예요.': 'Each chapter costs 5. Refills 1 every 6 minutes, up to 30.',
'옥 40으로 30개': '30 for 40 Jade', '패스 선물을 받았어요': 'Pass reward claimed', '황금 패스 선물을 받았어요': 'Golden Pass reward claimed', '결제는 준비 중이에요. 곧 열려요!': 'Payments are coming soon!',
'업적 보상을 받았어요': 'Achievement reward claimed', '도감 보상 옥': 'Collection reward Jade', '축제 선물을 받았어요': 'Festival gift claimed', '앞 챕터를 먼저 깨야 해요': 'Clear the previous chapter first',
'보상 상자: 옥 50, 신력석 5': 'Reward chest: 50 Jade, 5 Spirit Stones', '받았어요': 'Claimed', '· 레벨 올라감!': '· Level up!', '빠른 순찰: 엽전': 'Quick Patrol: coins', '일째 출석 보상을 받았어요': 'check-in reward claimed',
'첫 선물을 받았어요': 'First gift claimed', '저장을 모두 지우고 처음부터 할까요?': 'Erase all progress and start over?', '(경험': '(XP', '공격력': 'ATK', '· 체력': '· HP', '· 전투력': '· Power', '깬 챕터': 'Chapters cleared',
'· 도전': '· Play', '엽전이나': 'Not enough coins or', '도면이 모자라요': 'Not enough blueprints', '최대 레벨이에요. 합성으로 등급을 올리세요': 'Max level. Merge to raise the grade.', '가장 좋은 장비를 입었어요': 'Best gear equipped',
'합성': 'Merge', '번 성공!': 'merged!', '합성할 장비가 없어요': 'Nothing to merge', '개를 얻었어요': 'obtained', '별': 'Stars', '개!': '!', '이(가) 함께해요!': 'joined you!', '시험용: 옥 300': 'Test: 300 Jade', '시험용: 옥 1,000': 'Test: 1,000 Jade',
'보상이 2배가 됐어요': 'Rewards doubled', '처용, 조선좀비 (K-ZOMBIE)': 'K Zombi', '밤 맞이': 'Start Night', '처용, 조선좀비': 'K Zombi', '조선 수호신 디펜스 · 전투 시험 화면': 'Joseon guardian defense · battle test',
'전투 시작': 'Start Battle', '일시정지': 'Paused', '숨을 고르는 중': 'Catching your breath', '계속하기': 'Resume', '포기하고 나가기': 'Give up', '다시 하기': 'Retry',
'전투력': 'Power', "철갑": "Armored", "광폭": "Berserk", "거대": "Giant", "☁ 저장 중": "☁ Saving", "구글로 로그인하고 내 점수 올리기": "Sign in with Google to post my score", "hankuk-in.com 에서 열어야 로그인할 수 있어요": "Open on hankuk-in.com to sign in", "계정 연결을 준비 중이에요. 잠시 뒤 다시 눌러 주세요": "Connecting your account. Please tap again in a moment", "구글 계정으로 로그인했어요": "Signed in with Google", "이 주소에서는 구글 로그인이 아직 허용되지 않았어요": "Google sign-in is not allowed on this address yet", "구글 로그인이 아직 켜지지 않았어요 (관리자 설정 필요)": "Google sign-in is not enabled yet (admin setup needed)", "이 이메일은 이메일 로그인으로 가입돼 있어요. 이메일로 로그인해 주세요": "This email is registered with email sign-in. Please sign in with email", "로그인하지 못했어요:": "Sign-in failed:", "로그인 모듈을 불러오지 못했어요": "Couldn't load the sign-in module", "엽전·장비·영웅 기록이 계정에 저장되고, 다른 기기에서 로그인하면 이어서 할 수 있어요.": "Your coins, gear and heroes are saved to your account, so you can continue on any device.", "지금 저장": "Save now", "로그인하지 않아도 이 기기에 저장돼요. 로그인하면 다른 기기에서도 이어서 할 수 있어요. (Anibrix·ASCEND와 같은 계정)": "Progress is saved on this device even without signing in. Sign in to continue on other devices. (Same account as Anibrix and ASCEND)", "구글로 가입·로그인": "Sign up / in with Google", "이메일로 로그인": "Sign in with email", "로그아웃할까요? 이 기기 저장은 그대로 남아요.": "Log out? Progress on this device stays.", "계정에 저장했어요": "Saved to your account", '계정': 'Account', '지금은 이 기기에만 저장돼요. hankuk-in.com 에서 열면 구글 계정으로 저장할 수 있어요.': 'Saved on this device only. Open on hankuk-in.com to save with your Google account.', '구글로 로그인': 'Sign in with Google', '구글 계정으로 저장': 'Save with Google', '로그아웃': 'Log out', '로그인': 'Log in', '레벨 올리기': 'Level up', '닫기': 'Close', '취소': 'Cancel', '뽑기': 'Summon', '동료 뽑기': 'Hero Summon',
'쿠폰 입력': 'Enter code', '행사 코드를 입력하세요': 'Enter your event code', '쿠폰 코드': 'Code', '결제 준비 중': 'Coming soon', '없는 코드예요': 'Invalid code', '이미 쓴 코드예요': 'Code already used', '쿠폰 보상: 옥': 'Code reward: Jade',
/* 친구·문파 */
'로그인이 필요해요': 'Login required', '온라인 연결 안 됨': 'Not connected', 'hankuk-in.com 에서 열면 친구·문파를 쓸 수 있어요.': 'Open on hankuk-in.com to use Friends and Clans.', '서버에 연결하지 못했어요': 'Could not reach the server', '구글로 가입·로그인': 'Sign up / log in with Google', '신청': 'Request', '받은 신청': 'Requests', '수락': 'Accept', '거절': 'Decline', '🔥 받기': '🔥 Take', '🔥 보내기': '🔥 Send', '보냄': 'Sent', '알 수 없음': 'Unknown', '아직 친구가 없어요. 친구 코드를 주고받아 보세요!': 'No friends yet. Trade friend codes!', '친구 코드 6자리': '6-letter friend code', '친구 코드를 넣어 주세요': 'Enter a friend code', '내 코드예요': 'That\'s your code', '없는 친구 코드예요': 'No such friend code', '이미 친구예요': 'Already friends', '친구는 30명까지예요': 'Up to 30 friends', '친구가 되었어요!': 'You are now friends!', '친구 신청을 보냈어요': 'Friend request sent', '신청을 거절했어요': 'Request declined', '횃불을 선물했어요': 'Torch sent', '오늘은 10개까지 받을 수 있어요': 'You can take up to 10 a day', '횃불 +1': 'Torch +1', '접속 중': 'Online', '내 문파': 'My Clan', '주간 순위': 'Weekly Rank', '문파 이름 검색': 'Search clan name', '검색': 'Search', '가입': 'Join', '문파가 없어요. 직접 세워 보세요!': 'No clans yet. Found one!', '문파 이름 (2~12자)': 'Clan name (2-12)', '세우기': 'Found', '이번 주 문파 기록이 아직 없어요': 'No clan records this week', '보상 받기': 'Claim', '문파원': 'Members', '문주': 'Leader', '강퇴': 'Kick', '문파 해산': 'Disband', '탈퇴': 'Leave', '문파 출석!': 'Clan check-in!', '내보냈어요': 'Kicked', '문파 이름은 2~12자예요': 'Clan name must be 2-12 characters', '엽전이 모자라요': 'Not enough coins', '이미 있는 문파 이름이에요': 'That clan name is taken', '문파원이 가득 찼어요': 'The clan is full', '이 문파에는 들어갈 수 없어요': 'You can\'t join this clan', '문파를 해산했어요': 'Clan disbanded', '문파에서 나왔어요': 'You left the clan', '문파에서 내보내졌어요': 'You were removed from the clan', '문파가 해산되었어요': 'The clan was disbanded', '이 문파원을 내보낼까요?': 'Remove this member?', '문파에서 나갈까요?': 'Leave the clan?', '문파를 해산할까요? 문파 이름은 다시 쓸 수 없어요.': 'Disband the clan? The name cannot be reused.', '출석한 문파원이 많을수록 모두의 보상이 커져요 (엽전 200×출석 인원, 5명 이상이면 옥 20 추가)': 'More members checking in means bigger rewards for all (200 coins × check-ins, +20 Jade at 5+)',
/* 친구 초대 */
'초대하기': 'Invite', '친구 초대하기': 'Invite friends', '친구에게 받기': 'Get from friends', '친구 초대': 'Invite a friend', '환영 선물': 'Welcome gift', '친구 초대로 왔어요!': 'You came by invitation!', '나중에': 'Later', '🙏 횃불 조름': '🙏 Asking for torches', '횃불을 졸랐어요': 'Asked for torches', '초대 링크를 보냈어요': 'Invite link sent', '초대 링크를 복사했어요. 카카오톡에 붙여넣어 보내 주세요': 'Invite link copied. Paste it in a chat app to send', '아래 링크를 길게 눌러 복사한 뒤 카카오톡에 붙여넣어 보내 주세요': 'Long-press the link below to copy it, then paste it in a chat app', 'hankuk-in.com 에서 열어 주세요': 'Please open on hankuk-in.com', '보상은 구글 로그인 뒤에 정산돼요': 'Rewards are settled after Google login', '챕터에 들어갈 때 5개를 써요. 6분마다 1개씩 최대 30개까지 차요. 친구 선물과 초대로 받은 횃불은 30개를 넘어 99개까지 쌓여요.': 'Entering a chapter costs 5. One refills every 6 minutes up to 30. Torches from friends and invites stack past 30, up to 99.'
};

/* 숫자가 섞인 문장 규칙 (앞에서부터 적용) */
const RULES = [
  /* 점검 11-30: 남은 영어 */
  [/^◆ 같은 계열 · 이 기술 위력 \+(\d+)%, (.+) 공격 \+8%$/, (m, a, h) => '◆ Same element · this skill +' + a + '%, ' + (DICT[h] || h) + ' attack +8%'],
  [/^◆ (.+)와 함께일 때만 나오는 기술$/, (m, h) => '◆ Only appears with ' + (DICT[h] || h)],
  [/^(.+)와 함께일 때만 나오는 기술$/, (m, h) => 'Only appears with ' + (DICT[h] || h)],
  [/^꿈 나비 1마리가 날아가 터진다$/, () => '1 dream butterfly flies and bursts'],
  [/^물기둥 1개가 솟아 적을 띄운다$/, () => '1 water spout bursts up'],
  [/^큰 포탄 1발, 넓게 터진다$/, () => '1 big shell, wide blast'],
  [/^약병 1개가 깨져 독 웅덩이를 남긴다$/, () => '1 flask shatters into a poison pool'],
  [/^보랏빛 귀신불 (\d+)발이 적을 쫓아간다$/, (m, a) => a + ' purple ghost fires chase enemies'],
  [/^불타는 운석 (\d+)개가 떨어져 불바다를 남긴다$/, (m, a) => a + (a === '1' ? ' meteor falls' : ' meteors fall') + ', leaving fire fields'],
  [/^하늘에서 벼락 (\d+)줄기가 내리꽂힌다$/, (m, a) => a + (a === '1' ? ' lightning bolt strikes' : ' lightning bolts strike') + ' from the sky'],
  [/^얼음송곳 (\d+)개를 부채꼴로 쏘아 얼린다$/, (m, a) => 'Fires ' + a + ' ice spikes in a fan to freeze'],
  [/^부적 (\d+)장이 날아가 터진다$/, (m, a) => a + (a === '1' ? ' talisman flies out and explodes' : ' talismans fly out and explode')],
  [/^붉은 광선이 이어지며 (\d+)명을 꿰뚫는다$/, (m, a) => 'A red beam pierces ' + a + (a === '1' ? ' enemy' : ' enemies')],
  [/^불회오리가 적을 빨아들이며 태운다 \(위력 (\d+)%\)$/, (m, a) => 'A firestorm pulls in and burns enemies (power ' + a + '%)'],
  [/^치명타 확률 \+(\d+)% \(치명타는 두 배 반\)$/, (m, a) => 'Crit chance +' + a + '% (crits deal 2.5x)'],
  [/^세운 시설의 위력과 속도 \+(\d+)%$/, (m, a) => 'Buildings: power and speed +' + a + '%'],
  [/^불부채가 (\d+)곳에 불 장판을 깐다$/, (m, a) => 'Fire fan lays ' + a + (a === '1' ? ' fire field' : ' fire fields')],
  [/^얼음 부채살 (\d+)개, 맞은 적이 느려진다$/, (m, a) => a + ' ice fan shards, hit enemies slow down'],
  [/^북채 번개가 (\d+)명에게 옮겨 간다$/, (m, a) => 'Drumstick lightning jumps to ' + a + ' enemies'],
  [/^벽사 빛살 (\d+)줄기가 꿰뚫는다$/, (m, a) => a + ' warding light rays pierce through'],
  [/^부리는 귀신 (\d+)이 적에게 달려든다$/, (m, a) => a + (a === '1' ? ' summoned ghost rushes' : ' summoned ghosts rush') + ' enemies'],
  [/^꽃잎 (\d+)송이가 떨어져 터진다$/, (m, a) => a + (a === '1' ? ' petal bomb falls and bursts' : ' petal bombs fall and burst')],
  [/^함께한 영웅의 위력 \+(\d+)%, 큰 기술이 빨리 찬다$/, (m, a) => 'Allied heroes power +' + a + '%, ultimates charge faster'],
  [/^(원효대사|강감찬|전우치|사명대사|대장금|화랑 사다함|김충선|이무기|장영실)의 결의$/, (m, h) => (DICT[h] || h) + "'s Resolve"],
  [/^(원효대사|강감찬|전우치|사명대사|대장금|화랑 사다함|김충선|이무기|장영실) 위력 \+(\d+)%$/, (m, h, a) => (DICT[h] || h) + ' power +' + a + '%'],
  [/^같은 계열 · 이 기술 위력 \+(\d+)%, (.+) 공격 \+8%$/, (m, a, h) => 'Same element · this skill +' + a + '%, ' + (DICT[h] || h) + ' attack +8%'],
  [/^상성 ↑ (.+)$/, (m, h) => 'Synergy ↑ ' + (DICT[h] || h)],
  [/^가장 붐비는 곳에 가위눌림 장판, 적 ([\d.]+)초 묶음$/, (m, a) => 'Paralysis field on the densest spot, binds ' + a + 's'],
  [/^꿈 나비 (\d+)마리가 날아가 터진다$/, (m, a) => a + ' dream butterflies fly and burst'],
  [/^물기둥 (\d+)개가 솟아 적을 띄운다$/, (m, a) => a + ' water spouts burst up'],
  [/^큰 포탄 (\d+)발, 넓게 터진다$/, (m, a) => a + ' big shells, wide blast'],
  [/^약병 (\d+)개가 깨져 독 웅덩이를 남긴다$/, (m, a) => a + ' flasks shatter into poison pools'],
  [/^톱니 칼날이 처용 둘레를 한 바퀴 벤다 \(반경 (\d+)\)$/, (m, a) => 'Gear blade slashes around Cheoyong (radius ' + a + ')'],
  [/^모래 회오리가 적을 휘감으며 깎는다 \(위력 (\d+)%\)$/, (m, a) => 'Sand twister grinds enemies (power ' + a + '%)'],
  [/^바람 화살 (\d+)발이 세 명을 꿰뚫는다$/, (m, a) => a + ' wind arrows pierce three'],
  [/^별빛 화살 (\d+)발이 길게 꿰뚫는다$/, (m, a) => a + ' starlight arrows pierce far'],
  [/^혼불 (\d+)개가 적을 잇고, 맞힐 때 처용 체력 회복$/, (m, a) => a + ' soulfires chain enemies and heal Cheoyong'],
  [/^여섯 방향으로 칼날을 날린다 \((\d+)발\)$/, (m, a) => 'Blades fly in six directions (' + a + ')'],
  [/^땅에서 용암이 (\d+)번 솟아 태운다$/, (m, a) => 'Lava bursts ' + a + ' times'],
  [/^그림자 분신 (\d+)개가 적에게 달려들어 터진다$/, (m, a) => a + ' shadow clones rush and burst'],
  [/^별 (\d+)개가 떨어져 터진다$/, (m, a) => a + ' stars fall and burst'],
  [/^희귀 카드! (.+) \+2단계$/, (m, a) => 'Rare card! ' + (DICT[a] || a) + ' +2 levels'],
  [/^하나를 고르십시오 · (.+)$/, (m, a) => 'Choose one · ' + a],
  [/출시 기념 · (\d+)일 남음/g, (m, a) => 'Launch sale · ' + a + ' days left'],
  [/ · 남은 기간 (\d+)일/g, (m, a) => ' · ' + a + ' days left'],
  [/^(.+) · 건설 칸 \+(\d+)$/, (m, a, n) => (DICT[a] || a) + ' · build slots +' + n],
  [/^건설 칸 가득 · 본부 레벨업$/, () => 'Build slots full · upgrade HQ'],
  [/^건설 칸 (\d+)\/(\d+)$/, (m, a, b) => 'Build slots ' + a + '/' + b],
  [/^건설 칸 (\d+) → (\d+)$/, (m, a, b) => 'Build slots ' + a + ' → ' + b],
  [/^본부 (\d)레벨 필요$/, (m, a) => 'Needs HQ Lv' + a],
  [/^(.+) 최대 (\d+)개$/, (m, a, n) => (DICT[a] || a) + ' max ' + n],
  [/^상한 증가: (.+)$/, (m, a) => 'Limit up: ' + a.split(', ').map(s => { const q = s.split(' '); const n = q.pop(); const k = q.join(' '); return (DICT[k] || k) + ' ' + n; }).join(', ')],
  [/^T(\d+) (.+)$/g, (m, a, b) => 'T' + a + ' ' + (DICT[b] || b)],
  [/품질 (\d+)% · T(\d+)/g, (m, a, b) => 'Quality ' + a + '% · T' + b],
  [/전투력 ([\d,]+) → /g, (m, a) => 'Power ' + a + ' → '],
  [/지금 착용: (.+) Lv(\d+)/g, (m, a, b) => 'Equipped: ' + (DICT[a] || a) + ' Lv' + b],
  [/지금 진행: (\d+)장 · 장비 단계 T(\d+)/g, (m, a, b) => 'Progress: Ch.' + a + ' · Gear tier T' + b],
  [/0% \((\d+)장 이후\)/g, (m, a) => '0% (from Ch.' + a + ')'],
  [/(일반|고급|희귀|영웅|전설|유니크|신화) 획득!/g, (m, a) => ({"일반":"Common","고급":"Uncommon","희귀":"Rare","영웅":"Epic","전설":"Legendary","유니크":"Unique","신화":"Mythic"})[a] + ' item!'],
  [/^★ (.+?) · (.+)$/g, (m, a, b) => { const U = {"처용의 분노":["Cheoyong's Wrath","Slain enemies explode"],"해치의 불씨":["Haechi's Ember","Fire rate +15%, crit damage +30%"],"저승사자의 낫":["Reaper's Scythe","Normal enemies under 10% HP die instantly"],"철갑 반사":["Iron Reflect","Melee attackers take damage back"],"옥황의 축복":["Jade Emperor's Blessing","Heal 3% HP every 5s"],"사방신의 가호":["Four Guardians' Ward","2s invincible below 30% HP"],"신명":["Divine Spirit","Ultimate cooldown -20%"],"장군의 기백":["General's Spirit","Tower power +20%"],"흡혈 부적":["Vampire Charm","Lifesteal +3%"],"바람신":["Wind God","Move +10%, 10% dodge"],"금두꺼비":["Golden Toad","Coins +60%"],"귀신잡이":["Ghost Hunter","Elite/Boss damage +50%"],"쌍검무":["Twin Blade Dance","Fire rate +25%"],"천둥 부적":["Thunder Charm","Crit chance +15%"],"도깨비 방망이":["Dokkaebi's Club","Companion damage +40%"]}; return '★ ' + (U[a] ? U[a][0] + ' · ' + U[a][1] : a + ' · ' + b); }],
  [/(정예·우두머리 피해|기술 대기 감소|받는 피해 감소|치명 확률|치명 피해|공격 속도|이동 속도|시설 피해|영웅 피해|엽전 획득|공격력|체력|피흡) \+([\d.]+)%/g, (m, a, b) => ({"공격력":"ATK","체력":"HP","치명 확률":"Crit chance","치명 피해":"Crit damage","공격 속도":"Attack speed","이동 속도":"Move speed","기술 대기 감소":"Skill cooldown","시설 피해":"Tower damage","영웅 피해":"Hero damage","엽전 획득":"Coin gain","피흡":"Lifesteal","정예·우두머리 피해":"Elite/Boss damage","받는 피해 감소":"Damage taken"})[a] + ' +' + b + '%'],
  [/친구 초대 (\d+)명/g, (m, a) => 'Invited ' + a],
  [/초대한 친구가 들어오면 나는 횃불 5·옥 50, 친구는 횃불 10·옥 100!/g, () => 'When a friend joins: you get 5 torches + 50 Jade, they get 10 torches + 100 Jade!'],
  [/(\d+)명 달성 시 옥 ([\d,]+)/g, (m, a, b) => a + ' invites: ' + b + ' Jade'],
  [/친구 초대로 들어왔어요! (.+)님과 친구가 되었어요\./g, (m, a) => 'Welcome! You are now friends with ' + a + '.'],
  [/(.+)님 외 (\d+)명이 초대로 들어왔어요! 횃불 \+(\d+), 옥 \+([\d,]+)/g, (m, a, n, t, j) => a + ' and ' + n + ' more joined by invite! Torches +' + t + ', Jade +' + j],
  [/(.+)님이 초대로 들어왔어요! 횃불 \+(\d+), 옥 \+([\d,]+)/g, (m, a, t, j) => a + ' joined by your invite! Torches +' + t + ', Jade +' + j],
  [/구글 로그인하면 환영 선물 횃불 10개 · 옥 100개를 받고, 초대한 친구와 자동으로 친구가 돼요\./g, () => 'Log in with Google to get a welcome gift of 10 torches and 100 Jade, and become friends with whoever invited you.'],
  [/처용과 함께 조선 좀비를 막아 줘! 이 링크로 들어오면 횃불 10개와 옥 100개를 선물로 받아요\. 친구 코드: (\w+)/g, (m, a) => 'Help Cheoyong hold off the Joseon zombies! Join with this link for 10 torches and 100 Jade. Friend code: ' + a],
  [/친구 (\d+)\/30 · 오늘 받은 횃불 (\d+)\/10/g, (m, a, b) => 'Friends ' + a + '/30 · Torches today ' + b + '/10'],
  [/레벨 (\d+) · 전투력 ([\d,.KM]+)/g, (m, a, b) => 'Lv.' + a + ' · Power ' + b],
  [/(\d+)분 전/g, (m, a) => a + 'm ago'], [/(\d+)시간 전/g, (m, a) => a + 'h ago'], [/(\d+)일 전/g, (m, a) => a + 'd ago'],
  [/문파원 (\d+)\/20/g, (m, a) => 'Members ' + a + '/20'], [/이번 주 공헌 ([\d,.KM]+)마리/g, (m, a) => 'This week ' + a + ' kills'], [/이번 주 ([\d,.KM]+)마리/g, (m, a) => 'week ' + a + ' kills'],
  [/문파 출석 (\d+)\/(\d+)/g, (m, a, b) => 'Clan check-in ' + a + '/' + b], [/문파 세우기 \(엽전 ([\d,]+)\)/g, (m, a) => 'Found a clan (' + a + ' coins)'],
  [/받은 신청 (\d+)/g, (m, a) => 'Requests ' + a], [/문파 출석 보상: 엽전 ([\d,]+)(, 옥 20)?/g, (m, a, b) => 'Clan reward: ' + a + ' coins' + (b ? ', 20 Jade' : '')],
  [/문파 「(.+)」를 세웠어요!/g, (m, a) => 'Founded clan "' + a + '"!'], [/「(.+)」에 들어왔어요!/g, (m, a) => 'Joined "' + a + '"!'],
  [/이번 주\((.+)\) 문파원이 물리친 좀비 수 합계/g, (m, a) => 'Zombies slain by members this week (' + a + ')'], [/실패했어요: (.+)/g, (m, a) => 'Failed: ' + a],
  [/구글 로그인하면 친구 코드로 친구를 맺고 날마다 횃불을 주고받을 수 있어요\./g, () => 'Log in with Google to add friends by code and trade torches daily.'],
  [/구글 로그인하면 문파를 세우거나 들어가 문파원과 함께 출석 보상과 주간 순위를 겨룰 수 있어요\./g, () => 'Log in with Google to found or join a clan, share check-in rewards and compete weekly.'],
  [/잠시 뒤 다시 열어 주세요\. \((.*)\)/g, (m, a) => 'Please try again later. (' + a + ')'],
  [/영웅까지 같은 장비 3개 · 전설·신화는 같은 칸 2개를 먹여 \+1~\+3 · 도면/g, () => 'Up to Hero: merge 3 identical · Legendary/Mythic: feed 2 of the same slot for +1~+3 · Blueprints'],
  [/(\d+)개 · 별을 올리면 전투 속 기술이 세져요/g, (m, n) => n + ' · Raise stars to power up skills in battle'],
  [/(\d+)년 (\d+)월 시즌 · 전투를 하면 패스 점수가 쌓여요/g, (m, y, mo) => y + '-' + mo + ' season · Battles earn pass points'],
  [/(\d+)년 (\d+)월 시즌/g, (m, y, mo) => y + '-' + mo + ' season'],
  [/새로고침 · 남은 (\d+)$/, (m, n) => 'Reroll · ' + n + ' left'],
  [/새로고침 · 오늘 무료 (\d+)\/3$/, (m, n) => 'Reroll · free today ' + n + '/3'],
  [/새로고침 · 횃불 1 \((\d+)\)$/, (m, n) => 'Reroll · 1 torch (' + n + ')'],
  [/^진화: (.+?)[와과] 함께 키우면 → (.+)$/, (m, a, b) => 'Evolve: raise with ' + (DICT[a] || a) + ' → ' + (DICT[b] || b)],
  [/^진화: (.+) 5단계와 함께 → (.+) \(지금 (\d+)\/5\)$/, (m, a, b, n) => 'Evolve: with ' + (DICT[a] || a) + ' Lv5 → ' + (DICT[b] || b) + ' (now ' + n + '/5)'],
  [/^★ 짝 완성! 다음에 진화 → (.+)$/, (m, a) => '★ Pair ready! Next pick evolves → ' + (DICT[a] || a)],
  [/^★ 짝 완성! 고르면 (.+) 진화 → (.+)$/, (m, a, b) => '★ Pair ready! Pick to evolve ' + (DICT[a] || a) + ' → ' + (DICT[b] || b)],
  [/^(.+)[와과] 함께일 때만 나오는 기술$/, (m, a) => 'Only appears with ' + (DICT[a] || a)],
  [/^◆ (.+)[와과] 함께일 때만 나오는 기술$/, (m, a) => '◆ Only appears with ' + (DICT[a] || a)],
  [/^전용 · (.+)$/, (m, a) => 'Exclusive · ' + (DICT[a] || a)],
  [/^연결 · (.+)$/, (m, a) => 'Link · ' + (DICT[a] || a)],
  [/^◆ 이 기술 위력 \+20%, 동료 피해 \+15%$/, () => '◆ This skill +20% power, ally damage +15%'],
  [/^모든 공격 위력이 (\d+)% 오른다$/, (m, n) => 'All attack power +' + n + '%'],
  [/^빈 자리로 걸어가 시설을 세우세요$/, () => 'Walk to an empty spot to build'],
  [/^즉시$/, () => 'Instant'],
  [/^부채 (\d+)개가 처용 둘레를 돌며 벤다$/, (m, n) => n + ' fans circle Cheoyong and slash'],
  [/^쏘는 간격이 (\d+)% 짧아진다$/, (m, n) => 'Fire interval -' + n + '%'],
  [/^(\d+)번째 밤$/, (m, n) => 'Night ' + n],
[/^약점 (.+) \+(\d+)%$/, (m, a, n) => 'Weak to ' + (DICT[a] || a) + ' +' + n + '%'],
[/^입수: (악몽 )?(\d+)장 우두머리 처치$/, (m, a, n) => 'Source: ' + (a ? 'Nightmare ' : '') + 'Ch.' + n + ' boss'],
[/^(악몽 )?(\d+)장 우두머리 처치$/, (m, a, n) => (a ? 'Nightmare ' : '') + 'Ch.' + n + ' boss'],
[/^입수: (.+)$/, (m, a) => 'Source: ' + (DICT[a] || a)],
[/^강화 \+(\d+) · 레벨 (\d+)$/, (m, a, b) => 'Enhanced +' + a + ' · Lv.' + b],
[/^승급 (\d+)번 성공!$/, (m, a) => 'Upgraded ' + a + ' times!'],
[/^분해 \(\+(\d+) 정련석\)$/, (m, a) => 'Salvage (+' + a + ' stones)'],
[/^(\d+)개 분해 · 엽전 ([\d,.KM]+) · 정련석 ([\d,.KM]+)$/, (m, a, b, c) => 'Salvaged ' + a + ' · ' + b + ' coins · ' + c + ' stones'],
[/^약점 · (.+) \+(\d+)%$/, (m, a, n) => 'Weakness · ' + (DICT[a] || a) + ' +' + n + '%'],
[/^(\d+)장 유리$/, (m, n) => 'Ch.' + n + ' bonus'],
[/^🔒(\d+)장$/, (m, n) => '🔒Ch.' + n],
[/^🔒 (\d+)장에서 열려요$/, (m, n) => '🔒 Unlocks at Ch.' + n],
[/^(.+)은\(는\) (\d+)장에서 열려요$/, (m, a, n) => (DICT[a] || a) + ' unlocks at Ch.' + n],
[/^이 장의 좀비 약점 · (.+) 속성 피해 \+(\d+)%$/, (m, a, n) => 'Zombies here are weak to ' + (DICT[a] || a) + ' (+' + n + '% damage)'],
[/^유리한 내 영웅: (.+)$/, (m, a) => 'Your strong heroes: ' + a.split(', ').map(x => DICT[x] || x).join(', ')],
[/^(.+) 속성 영웅·기술을 데려가면 유리해요$/, (m, a) => 'Bring ' + (DICT[a] || a) + ' heroes and skills for a bonus'],
[/^새 건물 열림: (.+)$/, (m, a) => 'New buildings: ' + a.split(', ').map(x => DICT[x] || x).join(', ')],
[/^이 장 약점 속성 · 피해 \+(\d+)%$/, (m, n) => 'Chapter weakness · +' + n + '% damage'],
[/ · 약점 (.+) \+(\d+)%/g, (m, a, n) => ' · Weak to ' + (DICT[a] || a) + ' +' + n + '%'],
[/^(.+) · 유리$/, (m, a) => (DICT[a] || a) + ' · Bonus'],

[/^모두 받기 \((\d+)\)$/, (m, n) => 'Claim all (' + n + ')'],
[/^악몽 (\d+)번째 밤$/, (m, n) => 'Nightmare Night ' + n],
[/^악몽 (\d+) · (.+)$/, (m, n, a) => 'Nightmare ' + n + ' · ' + (DICT[a] || a)],
[/첫 클리어 옥 \+?(\d+)/g, (m, n) => 'first clear jade +' + n],
[/^(.+) 분노!$/, (m, a) => (DICT[a] || a) + ' is enraged!'],
  [/(\d+)\/(\d+)번째 밤/g, (m, a, b) => 'Night ' + a + '/' + b],
  [/(\d+)번째 밤/g, (m, n) => 'Night ' + n],
  [/본부 (\d+)레벨!?/g, (m, n) => 'HQ Lv.' + n + (m.endsWith('!') ? '!' : '')],
  [/(\d+)레벨 성벽 완성!/g, (m, n) => 'Lv.' + n + ' Wall built!'],
  [/(\d+)레벨 /g, (m, n) => 'Lv.' + n + ' '],
  [/(\d+)레벨/g, (m, n) => 'Lv.' + n],
  [/이미 세운 (.+?)[을를] 강화한다 \(위력 \+40%\)/g, (m, a) => 'Upgrade your ' + a + ' (power +40%)'],
  [/(\S+) (\d+)명이 쏜다/g, (m, a, n) => n + ' ' + a + (n > 1 ? 's' : '') + ' shooting'],
  [/병사 최대 (\d+)명/g, (m, n) => 'Up to ' + n + ' soldiers'],
  [/밤마다 엽전 \+(\d+)/g, (m, n) => '+' + n + ' coins per night'],
  [/주변 회복 (\d+)\/초/g, (m, n) => 'Heals ' + n + '/s nearby'],
  [/적 ([\d,]+)마리 물리치기/g, (m, n) => 'Defeat ' + n + ' enemies'],
  [/좀비 ([\d,]+)마리 물리치기/g, (m, n) => 'Defeat ' + n + ' zombies'],
  [/챕터 (\d+) · 밤 (\d+)번/g, (m, a, b) => 'Chapter ' + a + ' · ' + b + ' Nights'],
  [/밤 (\d+)번을 버티면 이겨요\./g, (m, n) => 'Survive ' + n + ' nights to win.'],
  [/(\d+)시간 (\d+)분/g, (m, h, mm) => h + 'h ' + mm + 'm'],
  [/(\d+)일째 출석 보상을 받았어요/g, (m, n) => 'Day ' + n + ' check-in reward claimed'],
  [/(\d+)일째 받기/g, (m, n) => 'Claim Day ' + n],
  [/(\d+)일째/g, (m, n) => 'Day ' + n],
  [/(\d+)번 성공!/g, (m, n) => n + ' merged!'],
  [/(.+?) 도면 (\d+)개를 얻었어요/g, (m, a, n) => 'Got ' + n + ' ' + a + ' blueprints'],
  [/(\S+)이\(가\) 함께해요!/g, (m, a) => a + ' joined you!'],
  [/(\S+) 합류!/g, (m, a) => a + ' joins!'],
  [/(.+?) 진화!/g, (m, a) => a + ' evolved!'],
  [/(.+?) 수호 성공/g, (m, a) => a + ' defended'],
  [/(.+?)[을를] 넘기지 못했다/g, (m, a) => 'Failed to survive ' + a],
  [/(\d+)단계/g, (m, n) => 'Tier ' + n],
  [/(\d+)초/g, (m, n) => n + 's'],
  [/(\d+)개/g, (m, n) => n]
];

const keys = Object.keys(DICT).filter(k => k).sort((a, b) => b.length - a.length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BIG = new RegExp(keys.map(esc).join('|'), 'g');
const HAN = /[\uac00-\ud7a3]/;
const PARTICLE = /([A-Za-z0-9\)\]%!.])\s?(을|를|이|가|은|는|와|과|의|에게|으로|로|에)(?=[\s.,!?·)]|$)/g;
const cache = new Map();
function tr(s) {
  if (typeof s !== 'string' || !HAN.test(s)) return s;
  const c = cache.get(s); if (c !== undefined) return c;
  let o = s; const t = s.trim();
  if (DICT[t] != null) o = s.replace(t, DICT[t]);
  else {
    for (const [re, fn] of RULES) { re.lastIndex = 0; o = o.replace(re, fn); }
    o = o.replace(BIG, (m, off, str) => { const pv = str[off - 1] || '', nx = str.slice(off + m.length); if (HAN.test(pv) && !/^[을를이가은는와과의에로]/.test(m)) return m; if (HAN.test(nx[0] || '') && !/^(을|를|이|가|은|는|와|과|의|에게|으로|로|에)(?![\uac00-\ud7a3])/.test(nx)) return m; return DICT[m]; });
    o = o.replace(PARTICLE, '$1').replace(/ {2,}/g, ' ');
  }
  if (cache.size > 6000) cache.clear();
  cache.set(s, o); return o;
}
window.JZtr = tr;

/* 캔버스 글자 */
const P = CanvasRenderingContext2D.prototype, fT = P.fillText, sT = P.strokeText, mT = P.measureText;
const fit = (ctx, s, t, mw) => { if (mw != null || s === t) return mw; const a = mT.call(ctx, s).width, b = mT.call(ctx, t).width; const lim = a * 1.3 + 36; return b > lim && a > 0 ? lim : undefined; };
P.fillText = function (s, x, y, mw) { const t = tr(s); const w = fit(this, s, t, mw); return w === undefined ? fT.call(this, t, x, y) : fT.call(this, t, x, y, w); };
P.strokeText = function (s, x, y, mw) { const t = tr(s); const w = fit(this, s, t, mw); return w === undefined ? sT.call(this, t, x, y) : sT.call(this, t, x, y, w); };
P.measureText = function (s) { return mT.call(this, tr(s)); };

/* 화면 글자(DOM) */
const ATTR = ['title', 'placeholder', 'aria-label', 'data-t'];
function walk(n) {
  if (n.nodeType === 3) { const v = n.data; if (HAN.test(v)) { const t = tr(v); if (t !== v) n.data = t; } return; }
  if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
  for (const a of ATTR) { const v = n.getAttribute && n.getAttribute(a); if (v && HAN.test(v)) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
  for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
}
const mo = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') walk(m.target); else if (m.type === 'attributes') walk(m.target); else for (const n of m.addedNodes) walk(n); } });
function boot() { walk(document.documentElement); mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); }
document.title = 'K Zombi';
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
/* alert/confirm 문구 */
const al = window.alert, cf = window.confirm; window.alert = m => al(tr(String(m))); window.confirm = m => cf(tr(String(m)));
})();
