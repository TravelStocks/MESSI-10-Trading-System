(() => {
  // Filter the source cells in place. Print and the full view keep every branch.
  function setupComparison(table) {
    const modes = [
      ['all', '全部对照', 0],
      ['rise', '主升连板', 1],
      ['wave', '龙头二波', 2],
      ['group', '抱团龙', 2],
      ['dip', '高抛低吸', 2],
      ['relay', '补涨三板', 3]
    ];
    const headers = table.tHead?.rows[0]?.cells;
    if (headers?.length !== 4 || !table.tBodies.length) return;
    const names = ['', '主线一 · 题材第一波主升二阶段连板龙', '主线二 · 龙头二波 / 抱团龙（趋势） / 高抛低吸', '次要模式 · 补涨三板龙'];
    const cells = [...table.querySelectorAll('tr > :not(:first-child)')];
    const allocation = document.getElementById('mode-allocation');
    allocation?.insertAdjacentHTML('afterbegin', '<h3>模式侧重 <span>不是仓位，也不是交易任务</span></h3>');
    for (const cell of cells) {
      const name = names[cell.cellIndex];
      if (cell.tagName === 'TH') {
        // Keep the original, detailed heading for print.
        const title = document.createElement('span');
        title.className = 'mode-column-title';
        title.textContent = name;
        cell.append(title);
      } else {
        cell.dataset.modeName = name;
      }
    }

    // The weather and stage cells each contain two inline clauses, not paragraphs.
    for (const row of table.tBodies[0].rows) {
      const cell = row.cells[2];
      if (!cell) continue;
      if (['weather', 'stage'].includes(row.dataset.dimension)) {
        const split = [...cell.children].find(el => el.textContent === '高抛低吸：');
        if (!split) continue;
        const first = document.createElement('p');
        const second = document.createElement('p');
        first.dataset.branch = 'wave group';
        second.dataset.branch = 'dip';
        while (cell.firstChild !== split) first.append(cell.firstChild);
        second.append(...cell.childNodes);
        cell.append(first, second);
        continue;
      }
      for (const paragraph of cell.querySelectorAll('p')) {
        const label = paragraph.querySelector('strong');
        if (!label) continue;
        if (label.textContent === '平台突破 / 断板反包：') label.prepend('抱团 · ');
        if (/^(总龙)?二波/.test(label.textContent)) paragraph.dataset.branch = 'wave';
        if (label.textContent.startsWith('抱团')) paragraph.dataset.branch = 'group';
        if (label.textContent.startsWith('高抛低吸')) paragraph.dataset.branch = 'dip';
      }
    }
    const branches = [...table.querySelectorAll('[data-branch]')];
    const controls = document.createElement('div');
    controls.className = 'mode-filter';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', '按模式查阅');
    table.before(controls);
    const current = document.createElement('span');
    current.className = 'mode-current';
    current.setAttribute('aria-live', 'polite');
    table.caption?.append(current);

    function selectMode([key, label, column]) {
      for (const button of controls.children) {
        button.setAttribute('aria-pressed', String(button.dataset.mode === key));
      }
      table.classList.toggle('mode-single', column !== 0);
      for (const cell of cells) {
        cell.classList.toggle('mode-omit', column !== 0 && cell.cellIndex !== column);
      }
      for (const item of branches) {
        item.classList.toggle('mode-omit', column === 2 && !item.dataset.branch.split(' ').includes(key));
      }
      current.textContent = column ? ' / ' + (column === 2 ? '主线二 · ' + label : names[column]) : '';
    }
    for (const mode of modes) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.mode = mode[0];
      button.textContent = mode[1];
      button.addEventListener('click', () => selectMode(mode));
      controls.append(button);
    }
    selectMode(modes[0]);
  }
  const comparison = document.querySelector('#mode-comparison table.mode-comparison');
  if (comparison) setupComparison(comparison);

  const guide = document.getElementById('cycle-guide');
  if (!guide) return;

  function chart(file, alt, caption) {
    return `<figure>
      <picture>
        <source media="(max-width: 850px)" srcset="./assets/images/${file}-mobile.svg">
        <img src="./assets/images/${file}-wide.svg" alt="${alt}">
      </picture>
      <figcaption>${caption}</figcaption>
    </figure>`;
  }

  const minfaChart = chart('minfa-cycle',
    '光伏题材与闽发铝业逐日对照：五板回封未成交，六板竞价买入，七板上午分批卖清，断板日另笔试错。',
    '上排看光伏，下排看闽发。板数下方是当日成交额（亿元）；红框标记操作日，蓝点是收盘价，不是成交价。光伏未单列不等于零涨停。');

  const largeSignal = '龙头连续至少两天一字';
  const smallSignal = '龙头通常只有<b>一天</b>一字加速，连续一字一般<b>不超过两天</b>。题材较强或分歧迅速修复时，龙头更容易走出 <b style="white-space: nowrap">T 字板</b>。';
  const boards = ['二板', '三板', '四板', '五板', '六板'];
  const leaders = [
    ['大业股份', '大主线', '机器人', '换手', '一字', '一字', '回封', '午后封板'],
    ['克来机电', '大主线', '机器人', '一字', '一字', '一字', '回封', '午后封板'],
    ['常山北明', '大主线', '华为/算力', '一字', '一字', '一字', '一字', '回封'],
    ['传智教育', '中主线', 'AI应用', '换手', '一字', '秒封', '回封', '一字'],
    ['闽发铝业', '小主线', '光伏', '换手', '换手', '一字', '回封', '回封'],
  ];
  const place = document.getElementById('wv-place');
  const phases = document.querySelector('#mainline-rhythm > ol');
  const exitReview = 'https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/2026-12-14_2026-12-18/#exit-clock';
  phases?.querySelector('li:last-child strong')?.insertAdjacentHTML('afterend',
    `<a href="${exitReview}" target="_blank" rel="noopener">第 35 周 · 常山退潮时间线 ↗</a>`);
  place?.querySelector('.wv-lead')?.insertAdjacentHTML('afterend', `
    <div id="wv-strength" aria-labelledby="wv-strength-title">
      <h4 id="wv-strength-title">题材强度与持续性的信号判断</h4>
      <dl>
        <div><dt>大主线</dt><dd><strong>${largeSignal}</strong>，是判断大主线的重要信号之一。</dd></div>
        <div><dt>中小主线</dt><dd>${smallSignal}</dd></div>
      </dl>
      <p><strong>连续一字看强度，分歧后看持续性。</strong>第二天一字也可能出现在中小主线。再看龙头能否带动前排回流、中位能否晋级、低位有无新助攻。</p>
      <p class="wv-lead">个人复盘经验。T 字板不计入连续一字。只数相邻交易日全天未开板的一字，开板后重新计数。${phases ? '<a href="#theme-strength">对照五只龙头的一字节奏</a>' : ''}</p>
    </div>`);

  const continuation = document.getElementById('mainline-continuation');
  (continuation || document.querySelector('#mainline-rhythm > ol + p'))?.insertAdjacentHTML('afterend', `
    <div id="theme-strength" aria-labelledby="theme-strength-title">
      <h4 id="theme-strength-title">五只龙头的一字节奏</h4>
      <p>连续两天先列为大主线候选，再看分歧后板块能否跟上。</p>
      <table aria-label="五只龙头的主线强度、题材板块与二板至六板走势">
        <thead><tr><th scope="col">龙头</th><th scope="col">主线强度</th><th scope="col">题材板块</th>${boards.map(board => `<th scope="col">${board}</th>`).join('')}</tr></thead>
        <tbody>
          ${leaders.map(([name, grade, theme, ...days]) => `
            <tr>
              <th scope="row">${name}</th><td>${grade}</td><td>${theme}</td>
              ${days.map((day, i) => `<td data-board="${boards[i]}"${day === '一字' ? ' class="locked"' : ''}>${day}</td>`).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
      <p><b>强度看连续天数。</b>大业连续 2 天，克来连续 3 天，常山连续 4 天。传智三板一字，四板秒封、五板 T 字回封，六板再一字属于再加速，不算连续两天。</p>
      <p><b>持续性看分歧后谁还在接力。</b>中位还能晋级、容量和弹性核心回踩有承接、低位有新助攻，才上调持续性预期。闽发四板一字、五板回封，光伏涨停却从 17 家降到 6 家。龙头走强，不等于板块跟上。${place ? '<a href="#wv-strength">地利 · 主线强度判断</a>' : ''}</p>
    </div>
    <aside id="minfa-rhythm" aria-labelledby="minfa-rhythm-title">
      <h4 id="minfa-rhythm-title">小主线对照 · 闽发铝业连板延伸，光伏题材先收缩</h4>
      <p>11 月 5 日到 6 日，光伏强度仍排第一，涨停却从 17 家减到 6 家。闽发从四板一字走到五板放量回封，后来又走了两板。<strong>龙头有承接，不等于板块有第二轮接力。</strong></p>
      <a href="#cycle-panel-3">光伏与闽发逐日对照图及成交时间</a>
      <p><strong>交割对照：</strong>五板排单未成交，六板竞价买入，七板上午分三笔卖清，下午才封板。11 月 11 日再买、13 日卖出，另算一笔。</p>
    </aside>`);

  const topics = [
    ['节奏总图', '先判题材阶段，再看个股能不能做', `
      <p><b>小主线只看龙头，中主线分歧切龙头，大主线从核心转向龙头。</b>板块多只前排重新走强叫回流；龙头炸板下杀、有承接后重新封住才叫回封。</p>
      ${chart('weekly-1211','小、中主线分化看龙头一字。小主线分歧标标准买点、退潮标龙头爆量断板标准卖点；中主线分歧标标准爆量弱转强买点、再分歧标龙头爆量断板标准卖点。大主线：前期启动加高潮，前中期高潮加分化，中期分化、分歧到回流，中后期分歧到回流与分歧延续，后期轮动分歧接回流。核心跌停或出现深水信号，清仓，放弃龙头尾段做 T。','曲线表示题材强弱，红框是操作预案。大主线下方色带标出五个阶段，相邻阶段可共享转折点。天数只作案例参考。')}
      <p><b>判断持续性：</b>启动看指数共振和梯队宽度，分化看中位晋级，分歧看谁能带回前排。对流盘越强，越要辨别谁主动、谁被动，不跟着两边的急拉换仓。</p>`],
    ['大主线', '大主线五阶段 · 8–12 天为案例范围', `
      <p>分化时，龙头仍强，后排先掉队。分歧传到前排后，看回流能否带起梯队。<a href="#mainline-rhythm">对照各阶段的执行预案</a>${continuation ? ' · <a href="#mainline-continuation">回流失效与后期退出</a>' : ''}</p>
      <h4>回封对照 · 大业、克来五板，常山六板</h4>
      <p>龙头仍封一字，只看守住五日线、回踩有承接的主板核心，日内回流还要验证。弹性核心拉回零轴附近转弱就减。</p>
      ${chart('three-leaders','三轮主升逐板相对成交量，红框标出大业、克来五板及常山六板回封','各股自己的断板日成交量记为 100。大业五板为 36.4，克来五板为 87.8。同是回封，换手程度不同。')}
      <dl>
        <dt>大业主升与襄阳补涨</dt><dd>10/19 大业二板启动。20 日一字续强，福莱新材秒板，凡拓数创站回均价；21 日大业仍一字，板块却分化，凡拓冲高转弱看减。22 日大业五板回封，23 日中军稳住，大业深水回拉封六板。26 日爆量断板，襄阳轴承已三板。27 日三只四板竞争，28 日襄阳唯一晋级，29 日断板。30 日大业尾盘转弱，11/02 跌停，停止接回。</dd>
        <dt>机器人第二轮 · 克来机电</dt><dd>11/23 一字二板，看凡拓数创和北纬科技；24 日分化。25 日北纬一字跌停，克来仍一字，板块分歧不等于龙头换手。26 日克来放量回封五板，27 日板块强回流，克来午后封六板。30 日冲高未触板，尾盘确认主升结束。12/01 克来跌停，不把断板当其他核心的买点。</dd>
        <dt>华为算力 · 常山北明</dt><dd>11/26 首板，二至五板连续一字，观察华胜天成、润和软件和同身位拓维。12/03 常山六板回封，拓维掉队；04 日断板。07–10 日没有同样的补涨梯队，回到高位震荡：分歧等龙头有力回拉、再探不破，回流缩量急拉转弱先减。12/11 拓维跌停，常山已卖清。按复盘，12/14 应放弃接回；实际重新买入，属于新开仓，不是底仓做 T。</dd>
      </dl>
      <p><b>先卖后买，分开判断。</b>大分歧传到龙头，等放量承接、主动回封。爆量断板尾盘封不回，按原主升预案退出；后续高位震荡另审，不能自动留仓做 T。</p>`],
    ['中主线', '7–8 天 · 分化筛唯一，分歧切龙头', `
      <p><b>题材分歧是选股窗口，个股回封是执行信号。</b>先比中位晋级和带动性，再核上方龙头。竞争未决不抢跑，一字买不到不追跟风。</p>
      ${chart('chuanzhi','传智教育首板至八板和 AI 应用逐日涨停家数','紫线为 AI 应用收盘涨停家数，不是早盘已知信号。7/29、7/30 为单题材归档补录，缺全市场强度排名。')}
      <dl>
        <dt>传智教育 · 四板分歧，五板回封</dt><dd>首板留候选，二板看晋级，三板一字。四板天融信未晋级，传智 09:30:09 首封后没开，不叫回封。五板炸至 7.88 元，09:32:03 回封 8.81 元，题材二次发酵。六板再一字，板块却从 26 家降至 10 家。七板回流至 20 家，八板两只三板股均未晋级，跟随转弱。8/06 断板。</dd>
        <dt>百花医药 · 一字后换手</dt><dd>首板和五板一字，二板和六板 T 字。盯开板后谁接、谁封，不把隔日分歧当必然。</dd>
        <dt>立新能源 · 没有一字</dt><dd>六连板中四板 T 字，其余为换手板。即使同身位胜出，仍要对照华银电力的地位和板块响应。</dd>
        <dt>华电辽能 · 看实际带动</dt><dd>按三月复盘记录，首板和三板一字，五板看回封，八板后断板。部分日线形态待核，不用连续缩量给中主线下定义。</dd>
      </dl>`],
    ['小主线', '5–6 天 · 闽发铝业走出七板，题材却先收缩', `
      ${minfaChart}
      <p><b>题材强度有限，只做龙头。</b>永臻股份看助攻，不买来替代闽发。身位领先不等于分时先动，板数也不能替代题材持续性。</p>
      <dl>
        <dt>11/02–04 · 先有身位</dt><dd>闽发首板还未归入光伏。次日永臻早盘首板、闽发午后二板，光伏仅两家涨停。第三日扩到六家，才看到梯队。</dd>
        <dt>11/05–06 · 一字到回封</dt><dd>四板一字，光伏 17 家涨停；五板放量回封，光伏只剩 6 家。板块连续两天排名第一，强度值却从 14,744 降至 3,680。回封只说明龙头有人接，不能据此加做后排。</dd>
        <dt>11/09–10 · 个股独立延伸</dt><dd>11/09 竞价买在 5.51 元，尾盘才最终封住。次日 09:59–10:15 分三笔卖清，下午封七板是卖出之后的事。两日闽发已归入其他概念，不能把个股晋级看成光伏二周期。</dd>
        <dt>11/11 · 断板另算一笔</dt><dd>13:02 再买是另一笔试错，11/13 已卖出。断板是收盘结果，不能倒推午后买入时已经确认，也不把这笔并进六板至七板的交易。</dd>
      </dl>`],
    ['二波与补涨', '先问两个问题：连板断了吗？还是原来那只龙头吗？', `
      <dl>
        <dt>没断板 · 再加速</dt><dd>传智教育五板 T 字，题材二次发酵，六板再一字。仍是第一波主升，不套龙头二波规则。</dd>
        <dt>换了带队者 · 补涨</dt><dd>大业断板时襄阳已三板。总龙趋势仍在才看补涨三板龙，二进三先核唯一性，未决不买，错过不追四板。后来五板胜出不倒推三板已有资格。</dd>
        <dt>原龙头 · 次日反包</dt><dd>北纬科技 11/17 断板，次日收 8.92 元，越过断板日高点 8.77 元。17 日已卖清，反包只作观察。</dd>
        <dt>原龙头 · 调整后反包</dt><dd>华东重机 11/19 摸高 8.11 元后断板，20 日调整，23 日收 8.14 元过线。实际 24 日重买，25 日卖清。</dd>
      </dl>
      <p><b>反包不直接算二波。</b>新预期、原龙主动带动、题材未退潮，再按主线二核对同日破前波最高价、较昨收涨幅至少 5%、尾盘确认。断板先处理旧仓，新判断不继承旧仓位。</p>`],
    ['模式与预案', '盘前定环境，开盘对照三向预案', `
      <dl>
        <dt>大主线</dt><dd>前期龙头锁住，看容量、弹性核心回踩。首次大分歧转主线一看龙头回封。确认轮动后，按主线二之三做核心与龙头的高抛低吸，越后期越只做龙头。后期只要有一个公认核心跌停或出现深水信号，就清仓，放弃龙头尾段做 T，不再接回。二周期独立主升另审主线一，补涨另审补涨三板龙。</dd>
        <dt>中小主线</dt><dd>以主线一为主。中位分化筛出唯一龙头，题材分歧时看龙头放量承接、主动回封。竞品未决、回封失败都不做。</dd>
        <dt>没有主线</dt><dd>天时企稳、不在下跌波段且符合模式条件，才用主线二观察老龙平台突破或抱团龙反包。天时地利双弱，空仓。</dd>
      </dl>
      <h4>启动日 · 热启动看竞价，冷启动等盘中</h4>
      <dl>
        <dt>超预期</dt><dd>竞价多只前排强封，开盘仍有跟随，观察大主线容量与弹性核心第一次有承接的回踩。</dd>
        <dt>符合预期</dt><dd>等放量走强和板块呼应，再看回踩分时均价能否站稳。孤立急拉不追。</dd>
        <dt>不及预期</dt><dd>取消竞价热启动。盘中前排重新封板、同题材跟随，才按冷启动重审。没有就放弃。</dd>
      </dl>
      <p><b>DeepSeek 课件：</b>航锦 09:37 封板后才观察互动，对照华为启动日的润和。先核盈亏比、辨识度、成交容量，再看弹性。前排松动、板块不跟或回踩放量下行就放弃。当天没有这笔实盘。</p>`]
  ];

  const tabs = document.createElement('div');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', '主线操作指南');
  guide.append(tabs);
  const panels = [];
  function select(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      tabs.children[i].setAttribute('aria-selected', String(i === index));
      tabs.children[i].tabIndex = i === index ? 0 : -1;
    });
  }
  topics.forEach(([name, title, content], i) => {
    const tab = document.createElement('button');
    const panel = document.createElement('div');
    tab.type = 'button';
    tab.id = 'cycle-tab-' + i;
    tab.textContent = name;
    tab.setAttribute('role', 'tab');
    panel.id = 'cycle-panel-' + i;
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('aria-labelledby', tab.id);
    panel.innerHTML = '<h4>' + title + '</h4>' + content;
    const figure = panel.querySelector('figure');
    if (figure) {
      const evidence = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = ['大中小主线节奏总图', '三只龙头逐板成交量', '传智教育与 AI 应用涨停家数', '闽发铝业与光伏逐日对照'][i];
      figure.replaceWith(evidence);
      evidence.append(summary, figure);
      if (name === '小主线' && new URLSearchParams(location.search).get('cycle') === 'minfa') evidence.open = true;
    }
    tabs.append(tab);
    guide.append(panel);
    panels.push(panel);
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const last = topics.length - 1;
      const next = { Home: 0, End: last, ArrowLeft: i ? i-1 : last, ArrowRight: i === last ? 0 : i+1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs.children[next].focus();
    });
  });
  select(new URLSearchParams(location.search).get('cycle') === 'minfa'
    ? topics.findIndex(([name]) => name === '小主线') : 0);
  function revealTarget() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash || '#' + panel.getAttribute('aria-labelledby') === location.hash);
    if (index === -1) return;
    select(index);
    if (location.hash === '#cycle-panel-3') panels[index].querySelector('details').open = true;
  }
  revealTarget();
  window.addEventListener('hashchange', revealTarget);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#cycle-"]');
    if (link && link.hash === location.hash) revealTarget();
  });
  guide.insertAdjacentHTML('beforeend', '<footer>只作案例复盘。先过天时、地利和周累计亏损 5% 风控，退潮不接。模式侧重不等于仓位。 <a href="#mode-comparison">买卖与仓位对照</a></footer>');
})();
