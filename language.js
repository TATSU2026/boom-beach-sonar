(() => {
  'use strict';
  const { keys, packs, names } = window.sonarLanguages;
  const indices = new Map(keys.map((key, i) => [key, i]));
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const select = document.getElementById('planner-language');
  const preference = 'boom-beach-sonar-f2-language';
  const url = new URL(location.href);
  function supported(value) {
    if (!value) return null;
    if (/^zh(?:-|$)/i.test(value)) return /hant|tw|hk|mo/i.test(value) ? 'zh-Hant' : 'zh';
    if (/^(no|nb)(-|$)/i.test(value)) return 'nb';
    const base = value.toLowerCase().split('-')[0];
    return Object.hasOwn(names, base) ? base : null;
  }
  let saved;
  try { saved = localStorage.getItem(preference); } catch {}
  let current = supported(url.searchParams.get('lang')) || supported(saved)
    || (navigator.languages || [navigator.language]).map(supported).find(Boolean) || 'zh';
  const lookup = text => current === 'zh' ? text : packs[current][indices.get(text)];
  function translate(text) {
    if(current==='zh') return text;
    const key=text.trim();
    const value=lookup(key);
    if(value!==undefined)return text.replace(key,()=>value);
    if(key.includes('\n'))return text.split('\n').map(translate).join('\n');
    return text;
  }
  function renderText(node) {
    let source = originalText.get(node);
    if (source === undefined) {source = node.data; originalText.set(node,source);}
    const value = translate(source);
    if (value !== node.data) node.data = value;
  }
  function render(node) {
    if (node.nodeType !== 1 && node.nodeType !== 3) return;
    const parent = node.nodeType === 3 ? node.parentElement : node;
    if (!parent || parent.closest('script,style,textarea,#public-messages,.locale-menu,#planner-language')) return;
    if (node.nodeType === 3) { renderText(node); return; }
    if (node.nodeType !== 1) return;
    for (const attr of ['placeholder','aria-label','alt','title']) {
      if (!node.hasAttribute(attr)) continue;
      if (!originalAttributes.has(node)) originalAttributes.set(node,{});
      const originals = originalAttributes.get(node);
      originals[attr] ??= node.getAttribute(attr);
      node.setAttribute(attr,translate(originals[attr]));
    }
    for (const child of node.childNodes) render(child);
  }
  function apply() {
    document.documentElement.lang = current === 'zh' ? 'zh-CN' : current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    select.value = current;
    activeFlag.src = flags[current];
    activeLabel.textContent = names[current];
    for (const button of list.children) button.setAttribute('aria-pressed',String(button.dataset.code===current));
    select.setAttribute('aria-label',lookup('语言'));
    render(document.body);
    render(document.querySelector('title'));
    for (const link of document.querySelectorAll('a[href]')) {
      const target = new URL(link.href,location.href);
      if ((target.origin === "https://tatsu2026.github.io" && /^\/boom-(?:planner|engraving)(?:\/|$)/.test(target.pathname)) || target.origin === location.origin && /\/(?:contact|guestbook|index)\.html$/.test(target.pathname)) {
        target.searchParams.set('lang',current);
        link.href = target.href;
      }
    }
    document.dispatchEvent(new Event('sonar-language-changed'));
  }
  for (const [code,label] of Object.entries(names)) select.add(new Option(label,code));
  const flags = {"zh": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0VFMUMyNScgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTIyLDE4LjUgMjQuNTgsMjYuNDUgMzIuOTQsMjYuNDUgMjYuMTgsMzEuMzYgMjguNzYsMzkuMyAyMiwzNC4zOSAxNS4yNCwzOS4zIDE3LjgyLDMxLjM2IDExLjA2LDI2LjQ1IDE5LjQyLDI2LjQ1eicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J00zNS4xMywxNy4yOCAzNi40OSwxNC43MiAzNC40NywxMi42MyAzNy4zMywxMy4xMyAzOC42OSwxMC41NiAzOS4xLDEzLjQ0IDQxLjk2LDEzLjk0IDM5LjM1LDE1LjIyIDM5Ljc2LDE4LjA5IDM3Ljc0LDE2LjAxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS42NywyNC4xNCA0NC4wNiwyMi40OSA0My4yMywxOS43MSA0NS41NCwyMS40NyA0Ny45MywxOS44MiA0Ni45NiwyMi41NiA0OS4yNywyNC4zMyA0Ni4zNywyNC4yNiA0NS40LDI3IDQ0LjU3LDI0LjIxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS41OSwzNC4xNyA0NC40OCwzMy44NiA0NS4wOCwzMS4wMiA0Ni4yNiwzMy42OCA0OS4xNSwzMy4zNyA0Ni45OSwzNS4zMiA0OC4xOCwzNy45NyA0NS42NiwzNi41MiA0My41LDM4LjQ2IDQ0LjEsMzUuNjJ6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTM0Ljk5LDQxLjM3IDM3LjY2LDQyLjUxIDM5LjU3LDQwLjMyIDM5LjMxLDQzLjIyIDQxLjk4LDQ0LjM2IDM5LjE1LDQ1LjAxIDM4Ljg5LDQ3LjkgMzcuNCw0NS40IDM0LjU2LDQ2LjA1IDM2LjQ4LDQzLjg2eicvPjwvc3ZnPg==", "zh-Hant": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0VFMUMyNScgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTIyLDE4LjUgMjQuNTgsMjYuNDUgMzIuOTQsMjYuNDUgMjYuMTgsMzEuMzYgMjguNzYsMzkuMyAyMiwzNC4zOSAxNS4yNCwzOS4zIDE3LjgyLDMxLjM2IDExLjA2LDI2LjQ1IDE5LjQyLDI2LjQ1eicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J00zNS4xMywxNy4yOCAzNi40OSwxNC43MiAzNC40NywxMi42MyAzNy4zMywxMy4xMyAzOC42OSwxMC41NiAzOS4xLDEzLjQ0IDQxLjk2LDEzLjk0IDM5LjM1LDE1LjIyIDM5Ljc2LDE4LjA5IDM3Ljc0LDE2LjAxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS42NywyNC4xNCA0NC4wNiwyMi40OSA0My4yMywxOS43MSA0NS41NCwyMS40NyA0Ny45MywxOS44MiA0Ni45NiwyMi41NiA0OS4yNywyNC4zMyA0Ni4zNywyNC4yNiA0NS40LDI3IDQ0LjU3LDI0LjIxeicvPjxwYXRoIGZpbGw9JyNGRjAnIGQ9J000MS41OSwzNC4xNyA0NC40OCwzMy44NiA0NS4wOCwzMS4wMiA0Ni4yNiwzMy42OCA0OS4xNSwzMy4zNyA0Ni45OSwzNS4zMiA0OC4xOCwzNy45NyA0NS42NiwzNi41MiA0My41LDM4LjQ2IDQ0LjEsMzUuNjJ6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTM0Ljk5LDQxLjM3IDM3LjY2LDQyLjUxIDM5LjU3LDQwLjMyIDM5LjMxLDQzLjIyIDQxLjk4LDQ0LjM2IDM5LjE1LDQ1LjAxIDM4Ljg5LDQ3LjkgMzcuNCw0NS40IDM0LjU2LDQ2LjA1IDM2LjQ4LDQzLjg2eicvPjwvc3ZnPg==", "en": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PGNsaXBQYXRoIGlkPSdhJz48cGF0aCBkPSdNMzAgMzBoMzB2MzB6djMwSDB6SDBWMHpWMGgzMHonLz48L2NsaXBQYXRoPjxwYXRoIGZpbGw9JyMwMTIxNjknIGQ9J00wIDBoNjB2NjBoLTYweicvPjxwYXRoIHN0cm9rZT0nI2ZmZicgc3Ryb2tlLXdpZHRoPScxMScgZD0nTTAgMGw2MCA2ME02MCAwTDAgNjAnLz48cGF0aCBzdHJva2U9JyNDODEwMkUnIHN0cm9rZS13aWR0aD0nNycgY2xpcC1wYXRoPSd1cmwoI2EpJyBkPSdNMCAwbDYwIDYwTTYwIDBMMCA2MCcvPjxwYXRoIHN0cm9rZT0nI2ZmZicgc3Ryb2tlLXdpZHRoPScxOScgZD0nTTMwIDB2NjBNMCAzMGg2MCcvPjxwYXRoIHN0cm9rZT0nI0M4MTAyRScgc3Ryb2tlLXdpZHRoPScxMScgZD0nTTMwIDB2NjBNMCAzMGg2MCcvPjwvc3ZnPg==", "ja": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGNpcmNsZSBjeD0nMzAnIGN5PSczMCcgcj0nMTUuNScgZmlsbD0nI0JDMDAyRCcvPjwvc3ZnPg==", "de": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwMCcgZD0nTTAgMGg2MHYyMGgtNjB6Jy8+PHBhdGggZmlsbD0nI0QwMCcgZD0nTTAgMjBoNjB2MjBoLTYweicvPjxwYXRoIGZpbGw9JyNGRkNFMDAnIGQ9J00wIDQwaDYwdjIwaC02MHonLz48L3N2Zz4=", "fr": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwNTVBNCcgZD0nTTAgMGgyMHY2MGgtMjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTIwIDBoMjB2NjBoLTIweicvPjxwYXRoIGZpbGw9JyNFRjQxMzUnIGQ9J000MCAwaDIwdjYwaC0yMHonLz48L3N2Zz4=", "it": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwOTI0NicgZD0nTTAgMGgyMHY2MGgtMjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTIwIDBoMjB2NjBoLTIweicvPjxwYXRoIGZpbGw9JyNDRTJCMzcnIGQ9J000MCAwaDIwdjYwaC0yMHonLz48L3N2Zz4=", "nl": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0FFMUMyOCcgZD0nTTAgMGg2MHYyMGgtNjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMjBoNjB2MjBoLTYweicvPjxwYXRoIGZpbGw9JyMyMTQ2OEInIGQ9J00wIDQwaDYwdjIwaC02MHonLz48L3N2Zz4=", "ru": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHYyMGgtNjB6Jy8+PHBhdGggZmlsbD0nIzAwMzlBNicgZD0nTTAgMjBoNjB2MjBoLTYweicvPjxwYXRoIGZpbGw9JyNENTJCMUUnIGQ9J00wIDQwaDYwdjIwaC02MHonLz48L3N2Zz4=", "id": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0U3MDAxMScgZD0nTTAgMGg2MHYzMGgtNjB6Jy8+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMzBoNjB2MzBoLTYweicvPjwvc3ZnPg==", "th": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0E1MTkzMScgZD0nTTAgMGg2MHYxMGgtNjB6Jy8+PHBhdGggZmlsbD0nI0Y0RjVGOCcgZD0nTTAgMTBoNjB2MTBoLTYweicvPjxwYXRoIGZpbGw9JyMyRDJBNEEnIGQ9J00wIDIwaDYwdjEwaC02MHonLz48cGF0aCBmaWxsPScjMkQyQTRBJyBkPSdNMCAzMGg2MHYxMGgtNjB6Jy8+PHBhdGggZmlsbD0nI0Y0RjVGOCcgZD0nTTAgNDBoNjB2MTBoLTYweicvPjxwYXRoIGZpbGw9JyNBNTE5MzEnIGQ9J00wIDUwaDYwdjEwaC02MHonLz48L3N2Zz4=", "vi": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0RBMjUxRCcgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0ZGMCcgZD0nTTMwLDEzLjUgMzQuMDQsMjUuOTQgNDcuMTIsMjUuOTQgMzYuNTQsMzMuNjIgNDAuNTgsNDYuMDYgMzAsMzguMzggMTkuNDIsNDYuMDYgMjMuNDYsMzMuNjIgMTIuODgsMjUuOTQgMjUuOTYsMjUuOTR6Jy8+PC9zdmc+", "fi": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggc3Ryb2tlPScjMDAzNTgwJyBzdHJva2Utd2lkdGg9JzE1JyBkPSdNMjMgMHY2ME0wIDMwaDYwJy8+PC9zdmc+", "nb": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0JBMEMyRicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggc3Ryb2tlPScjZmZmJyBzdHJva2Utd2lkdGg9JzE2JyBkPSdNMjMgMHY2ME0wIDMwaDYwJy8+PHBhdGggc3Ryb2tlPScjMDAyMDVCJyBzdHJva2Utd2lkdGg9JzgnIGQ9J00yMyAwdjYwTTAgMzBoNjAnLz48L3N2Zz4=", "tr": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0UzMEExNycgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGNpcmNsZSBjeD0nMjUnIGN5PSczMCcgcj0nMTQuNScgZmlsbD0nI2ZmZicvPjxjaXJjbGUgY3g9JzI4LjgnIGN5PSczMCcgcj0nMTEuNicgZmlsbD0nI0UzMEExNycvPjxwYXRoIGZpbGw9JyNmZmYnIGQ9J00zNC42LDMwIDM5LjcxLDI4LjM0IDM5LjcxLDIyLjk2IDQyLjg3LDI3LjMxIDQ3Ljk5LDI1LjY1IDQ0LjgzLDMwIDQ3Ljk5LDM0LjM1IDQyLjg3LDMyLjY5IDM5LjcxLDM3LjA0IDM5LjcxLDMxLjY2eicvPjwvc3ZnPg==", "es": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0FBMTUxQicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0YxQkYwMCcgZD0nTTAgMTVoNjB2MzBoLTYweicvPjxwYXRoIGZpbGw9JyNDOUM5QzknIGQ9J00xMiAyNWgyLjZ2MTRIMTJ6TTI5LjQgMjVIMzJ2MTRoLTIuNnonLz48cGF0aCBmaWxsPScjQUExNTFCJyBkPSdNMTEuNCAzMGgzLjh2MmgtMy44ek0yOC44IDMwaDMuOHYyaC0zLjh6TTE3LjQgMjMuNmwtMS00LjIgMi44IDEuNkwyMiAxOGwyLjggMyAyLjgtMS42LTEgNC4yeicvPjxwYXRoIGZpbGw9JyNBQTE1MUInIGQ9J00xNi41IDI0LjZIMjJ2Ny4yaC01LjV6Jy8+PHBhdGggZmlsbD0nI0VGRUZFRicgZD0nTTIyIDI0LjZoNS41djcuMkgyMnonLz48cGF0aCBmaWxsPScjRjFCRjAwJyBzdHJva2U9JyNBQTE1MUInIHN0cm9rZS13aWR0aD0nLjknIGQ9J00xNyAzMS44aDV2OC42Yy0zLS40LTUtMi01LTQuNnonLz48cGF0aCBmaWxsPScjQUExNTFCJyBkPSdNMjIgMzEuOGg1LjV2NGMwIDIuNi0yLjUgNC4yMDAtNS41IDQuNjAweicvPjxjaXJjbGUgY3g9JzIyJyBjeT0nMzEuODAwJyByPScxLjcwMCcgZmlsbD0nIzAwMzlBNicvPjwvc3ZnPg==", "pt": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI0RBMjkxQycgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nIzA0NkEzOCcgZD0nTTAgMGgyM3Y2MGgtMjN6Jy8+PGNpcmNsZSBjeD0nMjMnIGN5PSczMCcgcj0nMTEuNTAwJyBmaWxsPSdub25lJyBzdHJva2U9JyNGRkU5MDAnIHN0cm9rZS13aWR0aD0nMi42MDAnLz48cGF0aCBmaWxsPSdub25lJyBzdHJva2U9JyNGRkU5MDAnIHN0cm9rZS13aWR0aD0nMS42MDAnIGQ9J00xMiAzMGgyMk0xNSAyMS44MDBsMTYgMTYuNDAwTTMxIDIxLjgwMEwxNSAzOC4yMDAnLz48cGF0aCBmaWxsPScjREEyOTFDJyBzdHJva2U9JyNmZmYnIHN0cm9rZS13aWR0aD0nMS4yMDAnIGQ9J00xNi40MDAgMjIuNjAwaDEzLjIwMHY4LjgwMGE2LjYwMCA2LjYwMCAwIDAgMS0xMy4yMDAgMHonLz48cGF0aCBmaWxsPScjZmZmJyBkPSdNMTkuMjAwIDI1LjIwMGg3LjYwMHY2YTMuODAwIDMuODAwIDAgMCAxLTcuNjAwIDB6Jy8+PHBhdGggZmlsbD0nIzAwMzM5OScgZD0nTTIyIDI2LjIwMGgydjJoLTJ6TTIyIDI5LjIwMGgydjJoLTJ6TTIyIDMyLjIwMGgydjEuODAwaC0yek0xOS45MDAgMjkuMjAwaDEuNTAwdjJoLTEuNTAwek0yNC42MDAgMjkuMjAwaDEuNTAwdjJoLTEuNTAweicvPjwvc3ZnPg==", "ms": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PHBhdGggZmlsbD0nI0NDMDAwMScgZD0nTTAgMGg2MHY0LjI5aC02MHonLz48cGF0aCBmaWxsPScjQ0MwMDAxJyBkPSdNMCA4LjU3aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDE3LjE0aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDI1LjcxaDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDM0LjI5aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDQyLjg2aDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyNDQzAwMDEnIGQ9J00wIDUxLjQzaDYwdjQuMjloLTYweicvPjxwYXRoIGZpbGw9JyMwMTAwNjYnIGQ9J00wIDBoMzR2MzQuMjloLTM0eicvPjxjaXJjbGUgY3g9JzE3JyBjeT0nMjAnIHI9JzguNTAwJyBmaWxsPScjRkMwJy8+PGNpcmNsZSBjeD0nMTkuNjAwJyBjeT0nMjAnIHI9JzcuMjAwJyBmaWxsPScjMDEwMDY2Jy8+PHBhdGggZmlsbD0nI0ZDMCcgZD0nTTI0LjQsMTQgMjUuMTMsMTYuNzggMjcsMTQuNTkgMjYuNDYsMTcuNDIgMjkuMDksMTYuMjYgMjcuMzcsMTguNTcgMzAuMjUsMTguNjYgMjcuNywyMCAzMC4yNSwyMS4zNCAyNy4zNywyMS40MyAyOS4wOSwyMy43NCAyNi40NiwyMi41OCAyNywyNS40MSAyNS4xMywyMy4yMiAyNC40LDI2IDIzLjY3LDIzLjIyIDIxLjgsMjUuNDEgMjIuMzQsMjIuNTggMTkuNzEsMjMuNzQgMjEuNDMsMjEuNDMgMTguNTUsMjEuMzQgMjEuMSwyMCAxOC41NSwxOC42NiAyMS40MywxOC41NyAxOS43MSwxNi4yNiAyMi4zNCwxNy40MiAyMS44LDE0LjU5IDIzLjY3LDE2Ljc4eicvPjwvc3ZnPg==", "ko": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nI2ZmZicgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGcgdHJhbnNmb3JtPSd0cmFuc2xhdGUoMzAgMzApJz48ZyB0cmFuc2Zvcm09J3JvdGF0ZSgzMy42OTApJz48Y2lyY2xlIHI9JzEyJyBmaWxsPScjMEY2NENEJy8+PHBhdGggZmlsbD0nI0NEMkUzQScgZD0nTS0xMiAwQTEyIDEyIDAgMCAxIDEyIDBBNiA2IDAgMCAwIDAgMEE2IDYgMCAwIDEtMTIgMHonLz48cGF0aCBzdHJva2U9JyMwMDAnIHN0cm9rZS13aWR0aD0nMi4yMDAnIGQ9J00tMjMuOCAtNi4yMDB2MTIuNDAwTS0yMC41IC02LjIwMHYxMi40MDBNLTE3LjIgLTYuMjAwdjEyLjQwME0xNy4yIC02LjIwMHY1LjYwME0xNy4yIC42MDB2NS42MDBNMjAuNSAtNi4yMDB2NS42MDBNMjAuNSAuNjAwdjUuNjAwTTIzLjggLTYuMjAwdjUuNjAwTTIzLjggLjYwMHY1LjYwMCcvPjwvZz48cGF0aCB0cmFuc2Zvcm09J3JvdGF0ZSgtMzMuNjkwKScgc3Ryb2tlPScjMDAwJyBzdHJva2Utd2lkdGg9JzIuMjAwJyBkPSdNLTIzLjggLTYuMjAwdjEyLjQwME0tMjAuNSAtNi4yMDB2NS42MDBNLTIwLjUgLjYwMHY1LjYwME0tMTcuMiAtNi4yMDB2MTIuNDAwTTE3LjIgLTYuMjAwdjUuNjAwTTE3LjIgLjYwMHY1LjYwME0yMC41IC02LjIwMHYxMi40MDBNMjMuOCAtNi4yMDB2NS42MDBNMjMuOCAuNjAwdjUuNjAwJy8+PC9nPjwvc3ZnPg==", "ar": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2MCA2MCc+PHBhdGggZmlsbD0nIzAwNTQzMCcgZD0nTTAgMGg2MHY2MGgtNjB6Jy8+PGltYWdlIHg9JzEnIHk9JzEwLjgwMCcgd2lkdGg9JzU4JyBoZWlnaHQ9JzM4LjQwMCcgaHJlZj0nZGF0YTppbWFnZS9wbmc7YmFzZTY0LGlWQk9SdzBLR2dvQUFBQU5TVWhFVWdBQUFGQUFBQUExQ0FNQUFBRGg5cHgyQUFBQVZGQk1WRVVBVkRBZWFFaDJvNCtLc0o4T1hUczVlbDRJV1RaK3FaWkFmMlFXWWtGTGhteFhqbmNuYms5dG5ZZ3ZjMVpGZ21oZ2xINVFpbkcvMU11eHk3K2p3YlNZdXF5UnRhWURWak9Fclp2ZzZ1YlQ0ZHY3L1B3aHNCSnZBQUFCblVsRVFWUVlHZTNCU1c3ZE1CQUZ3TWV4Mlp4SGlmcSsvejJETExJekVEcklVbFY0dlY2dmN6WWkzaUpxTmd4ak5XZStHOHF3UW1ZaG80MmFyWkJSNDVocE5kYVo5dlowZTUrcVMyNUliOFJrUjVyYURKT0hLQmRPYWNNRGhsSlpKaGhRaVlKd21YNUR4VWdJUnUrTmpTaHh5c0JYV0NtYkVxbG9GYTBaS0s0cVVHYVZuY3R4Z3F3bW5ESXN5UmY1V2VzbXBmTFllL1VScXljU3VLcXB4ZlpLMjE0NGRYZGZSNExyQXVTQ0NFM2NSbHVqemFma1MyZ3A3Ulc2ZFJkTzJWNGx4TXpiSkRKWktqUFltN2llS05ldExBaFFtSUV2SE11U2VhL25xZXFoN2wxVkp1ZmR5ZGR3cGN6VW9ycjNpaGRPNWVSbDAyNUwxZ3NSbURtMVpXN2JnaThVUENGS2xqdzNUb21rQzJ4eTFTT0I3blpoOXQ0L1gwK3JPbGtlVmdkYjJVdWNjbTNRbkdGbHhRMmxUeTFKaTc0Y0VFb0RiWEpWQnd1UFV6eGt5ZW9Ta0xyMXlhYTNQQzdHblJBK3RtaFhxRlFqbHNBeDF3Y3hBZ3NmOUhoR0RGYXNUMnM1K2JLU2tSb2l5S1R4VXc1L1dBQWk0cmNJdG5pOVhuOWpBLzVOcGUrcER4RjUvQnk3N3owMDFkY1gvaDhQQVdId2VyMWVQL0lMTDNrWURpbmZkeDhBQUFBQVNVVk9SSzVDWUlJPScvPjwvc3ZnPg=="};
  const menu = document.createElement('details');
  menu.className = 'locale-menu';
  const trigger = document.createElement('summary');
  const activeFlag = document.createElement('img');
  activeFlag.alt = '';
  const activeLabel = document.createElement('span');
  trigger.append(activeFlag,activeLabel);
  const list = document.createElement('section');
  menu.append(trigger,list);
  select.hidden = true;
  select.after(menu);
  for (const [code,label] of Object.entries(names)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.code = code;
    const flag = document.createElement('img');
    flag.alt = '';
    flag.src = flags[code];
    button.append(flag,label);
    button.onclick = () => {select.value=code;select.onchange();menu.open=false;trigger.focus();};
    list.append(button);
  }
  menu.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;trigger.focus();}});
  document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false;});
  window.sonarLocale = {translate,get language(){return current;}};
  select.onchange = () => {
    current = select.value;
    try {localStorage.setItem(preference,current);} catch {}
    try {const next=new URL(location.href);next.searchParams.set('lang',current);history.replaceState(null,'',next);} catch {}
    apply();
  };
  apply();
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) render(node);
  }).observe(document.body,{subtree:true,childList:true});
})();

