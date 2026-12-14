const $ = (id) => document.getElementById(id);
const say = (id, text) => {
  const el = $(id);
  if (el) el.textContent = text;
};

/* ---------- Navigation & Dropdown Menus ---------- */
(() => {
  const nav = $('main-nav');
  const toggle = document.querySelector('.menu-toggle');
  const dropdownItems = [...document.querySelectorAll('.nav-item.has-dropdown')];

  const closeAllDropdowns = (except = null) => {
    for (const item of dropdownItems) {
      if (item === except) continue;
      item.classList.remove('open');
      const btn = item.querySelector('.nav-trigger');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  };

  for (const item of dropdownItems) {
    const trigger = item.querySelector('.nav-trigger');
    if (!trigger) continue;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !item.classList.contains('open');
      closeAllDropdowns(item);
      item.classList.toggle('open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  }

  if (toggle && nav) {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-header')) {
      closeAllDropdowns();
      if (nav && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      if (nav && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
    }
  });
})();

/* ---------- Server Status Page ---------- */
if ($('check')) {
  let seq = 0;
  $('check').onclick = async () => {
    const n = ++seq;
    const h = $('host').value.trim();
    if (!h) {
      say('status', '請輸入位址');
      return;
    }
    say('status', '查詢中…');
    try {
      const r = await fetch(
        'https://api.mcstatus.io/v2/status/java/' + encodeURIComponent(h),
        { signal: AbortSignal.timeout(12000) }
      );
      if (!r.ok) throw new Error('HTTP error');
      const d = await r.json();
      if (n === seq) {
        say(
          'status',
          d.online
            ? `在線：${d.players?.online ?? '未知'} / ${d.players?.max ?? '未知'} 人`
            : '伺服器離線或無法連線'
        );
      }
    } catch (e) {
      if (n === seq) say('status', '查詢失敗，請確認網路或稍後重試。');
    }
  };

  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('host').value.trim());
      say('status', '已複製 IP');
    } catch (e) {
      $('host').select();
      say('status', '請手動複製選取的位址');
    }
  };
}

/* ---------- Beginner Guide & Crafting Recipes ---------- */
const recipes = [
  { name: '木板', formula: '原木 × 1 → 木板 × 4', cat: 'basic', label: '基礎工具' },
  { name: '工作台', formula: '木板 × 4 → 工作台 × 1', cat: 'facility', label: '功能方塊' },
  { name: '木棒', formula: '木板 × 2 → 木棒 × 4', cat: 'basic', label: '基礎工具' },
  { name: '木鎬', formula: '木板 × 3、木棒 × 2', cat: 'basic', label: '基礎工具' },
  { name: '石鎬', formula: '鵝卵石 × 3、木棒 × 2', cat: 'basic', label: '基礎工具' },
  { name: '鐵鎬', formula: '鐵錠 × 3、木棒 × 2（可開採鑽石與紅石）', cat: 'basic', label: '基礎工具' },
  { name: '鑽石鎬', formula: '鑽石 × 3、木棒 × 2（可開採黑曜石）', cat: 'adventure', label: '冒險裝備' },
  { name: '盾牌', formula: '木板 × 6、鐵錠 × 1（格擋近戰與箭矢）', cat: 'adventure', label: '冒險裝備' },
  { name: '熔爐', formula: '鵝卵石 × 8', cat: 'facility', label: '功能方塊' },
  { name: '火把', formula: '煤炭或木炭 × 1、木棒 × 1 → 火把 × 4', cat: 'basic', label: '基礎工具' },
  { name: '箱子', formula: '木板 × 8', cat: 'facility', label: '功能方塊' },
  { name: '床', formula: '羊毛 × 3、木板 × 3（設定重生點與跳過夜晚）', cat: 'facility', label: '功能方塊' },
  { name: '附魔台', formula: '書 × 1、鑽石 × 2、黑曜石 × 4', cat: 'adventure', label: '冒險裝備' },
  { name: '釀造台', formula: '烈焰棒 × 1、鵝卵石 × 3', cat: 'adventure', label: '冒險裝備' },
  { name: '終界箱', formula: '黑曜石 × 8、終界之眼 × 1（跨距離共用儲物）', cat: 'adventure', label: '冒險裝備' },
  { name: '漏斗', formula: '鐵錠 × 5、箱子 × 1（自動傳輸物品）', cat: 'redstone', label: '紅石機關' },
  { name: '活塞', formula: '木板 × 3、鵝卵石 × 4、鐵錠 × 1、紅石粉 × 1', cat: 'redstone', label: '紅石機關' },
  { name: '紅石中繼器', formula: '紅石火把 × 2、紅石粉 × 1、石頭 × 3', cat: 'redstone', label: '紅石機關' },
  { name: '偵測器', formula: '鵝卵石 × 6、紅石粉 × 2、地獄石英 × 1', cat: 'redstone', label: '紅石機關' }
];

