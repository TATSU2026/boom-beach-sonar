/* 页头的微信粉丝群二维码。声呐小助手、队长规划器、雕刻小助手用的是同一份。
   换二维码：只要换掉 tatsu2026.github.io 仓库里的 wechat-group.png，三个网页会一起更新。
   那张图是透明底、黑色码点：页头里反成白色直接融进背景，点开的大图放在白底上，方便扫码。
   图片读不到时整块自动隐藏。 */
(() => {
  'use strict';
  const image = '/wechat-group.png';
  // [二维码下面的字, 再下面的小字, 关闭按钮的朗读文字]
  const words = {
    zh: ['微信粉丝群', '点击可放大', '关闭'],
    'zh-Hant': ['微信粉絲群', '點擊可放大', '關閉'],
    en: ['WeChat Fan Group', 'Tap to enlarge', 'Close'],
    ja: ['WeChat\u200bファングループ', 'タップで拡大', '閉じる'],
    ko: ['위챗 팬 그룹', '눌러서 확대', '닫기'],
    de: ['WeChat-Fangruppe', 'Zum Zoomen tippen', 'Schließen'],
    es: ['Grupo fans WeChat', 'Toca para ampliar', 'Cerrar'],
    fr: ['Groupe fans WeChat', 'Touchez pour agrandir', 'Fermer'],
    it: ['Gruppo fan WeChat', 'Tocca per ingrandire', 'Chiudi'],
    nl: ['WeChat-fangroep', 'Tik om te vergroten', 'Sluiten'],
    nb: ['WeChat-fangruppe', 'Trykk for større', 'Lukk'],
    pt: ['Grupo fãs WeChat', 'Toque para ampliar', 'Fechar'],
    ru: ['Фан-группа WeChat', 'Нажмите для увеличения', 'Закрыть'],
    tr: ['WeChat fan grubu', 'Büyütmek için dokun', 'Kapat'],
    ar: ['معجبو اللعبة WeChat', 'اضغط للتكبير', 'إغلاق'],
    id: ['Grup fan WeChat', 'Ketuk untuk perbesar', 'Tutup'],
    ms: ['Grup peminat WeChat', 'Tekan untuk besarkan', 'Tutup'],
    vi: ['Nhóm fan WeChat', 'Chạm để phóng to', 'Đóng'],
    th: ['กลุ่มแฟนคลับ WeChat', 'แตะเพื่อขยาย', 'ปิด'],
    fi: ['WeChat-faniryhmä', 'Napauta suuremmaksi', 'Sulje']
  };
  const style = `
:host{display:block;flex:none;width:80px;box-sizing:border-box;line-height:1.3;letter-spacing:normal}
:host([hidden]){display:none}
*{box-sizing:border-box}
button{font:inherit;letter-spacing:inherit;border:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:3px solid #ff9f1c;outline-offset:2px}
img{display:block;width:100%;height:auto;aspect-ratio:1}
.card{display:block;width:100%;padding:0;border-radius:6px;background:none;color:#fff;text-align:center;cursor:zoom-in}
.card img{width:64px;margin:0 auto;filter:invert(1);opacity:.88;transition:opacity .15s}
.card:hover img{opacity:1}
.card span{display:block;margin-top:4px;font-size:12px;font-weight:600;line-height:1.2;text-wrap:balance;word-break:keep-all;overflow-wrap:break-word}
.card .hint{margin:2px -8px 0;font-size:11px;font-weight:400;opacity:.82}
/* 屏幕够宽：放在页头里、版本号那一栏的左边，不把页头撑高 */
@media(min-width:1280px){
 :host{order:1;align-self:center;width:100px;margin-block:-14px}
 .card img{width:78px}
 .card span{font-size:13px;line-height:17px}
 .card .hint{margin-top:0;font-size:11px;line-height:14px}
}
@media print{:host{display:none}}
dialog{width:max-content;max-width:calc(100vw - 32px);margin:auto;padding:60px 28px 22px;border:0;border-radius:16px;background:#fff;color:#1c2333;text-align:center;box-shadow:0 18px 50px #00000080}
dialog::backdrop{background:#0a1a2eb3}
dialog img{width:min(320px,calc(100vw - 88px),calc(100vh - 170px));margin:0 auto}
dialog p{margin:14px 0 0;font-size:20px;font-weight:700}
dialog button{position:absolute;top:8px;right:8px;width:44px;height:44px;padding:0;border-radius:50%;background:#eef1f6;color:#1c2333;font-size:30px;line-height:1}
dialog button:hover{background:#dde3ec}`;

  customElements.define('wechat-group', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode: 'open'});
      root.innerHTML = `<style>${style}</style>
<button type="button" class="card" aria-haspopup="dialog"><img alt=""><span></span><span class="hint"></span></button>
<dialog><button type="button">×</button><img alt=""><p></p></dialog>`;
      const card = root.querySelector('.card'), [label, hint] = card.querySelectorAll('span');
      const dialog = root.querySelector('dialog'), close = dialog.querySelector('button');
      const fit = () => { this.fit(label, 11); this.fit(hint, 10); };
      const show = () => {
        const code = document.documentElement.lang || 'zh';
        const [text, tip, shut] = words[code] || words[code.split('-')[0]] || words.en;
        label.textContent = dialog.querySelector('p').textContent = text;
        hint.textContent = tip;
        dialog.setAttribute('aria-label', text);
        dialog.querySelector('img').alt = text;
        close.setAttribute('aria-label', shut);
        fit();
      };
      for (const img of root.querySelectorAll('img')) {
        img.onerror = () => { this.hidden = true; };
        img.src = image;
      }
      card.onclick = () => dialog.showModal();
      close.onclick = () => dialog.close();
      dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
      new MutationObserver(show).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
      new ResizeObserver(fit).observe(this);
      show();
    }
    // 尽量排成一行：放不下就把字缩小一点，缩到 min 还放不下才换行
    fit(label, min) {
      label.style.cssText = 'white-space:nowrap';
      let size = parseFloat(getComputedStyle(label).fontSize);
      while (size > min && label.scrollWidth > label.clientWidth) label.style.fontSize = (size -= .5) + 'px';
      if (label.scrollWidth > label.clientWidth) label.style.cssText += 'white-space:normal;line-height:1.1';
    }
  });
})();
