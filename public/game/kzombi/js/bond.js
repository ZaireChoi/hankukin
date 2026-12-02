/* BD1 영웅 인연 이야기 (처용, 조선좀비) — meta.js 가 처음에 한 번 불러옴(js/bond.js?v=같은 v).
   글: 한국어 원문은 이 파일, 외국어 이야기는 js/bond_<언어>.js (en·ja 먼저, 나머지 언어는 영어 이야기로 보이고 화면 낱말은 이 파일 UI 사전).
   단계: 1단계 레벨 10 · 2단계 레벨 20 · 3단계 별 3·레벨 30. 단계를 처음 보면 작은 영구 능력(처용 공격/체력 %)을 받음. 합계 최대 25%.
   두 영웅 인연: 함께 출전하면 짧은 대사 + 작은 능력(시설×영웅 '짝'과 겹치지 않음: 영웅×영웅만).
   저장: S.bond[id] = 본 단계 수(0~3), S.bondT = 쓰는 칭호 표시용 아님(칭호는 S.title 로 씀). */
(function () {
'use strict';
if (window.KZBOND) return;
const L = window.JZL || 'ko';
const NEED = [[10, 1], [20, 2], [30, 3]];   /* [레벨, 별] */
const REW = [1, 1, 2], CAP = 25, DUO_CAP = 3;

/* 영웅 인연 이야기 (한국어 원문). s: 단계별 대사 [말하는 이('cy' 처용 / 'h' 영웅), 글] */
const H = {
  yisunsin: { b: 'atk', t: ['난중일기의 벗', '학익진의 날개'], n: ['붓과 활', '열두 척', '학의 날개'], s: [
    [['h', '처용, 밤이 깊었는데 잠이 오지 않소. 오늘 일을 적어 두려 하오.'], ['cy', '장군은 전쟁 중에도 일기를 꼬박꼬박 쓰셨다지요.'], ['h', '적고 나면 내일 할 일이 보이오. 역병이 어디로 번지는지도 적어 두면 길이 보일 것이오.'], ['cy', '그럼 오늘 밤은 제가 등불을 들겠소.']],
    [['cy', '검은 배가 수십 척이오. 우리 배는 몇 척 남지 않았소.'], ['h', '예전에도 그랬소. 남은 배는 열두 척뿐이었지만, 물길을 알면 싸울 수 있소.'], ['cy', '명량의 거센 물살 말이오?'], ['h', '그렇소. 물살은 누구 편도 아니오. 먼저 읽는 쪽의 편이오.'], ['h', '처용, 바닷가 사당의 탈을 밝혀 주시오. 그 빛으로 길을 잡겠소.']],
    [['h', '한산 앞바다에서 학이 날개를 펴듯 배를 벌려 적을 감쌌소.'], ['cy', '학익진. 오늘은 화살과 부채로 그 날개를 펼쳐 봅시다.'], ['h', '처용의 춤이 가운데를 열면, 내 화살이 양 날개가 되겠소.'], ['cy', '역병에 물든 이들도 되돌려야 할 사람들이오.'], ['h', '알고 있소. 우리가 지키는 것은 미움이 아니라 사람이오. 가시오, 처용!']]] },
  eulji: { b: 'hp', t: ['기다림의 벗', '살수의 물결'], n: ['물러서는 용기', '시 한 수', '살수의 물결'], s: [
    [['cy', '장군, 왜 적을 앞에 두고 자꾸 물러서시오?'], ['h', '수나라 대군이 왔을 때도 나는 일부러 물러났소. 적은 지치고, 우리는 기다렸소.'], ['cy', '그리고 살수에서….'], ['h', '그렇소. 서두르는 쪽이 지는 법이오. 좀비도 쫓아오다 보면 줄이 길어지오.']],
    [['h', '적장 우중문에게 시 한 수를 보낸 적이 있소.'], ['cy', '"싸워 이긴 공이 이미 높으니, 만족함을 알고 그치기를 바라오." 그 시 말이오?'], ['h', '맞소. 칼보다 말이 먼저 닿을 때도 있소.'], ['cy', '역신에게도 한 수 보내 볼까요?'], ['h', '하하, 역신은 시를 읽지 않을 것이오. 그래도 백성들은 그 시를 읽고 힘을 얻을 것이오.']],
    [['cy', '강 건너에서 좀비 떼가 몰려오오. 다리도 없는데.'], ['h', '강을 건너는 그 순간이 가장 약할 때요. 살수에서도 그랬소.'], ['cy', '그럼 우리는 물가에서 기다리면 되겠군요.'], ['h', '기다리되 방심하지 마시오. 물결이 일 때, 그대의 부채가 바람이 되어 주시오.'], ['cy', '물과 바람이라. 좋소, 함께 갑시다!']]] },
  gangamchan: { b: 'atk', t: ['낙성대의 별', '귀주의 번개'], n: ['별이 떨어진 곳', '흥화진의 강물', '귀주의 바람'], s: [
    [['cy', '장군이 태어나던 밤, 큰 별이 떨어졌다는 이야기가 있지요.'], ['h', '사람들이 그렇게 전하오. 그 자리를 지금도 낙성대라 부르지.'], ['cy', '그 별빛이 장군의 번개가 된 것 아니오?'], ['h', '하하, 나는 붓을 들던 문관이었소. 번개는 백성을 지키려는 마음에서 나오는 것이오.']],
    [['h', '거란 대군이 왔을 때, 쇠가죽을 꿰어 강물을 막았다가 한꺼번에 터뜨렸다는 이야기가 전하오.'], ['cy', '물을 무기로 쓰셨군요.'], ['h', '좀비가 강을 건너는 길목에서 같은 꾀를 써 봅시다. 처용, 둑을 지켜 주시오.'], ['cy', '물이 터지는 소리가 신호요. 알겠소!']],
    [['cy', '귀주에서는 바람마저 장군 편이었다지요.'], ['h', '싸움이 한창일 때 바람이 바뀌어 우리 화살이 적에게 쏟아졌다고 전하오. 그때 내 나이 일흔이 넘었소.'], ['cy', '그 나이에 상원수로 나서셨다니.'], ['h', '나이는 핑계가 되지 못하오. 처용, 오늘은 그대가 바람이 되고 내가 번개가 되겠소.'], ['cy', '귀주의 바람이 다시 분다!']]] },
  heojun: { b: 'hp', t: ['백성의 의원', '동의보감의 손'], n: ['쉬운 처방', '피란길의 의원', '동의보감'], s: [
    [['cy', '선생, 그 많은 책을 다 읽으셨소?'], ['h', '읽기만 해서는 소용없소. 백성이 쉽게 구하는 약초로 고칠 수 있어야 하오.'], ['cy', '그래서 우리 땅 약재 이름을 한글로도 적어 두셨군요.'], ['h', '좀비 역병도 병이오. 병이라면 고칠 길이 있을 것이오.']],
    [['h', '전쟁 때 임금의 피란길을 따라 걸었소. 약상자 하나만 메고.'], ['cy', '무섭지 않으셨소?'], ['h', '무서웠소. 그래도 아픈 이가 있으면 걸음을 멈출 수 없었소.'], ['cy', '지금도 그렇군요. 다친 백성부터 사당으로 모십시다.']],
    [['cy', '오랜 세월을 들여 동의보감을 다 엮으셨지요.'], ['h', '여러 해가 걸렸소. 그 뒤로도 돌림병을 막는 책을 따로 지어 백성에게 나눴소.'], ['cy', '돌림병을 막는 책이라니, 지금 꼭 필요한 것이오.'], ['h', '처용, 그대의 춤이 역신을 쫓는다면 나의 침은 사람을 되살리겠소.'], ['cy', '함께라면 이 역병도 고칠 수 있겠소.']]] },
  kimchungseon: { b: 'atk', t: ['귀순한 무사', '충선의 칼'], n: ['바다를 건너온 무사', '조총의 비밀', '받은 이름'], s: [
    [['cy', '그대는 바다 건너에서 왔다고 들었소.'], ['h', '그렇소. 이름은 사야가였소. 예의를 아는 이 나라 사람들을 보고 칼끝을 돌렸소.'], ['cy', '큰 결심이었겠소.'], ['h', '옳다고 믿는 쪽에 서는 것, 그것이 무사의 길이라 생각했소.']],
    [['h', '나는 조선 군사에게 조총과 화약 만드는 법을 가르쳤소.'], ['cy', '그래서 조선군도 조총을 다루게 되었군요.'], ['h', '기술은 누구의 것도 아니오. 지키는 데 쓰면 방패가 되고, 해치는 데 쓰면 칼이 되오.'], ['cy', '오늘은 방패로 씁시다. 역병 군대의 뒷줄 술사부터 노려 주시오.']],
    [['cy', '임금께서 그대에게 새 성과 이름을 주셨다지요.'], ['h', '김해 김씨, 충선. 충성스럽고 착하다는 뜻을 담았소.'], ['cy', '그 이름처럼 그대는 이 땅을 끝까지 지켰소.'], ['h', '역병에 물든 무리 중에도 고향 사람이 있소. 미워서 싸우는 것이 아니오. 되돌리려 싸우는 것이오.'], ['cy', '그 마음, 이 처용이 함께 지키겠소.']]] },
  jangyeongsil: { b: 'atk', t: ['동래의 장인', '하늘을 재는 이'], n: ['동래의 손재주', '스스로 우는 물시계', '하늘을 재는 사람'], s: [
    [['cy', '그대 손에서 나온 물건은 하나같이 신기하오.'], ['h', '동래 고을에서 일하던 때부터 고치고 만드는 게 좋았소. 세종 임금께서 그 손재주를 알아봐 주셨지.'], ['cy', '신분을 넘어 재주를 쓰게 하셨군요.'], ['h', '그 은혜를 갚는 길은 백성에게 쓸모 있는 것을 만드는 것이오.']],
    [['h', '물이 차오르면 구슬이 굴러 종과 북을 스스로 울리는 시계, 자격루요.'], ['cy', '사람이 지키지 않아도 때를 알린다니!'], ['h', '좀비가 몰려오는 때도 이렇게 알릴 수 있소. 물시계에 종을 하나 더 달아 둡시다.'], ['cy', '종이 울리면 모두 한꺼번에 쏘는 거요!']],
    [['cy', '해시계, 물시계, 하늘을 재는 기구까지… 그대는 하늘을 재는 사람이오.'], ['h', '하늘을 알면 농사 때를 알고, 때를 알면 백성이 굶지 않소.'], ['cy', '이번엔 역병이 번지는 때를 재어 봅시다.'], ['h', '좋소. 별을 재던 이 손으로 역신의 길목을 재겠소. 처용, 시간은 우리 편이오!']]] },
  daejanggeum: { b: 'hp', t: ['곁을 지키는 의녀', '어의녀의 손길'], n: ['기록에 남은 이름', '임금의 증세', '어의녀의 탕약'], s: [
    [['cy', '의녀의 이름이 나라의 기록에 여러 번 남는 일은 드물다지요.'], ['h', '저는 맡은 일을 했을 뿐이에요. 아픈 분 곁을 지키는 일이요.'], ['cy', '그 꾸준함이 이름을 남겼군요.'], ['h', '오늘은 처용님 곁을 지킬게요. 다치면 바로 말씀하세요.']],
    [['h', '임금께서 "내 증세는 의녀가 안다"고 하신 적이 있대요.'], ['cy', '그만큼 믿으셨다는 뜻이군요.'], ['h', '믿음은 하루아침에 생기지 않아요. 날마다 살피고 적어 두었어요.'], ['cy', '역병 든 백성들도 그렇게 살펴 주시오.'], ['h', '네, 한 사람씩. 한 사람도 놓치지 않을게요.']],
    [['cy', '사당이 많이 상했소. 백성들도 지쳤고.'], ['h', '약은 몸을 고치고, 따뜻한 말은 마음을 고쳐요. 둘 다 준비했어요.'], ['cy', '그대가 있으면 이 싸움, 끝까지 버틸 수 있겠소.'], ['h', '처용님이 춤추는 동안 제가 뒤를 지킬게요. 모두 함께 돌아가요.']]] },
  honggildong: { b: 'atk', t: ['활빈당의 벗', '율도국의 꿈'], n: ['부르지 못한 이름', '활빈당', '율도국'], s: [
    [['h', '아버지를 아버지라 부르지 못하던 때가 있었지.'], ['cy', '그 설움을 딛고 길을 나섰다고 들었소.'], ['h', '설움은 힘이 되더군. 나 같은 사람이 없는 세상을 만들고 싶었어.'], ['cy', '오늘은 그 힘을 백성을 지키는 데 씁시다.']],
    [['cy', '그대 무리는 가난한 이를 살리는 무리라 불렸다지요.'], ['h', '활빈당! 욕심 많은 벼슬아치 곳간을 열어 굶는 이들에게 나눴지.'], ['cy', '역병 군영 곳간에도 백성의 곡식이 쌓여 있소.'], ['h', '그럼 오늘 밤 되찾아 오지. 동에 번쩍, 서에 번쩍!']],
    [['h', '이야기 끝에서 나는 바다 건너 율도국을 세웠다지.'], ['cy', '모두가 차별 없이 사는 나라였다지요.'], ['h', '꿈같은 나라지. 그래도 꿈을 꾸는 사람이 있어야 길이 생겨.'], ['cy', '역병이 걷힌 조선이 그 꿈의 첫걸음이 되도록 합시다.'], ['h', '좋아, 처용! 분신 여덟이 모두 같은 마음이야!']]] },
  jeonwoochi: { b: 'atk', t: ['그림 속 도사', '바른 도술'], n: ['하늘 선관 흉내', '그림 속으로', '도술의 무게'], s: [
    [['h', '한번은 하늘의 선관인 척하고 임금께 황금 들보를 바치라 했지.'], ['cy', '그 황금은 어디에 썼소?'], ['h', '굶주린 백성 쌀값으로 다 나눴지. 도술은 재미로 부려도 쓰임은 바르게!'], ['cy', '장난꾸러기 도사로군요.']],
    [['cy', '그림 속으로 들어가 사라졌다는 이야기가 있지요.'], ['h', '족자에 그린 나귀를 타고 그림 속으로 쏙! 잡으러 온 이들이 어리둥절했지.'], ['cy', '그래서 그대의 큰 기술이 그림 속 병사를 불러내는 것이군요.'], ['h', '먹물 병사들도 처용을 좋아해. 오늘은 넉넉히 그려 두지.']],
    [['h', '화담 서경덕 선생께 혼쭐이 난 뒤로, 도술을 함부로 쓰지 않기로 했어.'], ['cy', '그대보다 더 높은 도사가 있었군요.'], ['h', '높은 재주일수록 바르게 써야 한다는 걸 배웠지.'], ['cy', '오늘의 도술은 바른 곳에 쓰입니다. 역병을 걷는 데.'], ['h', '그럼 마음껏 부려 볼까! 번개야, 검기를 실어라!']]] },
  samyeong: { b: 'hp', t: ['산문을 나선 스님', '돌아오게 한 이'], n: ['산문을 나서다', '평양성', '바다 건너 데려온 사람들'], s: [
    [['cy', '스님께서 어찌 싸움에 나서셨소?'], ['h', '나라가 무너지는데 산속에서 염불만 할 수 없었소. 스승 서산대사의 뜻을 따라 승병을 모았소.'], ['cy', '살리기 위해 나선 걸음이군요.'], ['h', '그렇소. 오늘도 같은 걸음이오.']],
    [['h', '승병들과 함께 평양성을 되찾는 싸움에 나섰소.'], ['cy', '스님들이 성벽을 올랐다니.'], ['h', '목탁 대신 함성을 울렸소. 하지만 마음속 염불은 멈추지 않았지.'], ['cy', '좀비들에게도 그 염불이 닿기를.']],
    [['cy', '전쟁이 끝난 뒤, 바다를 건너가 담판을 지으셨다지요.'], ['h', '끌려간 백성들을 데려오는 것이 가장 큰 일이었소. 그때 많은 동포가 돌아왔소.'], ['cy', '칼보다 말로 사람을 살리셨군요.'], ['h', '처용, 역병에 물든 이들도 우리가 데려와야 할 사람들이오. 한 사람이라도 더.'], ['cy', '한 사람이라도 더. 그 말 새기겠소.']]] },
  wonhyo: { b: 'hp', t: ['한마음의 벗', '화쟁의 빛'], n: ['한밤의 물', '무애의 춤', '다툼을 아우르다'], s: [
    [['h', '당나라로 공부하러 가던 길, 어둠 속에서 달게 마신 물이 있었소.'], ['cy', '날이 밝고 보니 해골에 고인 물이었다지요.'], ['h', '물은 그대로인데 내 마음만 바뀌었소. 그때 알았소. 모든 것은 마음이 짓는다는 것을.'], ['cy', '역병의 두려움도 마음에서 커지는군요.']],
    [['cy', '스님은 저잣거리에서 노래하고 춤추며 가르치셨다고 들었소.'], ['h', '어려운 글을 모르는 이도 노래는 따라 부르지 않소.'], ['cy', '춤으로 백성을 깨우다니, 나와 닮았구려.'], ['h', '그래서 그대 춤이 반가웠소. 오늘은 둘이 함께 춥시다.']],
    [['h', '서로 다른 생각도 큰 바다에서는 한 물이 되오. 나는 그것을 화쟁이라 했소.'], ['cy', '역병에 물든 이들과 우리도 언젠가 한 물이 될 수 있겠소?'], ['h', '그렇게 되도록 결계를 치는 것이오. 미워하지 말고, 씻어 내시오.'], ['cy', '씻어 내는 춤. 처용의 춤도 그런 것이었지요.']]] },
  uibyeong: { b: 'hp', t: ['첫 의병', '홍의장군'], n: ['첫 의병', '붉은 옷', '정암진'], s: [
    [['cy', '그대가 왜란 때 가장 먼저 의병을 일으킨 이라 들었소.'], ['h', '전쟁이 나고 열흘쯤 만이었소. 집안 재산을 털어 고을 사람들과 일어섰지.'], ['cy', '관군도 아닌데 어찌 그리 빨리?'], ['h', '내 고향이니까. 지킬 이가 없으면 내가 지키면 되오.']],
    [['cy', '붉은 옷을 입고 싸워서 홍의장군이라 불렸지요.'], ['h', '멀리서도 눈에 띄게 입었소. 적은 겁을 먹고, 우리 편은 힘을 얻었지.'], ['cy', '좀비들도 붉은 옷을 보면 뒷걸음질 칠까요?'], ['h', '하하, 해 봅시다. 처용의 붉은 탈과 내 붉은 옷이면 충분하오!']],
    [['h', '정암진 나루에서 강을 건너려던 적을 막았소. 늪과 물길을 아는 쪽이 이겼지.'], ['cy', '고향 땅을 아는 이가 가장 강하군요.'], ['h', '이 땅 구석구석을 의병들이 다 알고 있소. 역병의 길도 우리가 막겠소.'], ['cy', '의병들과 함께라면 든든하오!']]] }
};
/* BD1-2 2차 영웅 15명 (한국어 원문) */
Object.assign(H, {
  sumunjang: { b: 'hp', t: ['성문의 파수꾼', '철벽 수문장'], n: ['인정의 종소리', '파루의 새벽', '닫히지 않는 문'], s: [
    [['cy', '밤마다 종이 스물여덟 번 울리면 도성 문이 닫힌다지요.'], ['h', '인정이라 하오. 그 종이 울리면 나는 문을 걸고 밤새 지키오.'], ['cy', '좀비들은 종소리를 모를 텐데.'], ['h', '그러니 더 단단히 지켜야지요. 이 문은 한 놈도 못 지나가오!']],
    [['h', '새벽에 종이 서른세 번 울리면 문을 다시 여오. 파루라 하오.'], ['cy', '밤을 지킨 사람만 아는 새벽이군요.'], ['h', '문이 열리면 장꾼과 아이들이 들어오오. 그 얼굴들을 보려고 밤을 버티는 거요.'], ['cy', '오늘 새벽도 꼭 그 얼굴들을 봅시다.']],
    [['cy', '역병 군대가 성문을 부수려 하오.'], ['h', '문은 나무와 쇠지만, 지키는 것은 사람의 마음이오.'], ['h', '처용, 그대가 춤추는 동안 나는 이 극으로 벽이 되겠소.'], ['cy', '철벽 수문장이 있으니 든든하오!']]] },
  hwawon: { b: 'atk', t: ['풍속화의 벗', '단원의 붓'], n: ['씨름판의 그림', '금강산을 그리다', '살아 움직이는 그림'], s: [
    [['cy', '선생 그림 속 씨름판은 구경꾼 숨소리까지 들리는 것 같소.'], ['h', '나는 장터와 서당, 일하는 백성을 그렸소. 그게 제일 살아 있는 모습이니까.'], ['cy', '그 백성들이 지금 역병에 떨고 있소.'], ['h', '그럼 다시 웃는 얼굴을 그릴 수 있게 지켜야겠군요.']],
    [['h', '임금의 명을 받아 금강산과 관동의 경치를 그리러 다녔소.'], ['cy', '산 하나하나를 다 담으셨다지요.'], ['h', '눈으로 본 것을 붓으로 옮기면 길을 잃지 않소. 이번엔 역병이 번진 길을 그려 두리다.'], ['cy', '그 그림이 우리 길잡이가 되겠군요.']],
    [['cy', '선생 붓에서 그림 병사가 튀어나오다니 놀랍소.'], ['h', '먹물 한 방울에도 마음을 담으면 힘이 생기오.'], ['h', '처용, 오늘 싸움이 끝나면 그대 춤추는 모습을 한 폭 그려 드리리다.'], ['cy', '그럼 멋지게 이겨야겠소!']]] },
  haenyeo: { b: 'hp', t: ['제주의 의인', '나눔의 큰손'], n: ['제주 바닷바람', '흉년의 쌀', '바다 건너 금강산'], s: [
    [['cy', '그대는 제주 바닷가에서 자랐다지요.'], ['h', '바다는 무섭지만 정직해요. 준 만큼 돌려주지요.'], ['cy', '그래서 물살을 그렇게 잘 다루는군요.'], ['h', '좀비들도 젖으면 느려져요. 바다의 힘을 빌려 볼게요.']],
    [['h', '큰 흉년이 들어 제주 사람들이 굶을 때, 장사로 모은 재산을 털어 쌀을 사 왔어요.'], ['cy', '많은 이가 그 쌀로 살았다고 들었소.'], ['h', '혼자 배부르면 무슨 기쁨이 있겠어요.'], ['cy', '오늘은 사당에 모인 백성들을 함께 지킵시다.']],
    [['cy', '임금께서 소원을 물으셨을 때 무엇을 청하셨소?'], ['h', '한양과 금강산을 보고 싶다고 했어요. 그 시절엔 섬 여자가 바다를 건너기 어려웠거든요.'], ['cy', '나눔이 그대를 바다 너머로 데려갔군요.'], ['h', '이번엔 역병 너머로 가 봐요. 다 함께요.']]] },
  daejang: { b: 'atk', t: ['화약의 장인', '진포의 불꽃'], n: ['염초의 비밀', '화통도감', '진포의 불길'], s: [
    [['cy', '이 땅에서 화약을 처음 만든 분이라 들었소.'], ['h', '화약의 재료인 염초 만드는 법을 알아내려고 오랫동안 묻고 다녔소.'], ['cy', '포기하지 않으셨군요.'], ['h', '바다에서 백성을 괴롭히던 왜구를 막으려면 꼭 필요했소.']],
    [['h', '나라에 청해 화통도감을 세웠소. 화약과 화포를 만드는 곳이지.'], ['cy', '대장간 불빛이 밤새 꺼지지 않았겠군요.'], ['h', '망치 소리가 곧 나라 지키는 소리였소. 오늘은 탑과 병사들을 단련해 주리다.'], ['cy', '든든하오, 장인!']],
    [['cy', '진포에서 화포로 수많은 적선을 불태우셨다지요.'], ['h', '화약이 바다 위에서 처음으로 크게 쓰인 날이었소.'], ['h', '처용, 불은 무섭지만 바르게 쓰면 지키는 힘이 되오.'], ['cy', '그 불로 역병의 배를 막아 봅시다!']]] },
  posu: { b: 'atk', t: ['산포수의 눈', '봉오동의 바람'], n: ['범 잡던 포수', '포수들의 의병', '봉오동 골짜기'], s: [
    [['cy', '그대는 산에서 범을 잡던 포수였다지요.'], ['h', '산은 기다릴 줄 아는 사람에게만 길을 내주오.'], ['cy', '그래서 멀리 있는 적도 놓치지 않는군요.'], ['h', '숨을 고르고, 한 발에 끝내는 것. 그게 포수의 법이오.']],
    [['h', '나라가 어려울 때 산의 포수들과 함께 의병이 되었소.'], ['cy', '총을 든 사냥꾼들이 나라를 지켰군요.'], ['h', '산길을 아는 우리가 앞장섰소. 오늘도 산길로 돌아 적의 뒤를 치겠소.'], ['cy', '좋소, 앞은 내가 맡겠소!']],
    [['cy', '봉오동 골짜기에서 큰 승리를 거두셨다고 들었소.'], ['h', '골짜기로 적을 끌어들여 사방에서 쳤소. 땅을 아는 쪽이 이기오.'], ['cy', '을지 장군과 곽 장군도 같은 말을 하셨지요.'], ['h', '지키려는 마음은 시대가 달라도 같소. 처용, 겨누겠소!']]] },
  dosa: { b: 'hp', t: ['토정의 벗', '걸인청의 스승'], n: ['흙집 선생', '한 해의 운수', '걸인청'], s: [
    [['cy', '선생은 강가에 흙집을 짓고 사셨다지요.'], ['h', '그래서 사람들이 나를 토정이라 부르오. 흙집에 살아도 마음은 넓소.'], ['cy', '부적 바람도 그 넓은 마음에서 나오는군요.'], ['h', '하하, 바람은 막힌 데를 뚫고 지나가지요.']],
    [['h', '사람들은 새해마다 내 이름이 붙은 책으로 한 해 운수를 본다지요.'], ['cy', '토정비결 말씀이군요.'], ['h', '운수보다 중요한 건 오늘 무엇을 하느냐요. 오늘은 좀비를 밀어내는 날이오!'], ['cy', '좋은 운수로군요!']],
    [['cy', '고을을 맡았을 때 가난한 이들을 위한 집을 세우셨다고요.'], ['h', '걸인청이라 했소. 밥만 주는 게 아니라 스스로 일해 살 수 있게 도왔소.'], ['cy', '사람을 일으켜 세우는 일이군요.'], ['h', '역병에 쓰러진 이들도 다시 일어나게 합시다, 처용.']]] },
  gwangdae: { b: 'atk', t: ['남사당의 꽃', '줄 위의 명인'], n: ['어린 꼭두쇠', '경복궁의 줄타기', '옥관자'], s: [
    [['cy', '그대는 아주 어린 나이에 남사당패를 이끌었다지요.'], ['h', '네, 다들 놀랐지요. 하지만 줄 위에서는 나이가 상관없어요.'], ['cy', '겁나지 않소?'], ['h', '떨리면 부채를 펴요. 그럼 바람이 잡아 줘요!']],
    [['h', '경복궁을 다시 지을 때, 일하는 사람들 앞에서 놀이판을 벌였어요.'], ['cy', '지친 사람들에게 큰 힘이 되었겠소.'], ['h', '웃음은 돌을 나르는 팔에도 힘을 줘요. 오늘은 처용님께 힘을 드릴게요.'], ['cy', '그대 부채 비를 기다리겠소!']],
    [['cy', '그 재주로 귀한 옥관자까지 받았다지요.'], ['h', '광대가 받기 어려운 상이었어요. 그래도 제일 귀한 건 구경꾼 웃음이에요.'], ['h', '처용님, 역병이 걷히면 장터에서 한판 크게 놀아요!'], ['cy', '약속하오. 내 춤도 함께 하리다!']]] },
  bobusang: { b: 'atk', t: ['장돌뱅이 벗', '보부상의 어른'], n: ['봇짐과 등짐', '전해 오는 이야기', '장날'], s: [
    [['cy', '그대는 장에서 장으로 걸어 다니는 보부상이지요.'], ['h', '봇짐장수와 등짐장수를 함께 보부상이라 하오. 발이 곧 길이오.'], ['cy', '조선 구석구석을 다 아시겠군요.'], ['h', '어느 고을에 역병이 도는지도 소문보다 먼저 알지요.']],
    [['h', '보부상의 시조로 전해지는 이야기가 있소. 나라를 세울 때 짐을 날라 도왔다는.'], ['cy', '그래서 보부상들이 서로 돕는 모임을 이어 왔군요.'], ['h', '혼자 걷는 길은 멀어도 함께 걸으면 가깝소.'], ['cy', '오늘 길도 함께 걸읍시다.']],
    [['cy', '장날이 서면 고을이 살아나는 것 같소.'], ['h', '물건만 오가는 게 아니라 소식과 웃음이 오가니까요.'], ['h', '역병이 걷히면 가장 먼저 장을 열겠소. 엽전은 내가 넉넉히 뿌리리다!'], ['cy', '그날이 기다려지오!']]] },
  dongja: { b: 'hp', t: ['꼬마 스님', '용감한 목탁'], n: ['작은 목탁', '무서운 밤', '백팔 염주'], s: [
    [['h', '처용님, 제 목탁 소리 들으셨어요? 똑, 똑!'], ['cy', '맑은 소리로군. 좀비들이 놀라 물러나더구나.'], ['h', '스님께서 마음이 맑으면 소리도 맑다고 하셨어요.'], ['cy', '그럼 너는 마음이 아주 맑은 거로구나.']],
    [['h', '사실… 밤에 좀비가 우는 소리가 무서워요.'], ['cy', '무서운 건 부끄러운 게 아니란다. 나도 처음엔 떨렸지.'], ['h', '처용님도요? 그럼 무서울 땐 목탁을 더 크게 칠래요!'], ['cy', '그래, 그 소리를 따라 내가 달려가마.']],
    [['h', '염주알 백여덟 개에 하나씩 소원을 빌었어요.'], ['cy', '무슨 소원을 빌었니?'], ['h', '마을 사람들이 다 돌아오게, 그리고 처용님이 안 다치게요!'], ['cy', '그 소원, 함께 이루자꾸나.']]] },
  podol: { b: 'hp', t: ['한양의 포도대장', '오랏줄의 정의'], n: ['한양의 밤길', '검계를 잡다', '묶어서 지킨다'], s: [
    [['cy', '대장은 한양의 밤길을 지켰다지요.'], ['h', '도적이 들끓던 때였소. 백성이 밤에 마음 놓고 다니게 하는 게 내 일이었지.'], ['cy', '지금은 좀비가 밤길을 다니오.'], ['h', '그럼 그놈들도 붙잡아야지. 육모방망이 준비 됐소!']],
    [['h', '칼을 차고 몰려다니며 백성을 겁주던 무리를 엄하게 다스렸소.'], ['cy', '무섭다는 소문이 자자했겠군요.'], ['h', '나쁜 이에게 무서워야 착한 이가 편하오.'], ['cy', '역병의 무리에게도 그 무서움을 보여 줍시다.']],
    [['cy', '왜 베지 않고 오랏줄로 묶으시오?'], ['h', '묶어 두면 되돌릴 기회가 생기지 않소. 역병에 물든 이들도 백성이오.'], ['cy', '붙잡는 것도 지키는 일이군요.'], ['h', '그렇소. 처용, 내가 묶으면 그대가 춤으로 씻어 주시오.']]] },
  bari: { b: 'hp', t: ['버려진 공주', '저승길 안내자'], n: ['일곱째 공주', '서천의 약수', '저승길 인도'], s: [
    [['h', '저는 일곱째 딸로 태어나 버려졌어요.'], ['cy', '그런데도 부모님을 위해 먼 길을 떠났다지요.'], ['h', '부모님이 병드셨다는 말을 듣고 가만있을 수 없었어요.'], ['cy', '미움보다 큰 마음이었군요.']],
    [['h', '저승 끝 서천에서 생명의 약수를 구해 왔어요. 아주 오래 걸렸지요.'], ['cy', '그 약수로 부모님을 살리셨다지요.'], ['h', '네. 그 길에서 길 잃은 넋들을 많이 만났어요.'], ['cy', '그래서 지금 넋들을 인도하는군요.']],
    [['cy', '쓰러진 좀비들의 혼도 그대가 데려가 주오?'], ['h', '그들도 누군가의 가족이에요. 편히 쉬도록 길을 열어 줘요.'], ['h', '처용님이 역병을 쫓으면, 저는 남은 넋을 달랠게요.'], ['cy', '산 사람도 떠난 이도 함께 지키는군요.']]] },
  imugi: { b: 'atk', t: ['천 년의 기다림', '하늘 오른 용'], n: ['천 년 수행', '여의주', '승천'], s: [
    [['h', '천 년을 물속에서 기다렸다. 용이 되기 위해.'], ['cy', '긴 세월이었겠소.'], ['h', '기다림은 힘이 된다. 불길도 그 세월 속에서 뜨거워졌지.'], ['cy', '그 불을 지금 함께 써 주시오.']],
    [['cy', '여의주를 얻으면 용이 된다지요.'], ['h', '그렇다. 하지만 서두르면 하늘이 길을 열어 주지 않는다.'], ['cy', '그럼 어떻게 해야 하오?'], ['h', '바른 일을 해야지. 오늘 이 땅을 지키는 것도 그 길이다.']],
    [['h', '처용, 하늘이 열리는 소리가 들린다.'], ['cy', '이제 승천하는 것이오?'], ['h', '그 전에 마지막으로 이 땅에 불비를 내려 역병을 태우겠다.'], ['cy', '함께 싸워 주어 고맙소, 하늘의 용이여!']]] },
  sadaham: { b: 'atk', t: ['어린 화랑', '의리의 화랑'], n: ['열다섯의 선봉', '풀어 준 사람들', '벗과의 맹세'], s: [
    [['cy', '그대는 열다섯 남짓에 싸움터 앞장을 섰다지요.'], ['h', '나이는 어려도 화랑의 맹세는 무겁습니다.'], ['cy', '두렵지 않았소?'], ['h', '두려웠지요. 그래도 동무들이 뒤에 있었습니다.']],
    [['h', '공을 세워 상으로 사람들을 받았지만, 모두 풀어 주었습니다.'], ['cy', '받은 땅도 나눠 주었다고 들었소.'], ['h', '사람은 상으로 주고받는 것이 아니니까요.'], ['cy', '역병에 물든 이들도 풀어 줍시다.']],
    [['cy', '그대는 벗과 생사를 함께하자 맹세했다지요.'], ['h', '화랑에게 벗과의 의리는 목숨만큼 소중합니다.'], ['h', '처용님, 오늘은 제가 처용님의 벗입니다. 등을 맡겨 주십시오.'], ['cy', '든든한 벗을 얻었소!']]] },
  gumiho: { b: 'atk', t: ['여우불의 벗', '사람이 되고픈 여우'], n: ['여우구슬', '천 년의 꿈', '홀림의 쓰임'], s: [
    [['h', '후후, 처용. 내 구슬이 궁금하지?'], ['cy', '옛이야기 속 여우구슬 말이오?'], ['h', '그래. 하지만 이번엔 사람을 홀리는 데가 아니라 지키는 데 쓸 거야.'], ['cy', '마음을 바꾼 여우로군.']],
    [['h', '천 년을 살면 사람이 될 수 있다고들 하지.'], ['cy', '사람이 되고 싶은 거요?'], ['h', '사람들 웃는 게 부러웠어. 그 웃음이 사라지는 건 싫어.'], ['cy', '그럼 함께 지킵시다.']],
    [['cy', '좀비들끼리 싸우게 하다니, 무서운 재주요.'], ['h', '홀림도 쓰기 나름이야. 사람을 지키면 좋은 재주지.'], ['h', '처용, 날 믿어 줘서 고마워.'], ['cy', '오늘 그대는 우리 편 여우요.']]] },
  dokkaebi: { b: 'atk', t: ['장난꾸러기 벗', '뚝딱 방망이'], n: ['금 나와라 뚝딱', '씨름 한판', '메밀묵 약속'], s: [
    [['h', '처용! 금 나와라 뚝딱 하면 진짜 금이 나올까?'], ['cy', '옛이야기에선 착한 이에게만 나왔다지.'], ['h', '그럼 오늘은 좀비 물러가라 뚝딱!'], ['cy', '하하, 그건 진짜로 되는군!']],
    [['h', '도깨비는 씨름을 제일 좋아해! 한판 붙을래?'], ['cy', '싸움 끝나고 하자꾸나.'], ['h', '약속이야! 그 전에 좀비들이랑 먼저 씨름해야겠다!'], ['cy', '왼쪽 다리를 조심해라!']],
    [['h', '처용, 나 사실 메밀묵을 엄청 좋아해.'], ['cy', '마을이 살아나면 사람들이 한 상 차려 줄 거다.'], ['h', '그럼 마을부터 꼭 지켜야지! 내가 제일 먼저 깨어났으니까!'], ['cy', '그래, 넌 우리의 첫 동료다.']]] }
});

/* 두 영웅 인연: 함께 출전하면(둘 다 맞이함) 대사 + 작은 능력. 역사로 엮였거나 같은 시대·같은 뜻 */
const DUO = [
  { a: 'eulji', b: 'gangamchan', k: 'atk', v: 3, n: '두 대첩', w: '살수대첩과 귀주대첩, 나라를 지킨 두 큰 승리', l: [['a', '살수의 물결을 기억하오, 강 장군?'], ['b', '귀주의 번개로 답하겠소, 을지 장군!']] },
  { a: 'yisunsin', b: 'uibyeong', k: 'hp', v: 3, n: '바다와 뭍', w: '임진왜란 때 바다에서는 수군이, 뭍에서는 의병이 함께 나라를 지켰다', l: [['a', '바다는 내가 막겠소.'], ['b', '뭍은 의병이 지키겠소!']] },
  { a: 'yisunsin', b: 'kimchungseon', k: 'atk', v: 3, n: '같은 하늘 아래', w: '임진왜란 때 같은 조선 편에서 싸운 두 장수', l: [['a', '바다 건너온 그대의 칼, 믿고 맡기겠소.'], ['b', '장군의 화살 끝을 따라 베겠습니다.']] },
  { a: 'samyeong', b: 'uibyeong', k: 'hp', v: 3, n: '승병과 의병', w: '임진왜란 때 스님과 선비가 저마다 군사를 일으켰다', l: [['a', '산에서는 승병이,'], ['b', '마을에서는 의병이! 함께 갑시다, 스님.']] },
  { a: 'heojun', b: 'daejanggeum', k: 'hp', v: 3, n: '어의의 길', w: '임금의 병을 돌본 의원과 의녀. 시대는 달라도 같은 길', l: [['a', '의녀께서 곁을 살피면, 나는 맥을 짚겠소.'], ['b', '네, 선생님. 한 사람도 놓치지 않아요.']] },
  { a: 'jangyeongsil', b: 'daejang', k: 'atk', v: 3, n: '불과 톱니', w: '화약을 만든 최무선과 기계를 만든 장영실, 우리 과학의 두 손', l: [['a', '최 장인의 화약에 내 톱니를 더하면…'], ['b', '저절로 쏘는 화포가 되겠군!']] },
  { a: 'honggildong', b: 'jeonwoochi', k: 'atk', v: 3, n: '두 도술 이야기', w: '홍길동전과 전우치전, 백성 편에 선 두 도술 주인공', l: [['a', '도술이라면 나도 지지 않지!'], ['b', '그럼 누가 더 많이 구하나 내기할까?']] },
  { a: 'wonhyo', b: 'sadaham', k: 'hp', v: 3, n: '신라의 빛', w: '같은 신라 사람인 스님과 화랑', l: [['a', '젊은 화랑의 칼에 맑은 마음을 얹으시오.'], ['b', '스님의 결계 안에서는 두렵지 않습니다!']] },
  { a: 'hwawon', b: 'gwangdae', k: 'atk', v: 3, n: '장터의 신명', w: '백성의 놀이를 그린 화원과 남사당 줄타기 명인, 같은 신명', l: [['a', '줄 위의 그 모습, 한 폭에 담고 싶소!'], ['b', '그럼 오늘 제일 멋지게 건너 볼게요!']] },
  { a: 'haenyeo', b: 'bobusang', k: 'hp', v: 3, n: '나눔의 장', w: '재산을 풀어 굶주린 이웃을 살린 김만덕과 전국을 누빈 보부상', l: [['a', '장사로 번 것은 이웃과 나눠야지요.'], ['b', '그 쌀, 보부상 길로 어디든 날라 드리리다!']] }
];

/* 화면 낱말 12개 언어 */
const UI = {
  ko: { bond: '인연', ttl: '인연 이야기', stage: '{0}단계', lock: '잠김', open: '열림', nw: '새 이야기', read: '보기', again: '다시 보기', needLv: '레벨 {0}', needSt: '별 {0} · 레벨 {1}', rew: '보상', atk: '처용 공격 +{0}%', hp: '처용 체력 +{0}%', title: '칭호 「{0}」', fS: '은빛 초상 테두리', fG: '금빛 초상 테두리 · 인연 표시', got: '받음', useT: '칭호로 쓰기', inUse: '쓰는 중', sum: '인연 능력 합계', duo: '두 영웅 인연', duoOn: '함께 출전 중!', duoOff: '함께 출전하면', soon: '이 영웅의 인연 이야기는 곧 열려요', skip: '건너뛰기 ▶▶', done: '인연 완성!', cy: '처용', prev: '앞 단계를 먼저 보세요', max: '최대 {0}%', gotR: '인연 보상을 받았어요' },
  en: { bond: 'Bond', ttl: 'Bond Stories', stage: 'Part {0}', lock: 'Locked', open: 'Open', nw: 'New story', read: 'Read', again: 'Read again', needLv: 'Level {0}', needSt: '{0} stars · Level {1}', rew: 'Reward', atk: 'Cheoyong ATK +{0}%', hp: 'Cheoyong HP +{0}%', title: 'Title "{0}"', fS: 'Silver portrait frame', fG: 'Gold portrait frame · Bond mark', got: 'Claimed', useT: 'Use title', inUse: 'In use', sum: 'Total bond bonus', duo: 'Hero pair bonds', duoOn: 'Deployed together!', duoOff: 'Deploy together for', soon: 'This hero\'s bond story is coming soon', skip: 'Skip ▶▶', done: 'Bond complete!', cy: 'Cheoyong', prev: 'Read the previous part first', max: 'max {0}%', gotR: 'Bond reward received' },
  ja: { bond: '絆', ttl: '絆の物語', stage: '第{0}話', lock: 'ロック', open: '解放', nw: '新しい物語', read: '見る', again: 'もう一度', needLv: 'レベル {0}', needSt: '星{0} · レベル {1}', rew: '報酬', atk: '処容 攻撃 +{0}%', hp: '処容 体力 +{0}%', title: '称号「{0}」', fS: '銀の肖像枠', fG: '金の肖像枠 · 絆の印', got: '受取済', useT: '称号にする', inUse: '使用中', sum: '絆ボーナス合計', duo: '英雄ペアの絆', duoOn: '一緒に出撃中!', duoOff: '一緒に出撃すると', soon: 'この英雄の絆の物語はまもなく公開', skip: 'スキップ ▶▶', done: '絆 完成!', cy: '処容', prev: '前の話を先に見てください', max: '最大 {0}%', gotR: '絆の報酬を受け取りました' },
  zh: { bond: '羁绊', ttl: '羁绊故事', stage: '第{0}话', lock: '未解锁', open: '已解锁', nw: '新故事', read: '查看', again: '再看一次', needLv: '等级 {0}', needSt: '{0}星 · 等级 {1}', rew: '奖励', atk: '处容 攻击 +{0}%', hp: '处容 生命 +{0}%', title: '称号「{0}」', fS: '银色头像框', fG: '金色头像框 · 羁绊标记', got: '已领取', useT: '设为称号', inUse: '使用中', sum: '羁绊加成合计', duo: '英雄组合羁绊', duoOn: '正在一同出战!', duoOff: '一同出战可得', soon: '该英雄的羁绊故事即将开放', skip: '跳过 ▶▶', done: '羁绊完成!', cy: '处容', prev: '请先查看上一话', max: '最多 {0}%', gotR: '获得羁绊奖励' },
  'zh-TW': { bond: '羈絆', ttl: '羈絆故事', stage: '第{0}話', lock: '未解鎖', open: '已解鎖', nw: '新故事', read: '查看', again: '再看一次', needLv: '等級 {0}', needSt: '{0}星 · 等級 {1}', rew: '獎勵', atk: '處容 攻擊 +{0}%', hp: '處容 生命 +{0}%', title: '稱號「{0}」', fS: '銀色頭像框', fG: '金色頭像框 · 羈絆標記', got: '已領取', useT: '設為稱號', inUse: '使用中', sum: '羈絆加成合計', duo: '英雄組合羈絆', duoOn: '正在一同出戰!', duoOff: '一同出戰可得', soon: '該英雄的羈絆故事即將開放', skip: '跳過 ▶▶', done: '羈絆完成!', cy: '處容', prev: '請先查看上一話', max: '最多 {0}%', gotR: '獲得羈絆獎勵' },
  vi: { bond: 'Gắn kết', ttl: 'Chuyện gắn kết', stage: 'Phần {0}', lock: 'Đang khóa', open: 'Đã mở', nw: 'Chuyện mới', read: 'Xem', again: 'Xem lại', needLv: 'Cấp {0}', needSt: '{0} sao · Cấp {1}', rew: 'Thưởng', atk: 'Công Cheoyong +{0}%', hp: 'Máu Cheoyong +{0}%', title: 'Danh hiệu "{0}"', fS: 'Khung chân dung bạc', fG: 'Khung chân dung vàng · Dấu gắn kết', got: 'Đã nhận', useT: 'Dùng danh hiệu', inUse: 'Đang dùng', sum: 'Tổng thưởng gắn kết', duo: 'Gắn kết đôi anh hùng', duoOn: 'Đang xuất trận cùng nhau!', duoOff: 'Xuất trận cùng nhau để có', soon: 'Chuyện gắn kết của anh hùng này sắp ra mắt', skip: 'Bỏ qua ▶▶', done: 'Hoàn thành gắn kết!', cy: 'Cheoyong', prev: 'Hãy xem phần trước', max: 'tối đa {0}%', gotR: 'Đã nhận thưởng gắn kết' },
  fr: { bond: 'Lien', ttl: 'Histoires de lien', stage: 'Partie {0}', lock: 'Verrouillé', open: 'Ouvert', nw: 'Nouvelle histoire', read: 'Lire', again: 'Relire', needLv: 'Niveau {0}', needSt: '{0} étoiles · Niveau {1}', rew: 'Récompense', atk: 'ATQ de Cheoyong +{0}%', hp: 'PV de Cheoyong +{0}%', title: 'Titre « {0} »', fS: 'Cadre de portrait argent', fG: 'Cadre de portrait or · Marque de lien', got: 'Reçu', useT: 'Utiliser le titre', inUse: 'Utilisé', sum: 'Bonus de lien total', duo: 'Liens entre héros', duoOn: 'Déployés ensemble !', duoOff: 'Déployez-les ensemble :', soon: 'L\'histoire de ce héros arrive bientôt', skip: 'Passer ▶▶', done: 'Lien complet !', cy: 'Cheoyong', prev: 'Lisez d\'abord la partie précédente', max: 'max {0}%', gotR: 'Récompense de lien reçue' },
  es: { bond: 'Vínculo', ttl: 'Historias de vínculo', stage: 'Parte {0}', lock: 'Bloqueado', open: 'Abierto', nw: 'Nueva historia', read: 'Leer', again: 'Releer', needLv: 'Nivel {0}', needSt: '{0} estrellas · Nivel {1}', rew: 'Recompensa', atk: 'ATQ de Cheoyong +{0}%', hp: 'PV de Cheoyong +{0}%', title: 'Título «{0}»', fS: 'Marco de retrato plateado', fG: 'Marco de retrato dorado · Marca de vínculo', got: 'Recibido', useT: 'Usar título', inUse: 'En uso', sum: 'Bono de vínculo total', duo: 'Vínculos de héroes', duoOn: '¡Desplegados juntos!', duoOff: 'Despliégalos juntos:', soon: 'La historia de este héroe llegará pronto', skip: 'Saltar ▶▶', done: '¡Vínculo completo!', cy: 'Cheoyong', prev: 'Lee primero la parte anterior', max: 'máx. {0}%', gotR: 'Recompensa de vínculo recibida' },
  pt: { bond: 'Laço', ttl: 'Histórias de laço', stage: 'Parte {0}', lock: 'Bloqueado', open: 'Aberto', nw: 'Nova história', read: 'Ler', again: 'Ler de novo', needLv: 'Nível {0}', needSt: '{0} estrelas · Nível {1}', rew: 'Recompensa', atk: 'ATQ de Cheoyong +{0}%', hp: 'PV de Cheoyong +{0}%', title: 'Título "{0}"', fS: 'Moldura de retrato prateada', fG: 'Moldura de retrato dourada · Marca de laço', got: 'Recebido', useT: 'Usar título', inUse: 'Em uso', sum: 'Bônus de laço total', duo: 'Laços entre heróis', duoOn: 'Em campo juntos!', duoOff: 'Leve os dois juntos:', soon: 'A história deste herói chega em breve', skip: 'Pular ▶▶', done: 'Laço completo!', cy: 'Cheoyong', prev: 'Leia a parte anterior primeiro', max: 'máx. {0}%', gotR: 'Recompensa de laço recebida' },
  id: { bond: 'Ikatan', ttl: 'Kisah ikatan', stage: 'Bagian {0}', lock: 'Terkunci', open: 'Terbuka', nw: 'Kisah baru', read: 'Baca', again: 'Baca lagi', needLv: 'Level {0}', needSt: '{0} bintang · Level {1}', rew: 'Hadiah', atk: 'Serangan Cheoyong +{0}%', hp: 'HP Cheoyong +{0}%', title: 'Gelar "{0}"', fS: 'Bingkai potret perak', fG: 'Bingkai potret emas · Tanda ikatan', got: 'Diterima', useT: 'Pakai gelar', inUse: 'Dipakai', sum: 'Total bonus ikatan', duo: 'Ikatan pasangan pahlawan', duoOn: 'Bertarung bersama!', duoOff: 'Bawa bersama untuk', soon: 'Kisah ikatan pahlawan ini segera hadir', skip: 'Lewati ▶▶', done: 'Ikatan lengkap!', cy: 'Cheoyong', prev: 'Baca bagian sebelumnya dulu', max: 'maks {0}%', gotR: 'Hadiah ikatan diterima' },
  th: { bond: 'สายสัมพันธ์', ttl: 'เรื่องราวสายสัมพันธ์', stage: 'ตอนที่ {0}', lock: 'ล็อก', open: 'เปิดแล้ว', nw: 'เรื่องใหม่', read: 'อ่าน', again: 'อ่านอีกครั้ง', needLv: 'เลเวล {0}', needSt: '{0} ดาว · เลเวล {1}', rew: 'รางวัล', atk: 'พลังโจมตีชออยง +{0}%', hp: 'พลังชีวิตชออยง +{0}%', title: 'ฉายา "{0}"', fS: 'กรอบภาพสีเงิน', fG: 'กรอบภาพสีทอง · ตราสายสัมพันธ์', got: 'รับแล้ว', useT: 'ใช้ฉายา', inUse: 'กำลังใช้', sum: 'โบนัสสายสัมพันธ์รวม', duo: 'สายสัมพันธ์คู่ฮีโร่', duoOn: 'ออกรบด้วยกันอยู่!', duoOff: 'ออกรบด้วยกันเพื่อรับ', soon: 'เรื่องราวของฮีโร่นี้จะมาเร็ว ๆ นี้', skip: 'ข้าม ▶▶', done: 'สายสัมพันธ์สมบูรณ์!', cy: 'ชออยง', prev: 'อ่านตอนก่อนหน้าก่อน', max: 'สูงสุด {0}%', gotR: 'ได้รับรางวัลสายสัมพันธ์' },
  ar: { bond: 'رابطة', ttl: 'قصص الرابطة', stage: 'الجزء {0}', lock: 'مقفل', open: 'مفتوح', nw: 'قصة جديدة', read: 'اقرأ', again: 'اقرأ مجددًا', needLv: 'المستوى {0}', needSt: '{0} نجوم · المستوى {1}', rew: 'المكافأة', atk: 'هجوم تشويونغ +{0}%', hp: 'صحة تشويونغ +{0}%', title: 'لقب «{0}»', fS: 'إطار صورة فضي', fG: 'إطار صورة ذهبي · علامة الرابطة', got: 'تم الاستلام', useT: 'استخدم اللقب', inUse: 'قيد الاستخدام', sum: 'مجموع مكافأة الرابطة', duo: 'روابط ثنائيات الأبطال', duoOn: 'يقاتلان معًا!', duoOff: 'اصطحبهما معًا لتحصل على', soon: 'قصة رابطة هذا البطل قريبًا', skip: 'تخطٍّ ▶▶', done: 'اكتملت الرابطة!', cy: 'تشويونغ', prev: 'اقرأ الجزء السابق أولًا', max: 'بحد أقصى {0}%', gotR: 'تم استلام مكافأة الرابطة' }
};
const U = UI[L] || UI.en;
const F = (s, ...a) => String(s).replace(/\{(\d)\}/g, (_, k) => a[k] == null ? '' : a[k]);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* 외국어 이야기 묶음: js/bond_en.js · bond_ja.js 가 KZBOND_ADD(언어, 묶음) 로 넣음. 그 밖의 언어는 영어 묶음 */
const PK = {};
window.KZBOND_ADD = (lang, P) => { const O = PK[lang] || (PK[lang] = { H: {}, D: [] }); Object.assign(O.H, P.H || {}); (P.D || []).forEach((d, i) => { if (d) O.D[i] = Object.assign(O.D[i] || {}, d); }); /*BD1-2 묶음 합치기*/ try { const D = {}; for (const id in H) { const x = P.H && P.H[id]; if (x && x.t) H[id].t.forEach((k, i) => { if (x.t[i]) D[k] = x.t[i]; }); } if (Object.keys(D).length && window.JZI18N_ADD && (lang === L || (!PK[L] && lang === 'en'))) window.JZI18N_ADD({ K: D }); /*BD1-2 en 먼저, 그 언어가 오면 덮음*/ } catch (e) {} };   /* 칭호(S.title)는 다른 화면에도 한국어 그대로 나오므로 언어 사전에 칭호 번역을 더함 */
const STORY_LANGS = ['en', 'ja', 'zh', 'zh-TW', 'vi', 'fr', 'es', 'pt', 'id', 'th', 'ar'];   /* BD1-2 언어 묶음: 없는 글은 영어 묶음에서 */
if (L !== 'ko') { const want = ['en'].concat(STORY_LANGS.indexOf(L) > 0 ? [L] : []);
  const cs = document.currentScript, vv = cs && /\?v=[^&#]+/.exec(cs.src || '');
  for (const lg of want) { const e = document.createElement('script'); e.src = 'js/bond_' + lg.replace('-', '').toLowerCase() + '.js' + (vv ? vv[0] : ''); document.head.appendChild(e); } }
const packs = () => (L === 'ko' ? [] : [PK[L], PK.en].filter(Boolean));
const hf = (id, f, k) => { for (const p of packs()) { const x = p.H && p.H[id]; if (x && x[f] && x[f][k]) return x[f][k]; } return H[id][f][k]; };
const tT = (id, i) => hf(id, 't', i);
const tN = (id, k) => hf(id, 'n', k);
const tS = (id, k) => hf(id, 's', k);
const dx = i => { const o = {}; for (const p of packs().reverse()) { const d = p.D && p.D[i]; if (d) Object.assign(o, d); } return Object.keys(o).length ? o : null; };

/* 맥락: meta.js 가 KZBOND_CTX 로 넘김 */
const C = () => window.KZBOND_CTX || null;
const SS = () => { const c = C(); return c && c.S ? c.S() : null; };
const nm = id => { const D = window.JZD, n0 = (D && D.COMP && D.COMP[id] && D.COMP[id].n) || ((C() && C().COMP[id] && C().COMP[id].n) || id).split(' · ')[0]; return L === 'ko' ? n0 : (window.JZtr ? window.JZtr(n0) : n0); };
const img = id => { const c = C(); return (c && c.COMP && c.COMP[id] && c.COMP[id].img) || ('img/ui/hero_' + id + '.webp?v=4'); };
const st = (S, id) => (S && S.comps && S.comps[id]) || null;
const readN = (S, id) => Math.max(0, Math.min(3, ((S && S.bond) || {})[id] | 0));
const openN = (S, id) => { const c = st(S, id); if (!c || !c.own || !H[id]) return 0; let n = 0; for (const [lv, s] of NEED) { if ((c.lv | 0) >= lv && (c.star | 0) >= s) n++; else break; } return n; };
const isNew = (S, id) => openN(S, id) > readN(S, id);
const duoOn = (S, d) => { const t = (S && S.team) || []; return t.indexOf(d.a) >= 0 && t.indexOf(d.b) >= 0 && st(S, d.a) && st(S, d.a).own && st(S, d.b) && st(S, d.b).own; };

function bonus(S) {
  S = S || SS(); if (!S) return null; let atk = 0, hp = 0;
  for (const id in H) { const r = readN(S, id); let v = 0; for (let i = 0; i < r; i++) v += REW[i]; if (H[id].b === 'atk') atk += v; else hp += v; }
  atk = Math.min(CAP, atk); hp = Math.min(CAP, hp);
  let da = 0, dh = 0; for (const d of DUO) if (duoOn(S, d)) { if (d.k === 'atk') da += d.v; else dh += d.v; }
  return { atk: atk + Math.min(DUO_CAP, da), hp: hp + Math.min(DUO_CAP, dh) };
}
function anyNew() { const S = SS(); if (!S) return false; for (const id in H) if (isNew(S, id)) return true; return false; }

/* 영웅 카드: 테두리(2단계 은, 3단계 금) + 인연 표시 + 새 이야기 빨간 점 */
function card(id) {
  const S = SS(); if (!S || !H[id]) return ''; const r = readN(S, id); let o = '';
  if (r >= 3) o += '<div class="bdfr g"></div><div class="bdmk stroke-s">' + esc(U.bond) + '</div>';
  else if (r >= 2) o += '<div class="bdfr s"></div>';
  if (isNew(S, id)) o += '<i class="dot" style="left:6px;right:auto;top:6px"></i>';
  return o;
}
/* 영웅 정보 칸: '인연' 탭 단추 + 단계 구슬 + 함께 출전 인연 */
let duoShown = '';
function btn(id) {
  const S = SS(); if (!S) return '';
  const ds = DUO.filter(d => d.a === id || d.b === id);
  if (!H[id] && !ds.length) return '';
  const r = readN(S, id), o = openN(S, id);
  const pips = H[id] ? [0, 1, 2].map(i => '<i style="display:inline-block;width:12px;height:12px;border-radius:50%;margin:0 2px;vertical-align:middle;background:' + (i < r ? '#ffd34a' : i < o ? '#ff5a4a' : 'rgba(255,255,255,.2)') + ';border:1px solid rgba(0,0,0,.4)"></i>').join('') : '';
  const act = DUO.find(d => duoOn(S, d) && (d.a === id || d.b === id));
  const k = act ? act.a + '+' + act.b : ''; if (k && duoShown !== k) { duoShown = k; setTimeout(() => duoPop(act), 250); } else if (!k && duoShown && (duoShown.indexOf(id) >= 0)) duoShown = '';
  return '<div class="row bdrow" style="margin-top:6px;gap:8px;align-items:center"><div class="btn p" data-bond="open" data-id="' + id + '" style="position:relative;flex:none;min-width:120px">' + esc(U.bond) + (isNew(S, id) ? '<i class="dot" style="right:-4px;top:-4px"></i>' : '') + '</div>' +
    '<div style="flex:1;font-size:15px;line-height:1.3;color:#ffe3a3;min-width:0">' + pips + (r >= 3 ? ' <b style="color:#ffd34a">' + esc(U.done) + '</b>' : '') + (act ? '<div style="color:#8affc0">♥ ' + esc(dName(act)) + ' · ' + esc(U.duoOn) + '</div>' : '') + '</div></div>';
}
/* 영웅 이름 옆 작은 '인연' 탭 단추(정보 칸이 접혀도 늘 보이는 자리) */
function pill(id) {
  const S = SS(); if (!S) return '';
  if (!H[id] && !DUO.some(d => d.a === id || d.b === id)) return '';
  const r = readN(S, id), o = openN(S, id), act = DUO.find(d => duoOn(S, d) && (d.a === id || d.b === id));
  const k = act ? act.a + '+' + act.b : ''; if (k && duoShown !== k) { duoShown = k; setTimeout(() => duoPop(act), 250); } else if (!k && duoShown && duoShown.indexOf(id) >= 0) duoShown = '';
  const pips = H[id] ? [0, 1, 2].map(i => '<i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-left:3px;background:' + (i < r ? '#ffd34a' : i < o ? '#ff5a4a' : 'rgba(255,255,255,.25)') + '"></i>').join('') : '';
  return ' <span class="btn p sm bdpill" data-bond="open" data-id="' + id + '" style="display:inline-flex;align-items:center;vertical-align:middle;margin-left:8px;padding:3px 12px;min-height:0;font-size:16px;line-height:1.2;position:relative;color:#fff">' + (act ? '<b style="color:#8affc0;margin-right:4px">♥</b>' : '♥ ') + esc(U.bond) + pips + (isNew(S, id) ? '<i class="dot" style="right:-5px;top:-5px"></i>' : '') + '</span>';
}
const dIdx = d => DUO.indexOf(d);
const dName = d => { const x = dx(dIdx(d)); return (x && x.n) || d.n; };
const dWhy = d => { const x = dx(dIdx(d)); return (x && x.w) || d.w; };
const dLine = (d, i) => { const x = dx(dIdx(d)); return (x && x.l && x.l[i]) || d.l[i][1]; };
const rTxt = (b, v) => F(b === 'atk' ? U.atk : U.hp, v);

/* 함께 출전 대사(짧게, 저절로 사라짐) */
function duoPop(d) {
  try { const old = document.getElementById('kzBondDuo'); if (old) old.remove(); const S = SS(); if (!S || !duoOn(S, d)) return;
    const w = document.createElement('div'); w.id = 'kzBondDuo';
    w.style.cssText = 'position:fixed;left:50%;top:24%;transform:translateX(-50%);z-index:99990;width:min(92vw,440px);pointer-events:none;display:flex;flex-direction:column;gap:6px;animation:bdIn .3s ease-out';
    const one = (id, txt, right) => '<div style="display:flex;gap:8px;align-items:center;' + (right ? 'flex-direction:row-reverse' : '') + '"><div style="flex:none;width:52px;height:52px;border-radius:50%;border:3px solid #ffd34a;background:#222 url(' + img(id) + ') center 30%/cover"></div><div style="background:linear-gradient(180deg,#2a2018,#18120d);border:2px solid #ffd34a;border-radius:12px;padding:6px 10px;color:#fff6e0;font-weight:800;font-size:15px;line-height:1.35"><b style="color:#ffd34a;font-size:12px">' + esc(nm(id)) + '</b><br>' + esc(txt) + '</div></div>';
    w.innerHTML = '<div class="stroke-s" style="text-align:center;color:#ffd34a;font-weight:900;font-size:16px">♥ ' + esc(U.duo) + ' · ' + esc(dName(d)) + ' (' + esc(rTxt(d.k, d.v)) + ')</div>' + one(d.a, dLine(d, 0), false) + one(d.b, dLine(d, 1), true);
    document.body.appendChild(w); setTimeout(() => { w.style.transition = 'opacity .5s'; w.style.opacity = '0'; setTimeout(() => w.remove(), 600); }, 3600);
  } catch (e) {}
}

/* 인연 창: 3단계 목록 + 보상 + 두 영웅 인연 */
function open(id) {
  const S = SS(); if (!S) return; close();
  const ov = document.createElement('div'); ov.id = 'kzBond';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(4,6,12,.82);display:flex;align-items:center;justify-content:center;touch-action:manipulation';
  const r = readN(S, id), o = openN(S, id), h = H[id], c = st(S, id) || {};
  let rows = '';
  if (h) for (let k = 0; k < 3; k++) {
    const can = k < o, seen = k < r, nx = can && k === r;
    const need = k < 2 ? F(U.needLv, NEED[k][0]) : F(U.needSt, NEED[k][1], NEED[k][0]);
    const rw = [rTxt(h.b, REW[k]), k === 0 ? F(U.title, tT(id, 0)) : k === 1 ? U.fS : F(U.title, tT(id, 1)) + ' · ' + U.fG].join(' · ');
    const bt = seen ? '<div class="btn b sm" data-bond="play" data-id="' + id + '" data-k="' + k + '">' + esc(U.again) + '</div>' : nx ? '<div class="btn y sm" data-bond="play" data-id="' + id + '" data-k="' + k + '" style="position:relative">' + esc(U.read) + '<i class="dot" style="right:-4px;top:-4px"></i></div>' : '<div class="btn sm dis">' + (can ? esc(U.prev) : '🔒 ' + esc(U.lock)) + '</div>';
    rows += '<div style="display:flex;gap:10px;align-items:center;padding:8px 10px;margin:6px 0;border-radius:12px;background:' + (seen ? 'rgba(255,211,74,.12)' : nx ? 'rgba(255,90,74,.14)' : 'rgba(255,255,255,.05)') + ';border:2px solid ' + (seen ? '#ffd34a' : nx ? '#ff7a5a' : 'rgba(255,255,255,.12)') + (can ? '' : ';opacity:.7') + '">' +
      '<div style="flex:1;min-width:0;text-align:start"><div style="font-weight:900;font-size:17px;color:' + (seen ? '#ffd34a' : '#fff') + '">' + esc(F(U.stage, k + 1)) + ' · ' + esc(can ? tN(id, k) : '???') + (nx ? ' <span style="color:#ff7a5a;font-size:13px">' + esc(U.nw) + '</span>' : '') + '</div>' +
      '<div style="font-size:13px;opacity:.85">' + esc(need) + (can ? '' : ' (' + esc(U.lock) + ')') + '</div>' +
      '<div style="font-size:13px;color:#bfe6ff">' + esc(U.rew) + ': ' + esc(rw) + (seen ? ' <b style="color:#8affc0">✓ ' + esc(U.got) + '</b>' : '') + '</div></div>' + bt + '</div>';
  } else rows = '<p style="opacity:.85">' + esc(U.soon) + '</p>';
  let tl = '';
  if (h) for (const i of [0, 1]) { if (r < (i ? 3 : 1)) continue; const t0 = h.t[i], use = S.title === t0; tl += '<div class="btn ' + (use ? 'g' : 'b') + ' sm" data-bond="title" data-id="' + id + '" data-i="' + i + '" style="margin:2px">「' + esc(tT(id, i)) + '」 ' + esc(use ? U.inUse : U.useT) + '</div>'; }
  const ds = DUO.filter(d => d.a === id || d.b === id).map(d => { const on = duoOn(S, d), oth = d.a === id ? d.b : d.a;
    return '<div style="display:flex;gap:8px;align-items:center;padding:6px 8px;margin:4px 0;border-radius:10px;background:' + (on ? 'rgba(138,255,192,.12)' : 'rgba(255,255,255,.05)') + ';border:1px solid ' + (on ? '#8affc0' : 'rgba(255,255,255,.12)') + '"><div style="flex:none;width:40px;height:40px;border-radius:50%;background:#222 url(' + img(oth) + ') center 30%/cover;border:2px solid #ffd34a"></div><div style="flex:1;min-width:0;text-align:start;font-size:13px;line-height:1.3"><b style="color:#ffd34a;font-size:15px">' + esc(dName(d)) + '</b> · ' + esc(nm(oth)) + '<br><span style="opacity:.85">' + esc(dWhy(d)) + '</span><br><span style="color:' + (on ? '#8affc0' : '#bfe6ff') + '">' + esc(on ? U.duoOn : U.duoOff) + ' ' + esc(rTxt(d.k, d.v)) + '</span></div></div>'; }).join('');
  const B = bonus(S) || { atk: 0, hp: 0 };
  const fr = r >= 3 ? 'border:5px solid #ffd34a;box-shadow:0 0 0 3px #7a4a00,0 0 22px rgba(255,211,74,.8)' : r >= 2 ? 'border:5px solid #dfe8f2;box-shadow:0 0 0 3px #4a5560,0 0 14px rgba(220,235,255,.6)' : 'border:4px solid #8fd4ff';
  ov.innerHTML = '<div class="box gold-frame" style="position:relative;width:min(94vw,500px);max-height:88vh;overflow-y:auto;padding:14px 14px 16px;background:linear-gradient(180deg,#2a2018,#120d09);border-radius:18px;color:#fff6e0;text-align:center">' +
    '<div class="btn r x" data-bond="close" style="position:absolute;top:6px;right:6px">✕</div>' +
    '<div style="display:flex;gap:12px;align-items:center;margin:2px 0 8px"><div style="flex:none;width:86px;height:86px;border-radius:50%;background:#222 url(' + img(id) + ') center 30%/cover;' + fr + '"></div>' +
    '<div style="flex:1;min-width:0;text-align:start"><div class="stroke" style="font-size:24px;color:#ffd34a">' + esc(U.ttl) + '</div><div class="stroke-s" style="font-size:19px">' + esc(nm(id)) + (r >= 3 ? ' <span style="background:#ffd34a;color:#2a1a00;border-radius:8px;padding:0 6px;font-size:14px">' + esc(U.bond) + '</span>' : '') + '</div>' +
    (c.own ? '<div style="font-size:13px;opacity:.8">Lv ' + (c.lv | 0) + ' · ★' + (c.star | 0) + '</div>' : '') + '</div></div>' + rows +
    (tl ? '<div style="margin:6px 0">' + tl + '</div>' : '') +
    (ds ? '<div class="stroke-s" style="text-align:start;font-size:17px;margin:10px 0 2px;color:#ffd34a">♥ ' + esc(U.duo) + '</div>' + ds : '') +
    '<div style="margin-top:10px;font-size:14px;color:#ffe3a3">' + esc(U.sum) + ': ' + esc(rTxt('atk', B.atk)) + ' · ' + esc(rTxt('hp', B.hp)) + ' <span style="opacity:.7">(' + esc(F(U.max, CAP)) + ')</span></div></div>';
  document.body.appendChild(ov);
}
function close() { const o = document.getElementById('kzBond'); if (o) o.remove(); }

/* 이야기 보기: 장 사이 대화 창과 같은 모양(초상 + 말풍선) */
function play(id, k) {
  const S = SS(); if (!S || !H[id]) return; if (k >= openN(S, id) || k > readN(S, id)) return;
  const Lx = tS(id, k), first = k === readN(S, id);
  let i = 0; const ov = document.createElement('div'); ov.id = 'kzBondDlg';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99995;background:#0a0c14 url(img/story/bond_bg.webp?v=1) center/cover;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;touch-action:manipulation';
  const SP = { cy: ['img/ui/hero_face.webp', U.cy, '#ffcf6a'], h: [img(id), nm(id), '#8fd4ff'] };
  const draw = () => { const l = Lx[i], s = SP[l[0]] || SP.h, txt = l[1];
    ov.innerHTML = '<div style="position:absolute;inset:0;background:rgba(4,6,12,.55)"></div><div style="position:absolute;top:11%;left:0;right:0;text-align:center;color:#ffe3a3;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000">♥ ' + esc(nm(id)) + ' · ' + esc(F(U.stage, k + 1)) + '<div style="font-size:24px;color:#ffd34a;margin-top:4px">' + esc(tN(id, k)) + '</div></div>' +
      '<div style="position:absolute;top:10px;right:12px;padding:8px 14px;border-radius:99px;background:rgba(255,255,255,.12);color:#fff;font-weight:800;font-size:14px" data-skip="1">' + esc(U.skip) + '</div>' +
      '<div style="position:relative;width:min(94vw,480px);margin:0 0 7vh;display:flex;gap:12px;align-items:flex-end;' + (l[0] === 'cy' ? 'flex-direction:row-reverse' : '') + '">' +
      '<div style="flex:none;width:92px;height:92px;border-radius:50%;border:4px solid ' + s[2] + ';background:#222 url(' + s[0] + ') center 30%/cover;box-shadow:0 6px 18px rgba(0,0,0,.6)"></div>' +
      '<div style="flex:1;background:linear-gradient(180deg,#2a2018,#18120d);border:3px solid ' + s[2] + ';border-radius:16px;padding:10px 14px 14px;color:#fff6e0;box-shadow:0 8px 24px rgba(0,0,0,.5);text-align:start">' +
      '<div style="font-weight:900;color:' + s[2] + ';font-size:16px;margin-bottom:4px">' + esc(s[1]) + '</div><div style="font-size:17px;line-height:1.45;font-weight:700">' + esc(txt) + '</div>' +
      '<div style="text-align:right;font-size:12px;opacity:.6;margin-top:4px">' + (i + 1) + '/' + Lx.length + ' ▼</div></div></div>'; };
  const end = () => { ov.remove(); if (first) grant(id, k); else open(id); };
  ov.addEventListener('click', ev => { ev.stopPropagation(); if (ev.target.closest('[data-skip]')) return end(); i++; if (i >= Lx.length) end(); else draw(); });
  draw(); document.body.appendChild(ov);
}
function grant(id, k) {
  const S = SS(), c = C(); if (!S || !c) return; S.bond = S.bond || {}; if (readN(S, id) !== k) return open(id);
  S.bond[id] = k + 1; try { c.save(); } catch (e) {}
  const h = H[id], parts = [rTxt(h.b, REW[k])]; if (k === 0) parts.push(F(U.title, tT(id, 0))); if (k === 1) parts.push(U.fS); if (k === 2) parts.push(F(U.title, tT(id, 1)), U.fG);
  try { c.refresh(); } catch (e) {}
  open(id);
  const w = document.createElement('div'); w.id = 'kzBondGot';
  w.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:99996;width:min(86vw,380px);padding:16px;border-radius:16px;background:linear-gradient(180deg,#3a2a10,#1a1208);border:3px solid #ffd34a;box-shadow:0 0 30px rgba(255,211,74,.6);color:#fff6e0;text-align:center;font-weight:800';
  w.innerHTML = '<div class="stroke" style="font-size:22px;color:#ffd34a">' + esc(k === 2 ? U.done : U.gotR) + '</div><div style="margin-top:8px;font-size:16px;line-height:1.5">' + parts.map(esc).join('<br>') + '</div>';
  document.body.appendChild(w); w.addEventListener('click', () => w.remove()); setTimeout(() => { try { w.remove(); } catch (e) {} }, 2600);
}
function useTitle(id, i) { const S = SS(), c = C(); if (!S || !H[id]) return; if (readN(S, id) < (i ? 3 : 1)) return; S.title = H[id].t[i]; try { c.save(); c.toast(F(U.title, tT(id, i))); } catch (e) {} open(id); }

document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-bond]'); if (!b) return; ev.stopPropagation(); ev.preventDefault(); const a = b.getAttribute('data-bond'), id = b.getAttribute('data-id');
  if (a === 'open') open(id); else if (a === 'close') close(); else if (a === 'play') { close(); play(id, +b.getAttribute('data-k')); } else if (a === 'title') useTitle(id, +b.getAttribute('data-i')); }, true);
try { const st0 = document.createElement('style'); st0.textContent = '.card .bdfr{position:absolute;inset:-3px;border-radius:inherit;pointer-events:none;z-index:2}.card .bdfr.s{box-shadow:inset 0 0 0 4px #dfe8f2,0 0 10px rgba(220,235,255,.7)}.card .bdfr.g{box-shadow:inset 0 0 0 4px #ffd34a,0 0 14px rgba(255,211,74,.9);animation:bdGl 2.4s ease-in-out infinite}.card .bdmk{position:absolute;left:50%;top:-2px;transform:translateX(-50%);z-index:3;background:#ffd34a;color:#2a1a00;text-shadow:none;font-size:12px;font-weight:900;padding:0 7px;border-radius:0 0 8px 8px}@keyframes bdGl{0%,100%{box-shadow:inset 0 0 0 4px #ffd34a,0 0 8px rgba(255,211,74,.6)}50%{box-shadow:inset 0 0 0 4px #ffe98a,0 0 20px rgba(255,211,74,1)}}@keyframes bdIn{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}'; document.head.appendChild(st0); } catch (e) {}

/* BD1-duo 전투 중 두 영웅 대사: battle.js 가 동료를 세운 뒤 부름. 시작 3.2초·5.6초에 말풍선 한 번씩(깜짝 요소·보스 대사와 걹치지 않게 초반만) */
function battleDuo(G) {
  try { if (!G || !G.comps || G.comps.length < 2 || !G.queue) return; const ids = G.comps.map(c => c.id); const d = DUO.find(x => ids.indexOf(x.a) >= 0 && ids.indexOf(x.b) >= 0); if (!d) return;
    const up = id => { const c = G.comps.find(o => o.id === id); return !!c && !c.down; };   /* HHP1 쪽: 쓰러진 영웅은 말하지 않음 */
    G.queue.push({ t: 3.2, fn: () => { if (!up(d.a) || !up(d.b)) return; if (!G.bubble || !(G.bubble.t > 0.3)) G.bubble = { s: dLine(d, 0), t: 2.3, who: d.a }; } });
    G.queue.push({ t: 5.6, fn: () => { if (!up(d.a) || !up(d.b)) return; if (!G.bubble || !(G.bubble.t > 0.3) || G.bubble.who === d.a) G.bubble = { s: dLine(d, 1), t: 2.3, who: d.b }; } });
  } catch (e) {}
}
window.KZBOND = { battleDuo, bonus, anyNew, card, btn, pill, open, play, close, H, DUO, NEED, REW, CAP, _readN: readN, _openN: openN };
})();
