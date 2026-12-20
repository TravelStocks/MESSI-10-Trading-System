(() => {
  const review = document.getElementById('week-1211');
  if (!review) return;
  const source = review.querySelector('a').href.split('#')[0];

  // Keep each weekly observation next to its original evidence.
  function lesson(title, takeaway, notes, links) {
    const row = document.createElement('details');
    const heading = document.createElement('summary');
    const label = document.createElement('strong');
    label.textContent = title;
    heading.append(label, document.createTextNode(takeaway));
    row.append(heading);
    for (const [topic, text] of notes) {
      const line = document.createElement('p');
      const key = document.createElement('b');
      key.textContent = topic + '。';
      line.append(key, document.createTextNode(text));
      row.append(line);
    }
    const refs = document.createElement('div');
    for (const [id, name] of Object.entries(links)) {
      const link = document.createElement('a');
      link.href = source + '#' + id;
      link.textContent = name + ' ↗';
      link.target = '_blank';
      link.rel = 'noopener';
      refs.append(link);
    }
    row.append(refs);
    review.append(row);
  }

  lesson('龙头与核心', '先动、带动、回落扛得住，缺一项就别把跟随当领涨。', [
    ['周二看先后', '常山先翻红，华胜天成接力，拓维随后加速。我认可拓维的修复机会，但过去是核心，不等于今天仍能带动回流。按现行规则，越后期越只做龙头，其他前排的跟涨不再作为接回理由。'],
    ['周三该卖的拓维', '开盘五分钟内最高到 +3.15%，09:35 已回到 +1.27%。经过 +2% 不等于收稳。龙头没带出外溢，拓维自己又转弱，我该按一次修复的计划退出，不等轮到它。'],
    ['周三不该急着接的长虹', '13:00 我把低位横盘当成了企稳。我的核心低吸先看五日线，线下不新买；线上也要等低谷后有力回拉、再探不破、重新向上。不提前挂单接下跌，更不把跌停当便宜。']
  ], {'initiative':'五股强弱对照','wed-review':'拓维与长虹','lessons':'三点反思'});

  lesson('对流与卖点', '前期急拉看接力，中后段缩量急拉看高抛。分歧低吸，回流减仓。', [
    ['先看阶段', '前期看前排能否带动容量、弹性和低位跟随，回踩有承接才观察。中后段场外资金畏高，场内获利盘与解套盘都想卖。后排冲板、前排不再加强，先看减仓；炸板后前排也转弱，再处理余仓。'],
    ['再看分时断线', '证通、长虹和常山都卖早过。上冲停顿，回落后再拉不过前高，承接也变弱，才是我说的断线。可卖数量允许才分批。止损和退潮不等反弹；卖证通和买常山、卖出和接回，分别判断。'],
    ['两边都看，不来回追', '12/10 按五分钟收盘，常山 10:45 先见低，科创 50 到 10:55 才见高。轮动还在，先杀就等龙头自己企稳，先修复就看跟随。相对昨收上下 2% 至 3% 只是提醒，不是挂单价。两边一起弱就停接。'],
    ['别把模拟当成交', '周四常山只有加仓，没有完成日内 T。模拟里预留现金和按实际底仓起算，证通相对持有的结果相反。先核可卖底仓、现金与 T+1，不为凑差价勉强接回。']
  ], {'counterflow':'十分钟错位','signals':'两次卖点','rotation':'高位缠打','rotation-focus':'轮动对照','backtest':'模拟与持有'});

  lesson('旧龙与二波', '新预期出现就回看旧龙，区分企稳反抽、平台突破和二波确认。', [
    ['先画临界点', '读《香象渡河》390 页，我先标企稳低点、平台上沿和前高，再问新事件改变了什么、谁主动带队。常山首板转强，次日才过线。东方海洋 11/20 企稳反抽，12/07 收盘突破平台，是两个观察点。'],
    ['分开算胜率和盈亏比', '机器人有新消息，我小仓试了克来机电的反抽，东方海洋只是对照。预想亏 5%、赚 10% 只是情景，没有保证。反抽没带动板块，不升级为二波主仓。'],
    ['断板后另立预案', '北纬科技次日反包，华东重机调整后再反包。反包可以是趋势阳线，次日还看主动性，弱开无承接也要记。按手册的龙头二波模式，同日破前高、涨幅至少 5%、尾盘确认缺一不可。金健米业、九阳股份这类独立抱团另看，不套二波条件。']
  ], {'turning-point':'常山首板','book-cases':'八个读书案例','dongfang-turns':'东方海洋两处拐点','kelai-review':'克来对照','reclaim':'两种反包'});

  lesson('盯盘与执行', '卖出前先说理由，写清可卖数量、首笔与余仓各自的退出条件。', [
    ['后半程的一减三看', '临近异动又明显流出，冲高先减。再看三类线索：爆量横住后水下缩量有承接；高低切时仍有异动空间且竞价转强；龙头稳住后低位换手、封单增强。只用于筛选。'],
    ['四段盯盘', '09:30–10:00、11:00–11:30、13:00–13:30、14:30–15:00，尾盘至少留 15 分钟。对照情绪与量能、题材梯队、对流盘、龙头与前排。记录急拉的量和谁比、另一边是否转向、龙头回试守在哪里。'],
    ['改仓先记依据', '收盘仓位不能解释盘中为什么改计划。先查风险预算和当周累计亏损，达到 5% 按手册暂停常规试错和计划外新开仓。退潮不接，原有更严限制优先。案例不新增仓位额度。']
  ], {'daily-lessons':'每日复盘','daily-knowledge':'三条知识笔记','kiss':'下周训练'});
})();
