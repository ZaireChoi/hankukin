/* ASCEND v5.11 — 번역 수정 제안 + 감사 쿠폰 (사용자 12-02: "아랍어·태국어 원어민 검토는 없다. 수정 제안을 해 주면 쿠폰을 주겠다라고 홍보하자")
   · 언어 고르기 창(#langMenu)과 설정의 언어 줄에 "번역 고치기 제안 · 쿠폰" 단추. 창은 그 언어로 나온다(11개 언어를 이 파일에 직접 적음).
   · 보내면 /api/ascfb/suggest 에 저장(서버, 개인정보 없음). 언어마다 첫 제안에 감사 우편(크리스탈 30 · 크레딧 2,000)이 우편함에 온다.
   · 반영된 제안의 추가 보상은 운영자가 우편(SYSTEM) 또는 쿠폰 번호로 보낸다. */
(function () {
  'use strict';
  if (window.__ascTrfb) return; window.__ascTrfb = 1;
  var T = {
    ko: ['번역 고치기 제안 · 쿠폰', '어색하거나 틀린 번역을 알려 주세요. 제안을 보내면 감사 쿠폰(크리스탈 30 · 크레딧 2,000)을 우편으로 드리고, 반영된 제안에는 추가 보상을 드립니다.', '어느 화면인가요?', '지금 보이는 문구', '이렇게 고쳐 주세요', '메모 (선택)', '보내기', '닫기', '고마워요! 우편함에 감사 쿠폰이 도착했습니다.', '고마워요! 제안을 받았습니다. (이 언어의 감사 쿠폰은 이미 받았어요)', '보내지 못했습니다. 잠시 뒤 다시 해 주세요.', '고친 문구를 적어 주세요.'],
    en: ['Suggest a translation fix · Coupon', 'Tell us about awkward or wrong translations. Send a suggestion and get a thank-you coupon (30 crystals · 2,000 credits) in your mail; accepted fixes earn an extra reward.', 'Which screen?', 'Text shown now', 'Your better wording', 'Note (optional)', 'Send', 'Close', 'Thank you! A thank-you coupon is in your mailbox.', 'Thank you! Suggestion received. (You already got the coupon for this language)', 'Could not send. Please try again later.', 'Please write the corrected text.'],
    ja: ['翻訳の修正提案・クーポン', '不自然な訳や誤訳を教えてください。提案を送るとお礼のクーポン(クリスタル30・クレジット2,000)をメールでお届けし、採用された提案には追加報酬を差し上げます。', 'どの画面ですか?', '今の表示', 'こう直してください', 'メモ(任意)', '送信', '閉じる', 'ありがとうございます!メールボックスにお礼のクーポンが届きました。', 'ありがとうございます!提案を受け取りました。(この言語のクーポンは受取済みです)', '送信できませんでした。しばらくしてからもう一度お試しください。', '修正した文を入力してください。'],
    'zh-TW': ['翻譯修正建議・優惠券', '請告訴我們不自然或錯誤的翻譯。送出建議即可在信箱收到感謝優惠券(水晶30・點數2,000),被採用的建議還有額外獎勵。', '在哪個畫面?', '目前顯示的文字', '請改成這樣', '備註(選填)', '送出', '關閉', '謝謝!感謝優惠券已送到信箱。', '謝謝!已收到建議。(此語言的優惠券已領取過)', '無法送出,請稍後再試。', '請填寫修正後的文字。'],
    fr: ['Proposer une correction · Coupon', 'Signalez une traduction maladroite ou fausse. Envoyez une proposition et recevez un coupon de remerciement (30 cristaux · 2 000 crédits) ; les corrections retenues donnent une récompense en plus.', 'Quel écran ?', 'Texte affiché', 'Votre formulation', 'Note (facultatif)', 'Envoyer', 'Fermer', 'Merci ! Un coupon de remerciement est dans votre boîte.', 'Merci ! Proposition reçue. (Coupon déjà reçu pour cette langue)', 'Envoi impossible. Réessayez plus tard.', 'Écrivez le texte corrigé.'],
    es: ['Sugerir corrección · Cupón', 'Cuéntanos qué traducción suena rara o está mal. Envía una sugerencia y recibe un cupón de agradecimiento (30 cristales · 2.000 créditos); las correcciones aceptadas dan una recompensa extra.', '¿En qué pantalla?', 'Texto actual', 'Tu versión', 'Nota (opcional)', 'Enviar', 'Cerrar', '¡Gracias! Tienes un cupón de agradecimiento en el buzón.', '¡Gracias! Sugerencia recibida. (Ya recibiste el cupón de este idioma)', 'No se pudo enviar. Inténtalo más tarde.', 'Escribe el texto corregido.'],
    pt: ['Sugerir correção · Cupom', 'Conte-nos sobre traduções estranhas ou erradas. Envie uma sugestão e receba um cupom de agradecimento (30 cristais · 2.000 créditos); correções aceitas ganham recompensa extra.', 'Qual tela?', 'Texto atual', 'Sua versão', 'Observação (opcional)', 'Enviar', 'Fechar', 'Obrigado! Um cupom de agradecimento está na sua caixa.', 'Obrigado! Sugestão recebida. (Você já recebeu o cupom deste idioma)', 'Não foi possível enviar. Tente mais tarde.', 'Escreva o texto corrigido.'],
    vi: ['Góp ý sửa bản dịch · Phiếu quà', 'Hãy cho chúng tôi biết chỗ dịch gượng hoặc sai. Gửi góp ý để nhận phiếu cảm ơn (30 pha lê · 2.000 tín dụng); góp ý được áp dụng sẽ có thêm thưởng.', 'Ở màn hình nào?', 'Câu đang hiển thị', 'Câu bạn đề xuất', 'Ghi chú (không bắt buộc)', 'Gửi', 'Đóng', 'Cảm ơn bạn! Phiếu cảm ơn đã đến hộp thư.', 'Cảm ơn bạn! Đã nhận góp ý. (Bạn đã nhận phiếu cho ngôn ngữ này)', 'Không gửi được. Vui lòng thử lại sau.', 'Hãy nhập câu đã sửa.'],
    id: ['Saran perbaikan terjemahan · Kupon', 'Beri tahu kami terjemahan yang janggal atau salah. Kirim saran dan dapatkan kupon terima kasih (30 kristal · 2.000 kredit); saran yang dipakai mendapat hadiah tambahan.', 'Di layar mana?', 'Teks yang tampil', 'Perbaikan Anda', 'Catatan (opsional)', 'Kirim', 'Tutup', 'Terima kasih! Kupon terima kasih ada di kotak surat.', 'Terima kasih! Saran diterima. (Kupon untuk bahasa ini sudah diterima)', 'Gagal mengirim. Coba lagi nanti.', 'Tulis teks yang sudah diperbaiki.'],
    th: ['เสนอแก้คำแปล · รับคูปอง', 'บอกเราถ้าคำแปลแปลกหรือผิด ส่งข้อเสนอแล้วรับคูปองขอบคุณ (คริสตัล 30 · เครดิต 2,000) ในกล่องจดหมาย ข้อเสนอที่นำไปใช้จะได้รางวัลเพิ่ม', 'หน้าจอไหน?', 'ข้อความที่เห็นตอนนี้', 'ควรแก้เป็น', 'หมายเหตุ (ไม่บังคับ)', 'ส่ง', 'ปิด', 'ขอบคุณ! คูปองขอบคุณมาถึงกล่องจดหมายแล้ว', 'ขอบคุณ! ได้รับข้อเสนอแล้ว (คุณได้รับคูปองของภาษานี้ไปแล้ว)', 'ส่งไม่สำเร็จ โปรดลองใหม่ภายหลัง', 'โปรดพิมพ์ข้อความที่แก้แล้ว'],
    ar: ['اقترح تصحيح الترجمة · قسيمة', 'أخبرنا عن الترجمات الغريبة أو الخاطئة. أرسل اقتراحًا واحصل على قسيمة شكر (30 كريستالة · 2,000 رصيد) في بريدك، وتحصل الاقتراحات المعتمدة على مكافأة إضافية.', 'في أي شاشة؟', 'النص الظاهر الآن', 'الصياغة المقترحة', 'ملاحظة (اختياري)', 'إرسال', 'إغلاق', 'شكرًا لك! وصلت قسيمة الشكر إلى صندوق البريد.', 'شكرًا لك! تم استلام الاقتراح. (حصلت بالفعل على قسيمة هذه اللغة)', 'تعذّر الإرسال. حاول لاحقًا.', 'اكتب النص المصحّح.']
  };
  var lang = function () { try { return (window.__ascI18n && window.__ascI18n.lang) || 'ko'; } catch (e) { return 'ko'; } };
  var tx = function (i) { var a = T[lang()] || T.en; return a[i]; };
  var R = function () { try { return window.__rpgF && window.__rpgF.R(); } catch (e) { return null; } };
  var save = function () { try { saveP(); } catch (e) { } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var did = function () { try { var d = localStorage.getItem('asc_did'); if (!d) { d = Math.random().toString(36).slice(2, 12); localStorage.setItem('asc_did', d); } return d; } catch (e) { return ''; } };
  var thank = function () {
    var r = R(); if (!r) return false; r.mail = r.mail || {}; r.mail.got = r.mail.got || {}; r.mail.read = r.mail.read || {}; r.mail.extra = r.mail.extra || [];
    var id = 'trfb_' + lang(); if (r.mail.extra.some(function (m) { return m.id === id; })) return false;
    r.mail.extra.push({ id: id, t: tx(0).split('·')[0].trim(), b: tx(8), rw: { gem: 30, cred: 2000 }, ts: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) }); save(); return true;
  };
  var open = window.__ascTrOpen = function () {
    var old = document.getElementById('trfbOv'); if (old) old.remove(); var m = document.getElementById('langMenu'); if (m) m.remove();
    var o = document.createElement('div'); o.id = 'trfbOv'; o.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    o.style.cssText = 'position:fixed;inset:0;z-index:99980;display:flex;align-items:center;justify-content:center;background:rgba(3,6,14,.8);padding:10px;font-family:"Noto Sans KR","Noto Sans Thai","Noto Sans Arabic",sans-serif';
    var inp = 'width:100%;box-sizing:border-box;padding:clamp(4px,1.2vh,8px) 10px;border-radius:9px;border:1px solid #2b3a58;background:#0a1222;color:#fff;font:inherit;font-size:14px;margin:2px 0 clamp(3px,1vh,7px)';
    o.innerHTML = '<div style="width:min(760px,96vw);max-height:96vh;overflow:auto;border-radius:14px;padding:clamp(8px,2.2vh,14px) 16px;background:linear-gradient(180deg,#121c32,#0a1020);border:1px solid rgba(255,209,102,.45);color:#e8f0ff">' +
      '<b style="font-size:17px;color:#ffd166">' + esc(tx(0)) + '</b><p style="font-size:12.5px;line-height:1.55;color:#aebbd6;margin:4px 0 8px">' + esc(tx(1)) + '</p>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px">' +
      '<label style="font-size:12.5px">' + esc(tx(2)) + '<input id="trW" maxlength="120" style="' + inp + '"></label>' +
      '<label style="font-size:12.5px">' + esc(tx(5)) + '<input id="trN" maxlength="400" style="' + inp + '"></label>' +
      '<label style="font-size:12.5px">' + esc(tx(3)) + '<textarea id="trO" maxlength="600" rows="2" style="' + inp + ';resize:none"></textarea></label>' +
      '<label style="font-size:12.5px">' + esc(tx(4)) + '<textarea id="trS" maxlength="600" rows="2" style="' + inp + ';resize:none"></textarea></label></div>' +
      '<div id="trMsg" style="min-height:18px;font-size:13px;color:#a8ffd8;margin:2px 0 6px"></div>' +
      '<div style="display:flex;gap:8px"><button id="trX" style="flex:1;padding:10px;border-radius:10px;border:1px solid rgba(200,215,240,.3);background:rgba(10,16,30,.85);color:#cfe0ff;font:800 14px inherit;cursor:pointer">' + esc(tx(7)) + '</button>' +
      '<button id="trGo" style="flex:1;padding:10px;border-radius:10px;border:0;background:linear-gradient(180deg,#ffe08a,#e0b04a);color:#1a1204;font:800 14px inherit;cursor:pointer">' + esc(tx(6)) + '</button></div></div>';
    document.body.appendChild(o);
    var $ = function (id) { return o.querySelector('#' + id); };
    $('trX').onclick = function () { o.remove(); };
    $('trGo').onclick = function () {
      var s = $('trS').value.trim(); if (s.length < 2) { $('trMsg').style.color = '#ffb38a'; $('trMsg').textContent = tx(11); return; }
      $('trGo').disabled = true;
      var body = { lang: lang(), where: $('trW').value, orig: $('trO').value, sugg: s, note: $('trN').value, did: did(), v: ((document.querySelector('.x2ver') || {}).textContent || '').trim().slice(0, 12) };
      fetch('/api/ascfb/suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (j) {
        if (!j.ok) { $('trMsg').style.color = '#ffb38a'; $('trMsg').textContent = tx(10); $('trGo').disabled = false; return; }
        var got = thank(); $('trMsg').style.color = '#a8ffd8'; $('trMsg').textContent = got ? tx(8) : tx(9);
        $('trS').value = ''; $('trO').value = ''; $('trN').value = ''; $('trGo').disabled = false;
      }).catch(function () { $('trMsg').style.color = '#ffb38a'; $('trMsg').textContent = tx(10); $('trGo').disabled = false; });
    };
  };
  // buttons: bottom of the language list, and next to the language row in Settings
  var place = function () {
    var m = document.getElementById('langMenu');
    if (m && !m.querySelector('.trfbB')) { var b = document.createElement('button'); b.className = 'trfbB'; b.textContent = tx(0); b.style.cssText = 'grid-column:1/-1;color:#ffd166!important;border-top:1px solid #2b3a58!important;border-radius:0 0 8px 8px!important;white-space:normal!important'; b.onclick = function (e) { e.stopPropagation(); open(); }; m.appendChild(b); }
    var row = document.getElementById('setLangRow2');
    if (row && !row.querySelector('.trfbB')) { var c = document.createElement('button'); c.className = 'trfbB'; c.textContent = tx(0); c.style.cssText = 'margin-left:8px;padding:7px 10px;border-radius:8px;border:1px solid rgba(255,209,102,.5);background:rgba(40,30,8,.6);color:#ffd166;font-weight:800;cursor:pointer'; c.onclick = function () { open(); }; row.appendChild(c); }
  };
  new MutationObserver(function () { place(); }).observe(document.body, { childList: true, subtree: false });
  setInterval(place, 1200);
})();