if ($('items')) {
  let activeCat = 'all';
  const catButtons = [...document.querySelectorAll('#guide-categories .tab-btn')];

  const renderRecipes = () => {
    const q = $('search').value.trim().toLowerCase();
    const list = recipes.filter((item) => {
      const catOk = activeCat === 'all' || item.cat === activeCat;
      const textOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.formula.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q);
      return catOk && textOk;
    });

    $('items').replaceChildren();
    for (const item of list) {
      const el = document.createElement('article');
      el.className = 'card';
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = item.label;
      const h = document.createElement('h2');
      h.textContent = item.name;
      const t = document.createElement('p');
      t.textContent = item.formula;
      el.append(tag, h, t);
      $('items').append(el);
    }

    if (!$('items').children.length) {
      const empty = document.createElement('p');
      empty.textContent = '找不到符合的物品。';
      $('items').append(empty);
    }
  };

  for (const btn of catButtons) {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      for (const b of catButtons) {
        b.classList.toggle('is-active', b === btn);
      }
      renderRecipes();
    });
  }

  $('search').addEventListener('input', renderRecipes);
  renderRecipes();
}

/* ---------- Other Games Guide Hub ---------- */
if ($('game-tabs')) {
  const tabs = [...document.querySelectorAll('#game-tabs .tab-btn')];
  const panels = [...document.querySelectorAll('.game-panel')];
  const searchInput = $('game-search');
  const emptyBox = $('game-empty');
  const dropdownLinks = [...document.querySelectorAll('.dropdown-menu a[href*="other-games.html"]')];

  const validGames = new Set(['all', 'terraria', 'stardew', 'palworld', 'hollowknight']);
  const params = new URLSearchParams(window.location.search);
  const initialGame = params.get('game');
  let activeGame = validGames.has(initialGame) ? initialGame : 'all';

  const applyFilter = () => {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    for (const tab of tabs) {
      const isSelected = tab.dataset.game === activeGame;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    }

    for (const link of dropdownLinks) {
      const href = link.getAttribute('href') || '';
      const isMatch =
        (activeGame === 'all' && href === 'other-games.html') ||
        href.endsWith('game=' + activeGame);
      link.classList.toggle('is-active', isMatch);
    }

    for (const panel of panels) {
      const gameMatch = activeGame === 'all' || panel.dataset.game === activeGame;
      const textMatch = !q || panel.textContent.toLowerCase().includes(q);
      const show = gameMatch && textMatch;
      panel.hidden = !show;
      if (show) visibleCount++;
    }

    if (emptyBox) {
      emptyBox.hidden = visibleCount > 0;
    }
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      activeGame = tab.dataset.game || 'all';
      try {
        const nextUrl =
          activeGame === 'all' ? 'other-games.html' : 'other-games.html?game=' + activeGame;
        window.history.replaceState(null, '', nextUrl);
      } catch (e) {
        // Ignore history errors on restricted protocols
      }
      applyFilter();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
  }

  applyFilter();
}

/* ---------- Skin Preview Page ---------- */
if ($('skin')) {
  $('skin').onclick = () => {
    const id = $('uuid').value.trim().replaceAll('-', '');
    $('avatar').hidden = true;
    if (!/^[a-f0-9]{32}$/i.test(id)) {
      say('skinstatus', 'UUID 格式不正確');
      return;
    }
    say('skinstatus', '載入中…');
    $('avatar').onload = () => {
      $('avatar').hidden = false;
      say('skinstatus', '造型預覽（服務可能提供預設造型）');
    };
    $('avatar').onerror = () => say('skinstatus', '載入失敗，請確認 UUID 或稍後重試');
    $('avatar').src = 'https://crafatar.com/renders/body/' + id + '?overlay&scale=6';
  };
}

/* ---------- Forum Page ---------- */
if ($('post')) {
  let posts = [];
  try {
    posts = JSON.parse(localStorage.getItem('mc-posts') || '[]');
    if (!Array.isArray(posts)) posts = [];
  } catch (e) {
    posts = [];
  }

  const renderPosts = () => {
    $('posts').replaceChildren();
    for (const x of posts) {
      const a = document.createElement('article');
      a.className = 'card';
      const h = document.createElement('h2');
      h.textContent = x.nick;
      const t = document.createElement('p');
      t.textContent = x.message;
      a.append(h, t);
      $('posts').append(a);
    }
  };

  renderPosts();

  $('post').onsubmit = (e) => {
    e.preventDefault();
    const nick = $('nick').value.trim();
    const message = $('message').value.trim();
    if (!nick || !message) return;
    posts.unshift({ nick, message });
    try {
      localStorage.setItem('mc-posts', JSON.stringify(posts));
      say('poststatus', '已保存至此瀏覽器');
    } catch (err) {
      say('poststatus', '僅暫時顯示，儲存失敗');
    }
    e.target.reset();
    renderPosts();
  };
}
