/* ============================================================
   红楼雅集 experience.js
   知识问答 / 判词寻人 / 性格测试 / 诗词轮换 / 留言校验
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ==========================================================
     一、红楼知识问答
     ========================================================== */
  const QUIZ = [
    {
      q: '《红楼梦》又名下列哪一部书？',
      options: ['《石头记》', '《西厢记》', '《牡丹亭》', '《桃花扇》'],
      answer: 0,
      explain: '《红楼梦》又名《石头记》。小说第一回写女娲补天所遗顽石，故事由此展开；曹雪芹“披阅十载，增删五次”。'
    },
    {
      q: '林黛玉葬花时，所吟的是哪一篇？',
      options: ['《葬花吟》', '《秋窗风雨夕》', '《桃花行》', '《枉凝眉》'],
      answer: 0,
      explain: '《葬花吟》见于第二十七回。黛玉因前夜晴雯误拒开门，次日饯花之期，见落花而感身世，吟成此诗。'
    },
    {
      q: '大观园中，林黛玉的居所是？',
      options: ['潇湘馆', '蘅芜苑', '秋爽斋', '稻香村'],
      answer: 0,
      explain: '潇湘馆以千竿翠竹取胜，黛玉入住其中。蘅芜苑是宝钗、秋爽斋是探春、稻香村是李纨的居所。'
    },
    {
      q: '贾宝玉的通灵宝玉上刻着哪八个字？',
      options: ['不离不弃，芳龄永继', '莫失莫忘，仙寿恒昌', '假作真时真亦假', '花谢花飞花满天'],
      answer: 1,
      explain: '通灵宝玉上刻“莫失莫忘，仙寿恒昌”；宝钗金锁上则是“不离不弃，芳龄永继”，二者恰成一对。'
    },
    {
      q: '下列人物中，不是贾母孙女（含堂孙女）的是？',
      options: ['贾元春', '贾迎春', '贾探春', '史湘云'],
      answer: 3,
      explain: '史湘云是贾母的侄孙女，常来贾府小住。元春、迎春、探春、惜春都是贾府的女儿，合称“四春”。'
    },
    {
      q: '“机关算尽太聪明，反算了卿卿性命”写的是谁？',
      options: ['王熙凤', '薛宝钗', '贾探春', '秦可卿'],
      answer: 0,
      explain: '这是《红楼梦曲·聪明累》中的句子，写王熙凤一生精明强干、机关算尽，最终却误了自身。'
    }
  ];

  const quizBody = $('#quizBody');
  const quizScore = $('#quizScore');
  const quizBar = $('#quizBar');
  let quizIndex = 0;
  let quizCorrect = 0;
  let quizLocked = false;

  function renderQuiz() {
    if (!quizBody) return;
    quizLocked = false;
    const item = QUIZ[quizIndex];
    quizScore.textContent = quizCorrect + ' 分';
    quizBar.style.width = ((quizIndex) / QUIZ.length * 100) + '%';
    quizBody.innerHTML = `
      <p class="quiz-step">第 ${quizIndex + 1} / ${QUIZ.length} 题</p>
      <h4 class="quiz-question">${item.q}</h4>
      <div class="quiz-options" id="quizOptions">
        ${item.options.map((opt, i) => `
          <button class="quiz-option" type="button" data-quiz-opt="${i}">
            <span class="opt-mark">${'ABCD'[i]}</span><span>${opt}</span>
          </button>`).join('')}
      </div>
      <div class="quiz-feedback" id="quizFeedback">选择一个答案，看看解析。</div>
      <div class="card-actions"><button class="btn btn--solid btn--sm" type="button" id="quizNext" disabled>下一题</button></div>
    `;
    $$('[data-quiz-opt]', quizBody).forEach((btn) => {
      btn.addEventListener('click', () => answerQuiz(Number(btn.dataset.quizOpt)));
    });
    $('#quizNext', quizBody).addEventListener('click', nextQuiz);
  }

  function answerQuiz(picked) {
    if (quizLocked) return;
    quizLocked = true;
    const item = QUIZ[quizIndex];
    const buttons = $$('[data-quiz-opt]', quizBody);
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === item.answer) btn.classList.add('is-correct');
      if (i === picked && picked !== item.answer) btn.classList.add('is-wrong');
    });
    const feedback = $('#quizFeedback', quizBody);
    if (picked === item.answer) {
      quizCorrect += 1;
      feedback.className = 'quiz-feedback is-correct';
      feedback.innerHTML = `<strong>答对了。</strong>${item.explain}`;
    } else {
      feedback.className = 'quiz-feedback is-wrong';
      feedback.innerHTML = `<strong>差一点。</strong>正确答案是“${item.options[item.answer]}”。${item.explain}`;
    }
    quizScore.textContent = quizCorrect + ' 分';
    const next = $('#quizNext', quizBody);
    next.disabled = false;
    next.textContent = quizIndex === QUIZ.length - 1 ? '查看结果' : '下一题';
  }

  function nextQuiz() {
    if (quizIndex < QUIZ.length - 1) {
      quizIndex += 1;
      renderQuiz();
      return;
    }
    quizBar.style.width = '100%';
    const words = quizCorrect === QUIZ.length
      ? '六题皆中，可谓熟读红楼。'
      : quizCorrect >= 4
        ? '多数题目都答对了，已是半个红迷。'
        : quizCorrect >= 2
          ? '有几处记得清楚，也有几处可以再翻翻书。'
          : '不妨从第一回重新读起，园门一直开着。';
    quizBody.innerHTML = `
      <div class="quiz-result">
        <span class="result-seal" aria-hidden="true">答</span>
        <h4>${quizCorrect === QUIZ.length ? '满卷皆春' : '此卷已毕'}</h4>
        <p class="result-score">答对 ${quizCorrect} / ${QUIZ.length} 题</p>
        <p>${words}</p>
        <p>红楼一梦，原不在记得多少故实，而在是否愿意再读一遍。</p>
        <div class="result-actions">
          <button class="btn btn--solid btn--sm" type="button" id="quizRestart">再答一次</button>
          <a class="btn btn--outline btn--sm" href="poetry.html">去读红楼诗韵</a>
        </div>
      </div>`;
    $('#quizRestart', quizBody).addEventListener('click', () => {
      quizIndex = 0;
      quizCorrect = 0;
      renderQuiz();
    });
  }

  /* ==========================================================
     二、金陵十二钗 · 判词寻人
     ========================================================== */
  const RIDDLES = [
    { clue: '堪怜咏絮才。', name: '林黛玉', note: '“玉带林中挂”与“堪怜咏絮才”同属黛玉、宝钗合一的判词，以谢道韫咏絮之才比黛玉。' },
    { clue: '金簪雪里埋。', name: '薛宝钗', note: '“金簪”暗合宝钗之名，“雪”谐“薛”，写她冷寂的结局。' },
    { clue: '才自精明志自高。', name: '贾探春', note: '探春精明能干、志向高远，却生于末世，终如风筝断线、远嫁他乡。' },
    { clue: '凡鸟偏从末世来。', name: '王熙凤', note: '“凡鸟”合为“凤”字，写凤姐生于末世、机关算尽的一生。' },
    { clue: '富贵又何为，襁褓之间父母违。', name: '史湘云', note: '湘云自幼父母双亡，虽出身侯门，却并未享尽富贵，反养成爽朗豪气。' },
    { clue: '欲洁何曾洁，云空未必空。', name: '妙玉', note: '妙玉带发修行，自许“槛外人”，却终难彻底割舍尘缘。' },
    { clue: '子系中山狼，得志便猖狂。', name: '贾迎春', note: '“子系”合为“孙”字，指迎春所嫁的孙绍祖；迎春懦弱，终被虐待而亡。' },
    { clue: '桃李春风结子完。', name: '李纨', note: '李纨青春守寡，抚育贾兰成人，自己却“枉与他人作笑谈”。' }
  ];
  const RIDDLE_NAMES = ['林黛玉', '薛宝钗', '贾元春', '贾探春', '史湘云', '妙玉', '贾迎春', '贾惜春', '王熙凤', '贾巧姐', '李纨', '秦可卿'];

  const riddleBody = $('#riddleBody');
  const riddleScore = $('#riddleScore');
  const riddleBar = $('#riddleBar');
  let riddleIndex = 0;
  let riddleCorrect = 0;
  let riddleLocked = false;

  function riddleOptions(item) {
    const pool = RIDDLE_NAMES.filter((n) => n !== item.name);
    const picked = [];
    let seed = (riddleIndex + 3) * 17;
    while (picked.length < 3) {
      seed = (seed * 7 + 11) % 101;
      const candidate = pool[seed % pool.length];
      if (!picked.includes(candidate)) picked.push(candidate);
    }
    const all = [item.name, ...picked];
    // 固定但错落的顺序，避免正确答案总在第一位
    const order = [[0, 2, 1, 3], [1, 0, 2, 3], [2, 1, 3, 0], [3, 0, 1, 2]][riddleIndex % 4];
    return order.map((i) => all[i]);
  }

  function renderRiddle() {
    if (!riddleBody) return;
    riddleLocked = false;
    const item = RIDDLES[riddleIndex];
    const options = riddleOptions(item);
    riddleScore.textContent = riddleCorrect + ' / ' + RIDDLES.length;
    riddleBar.style.width = (riddleIndex / RIDDLES.length * 100) + '%';
    riddleBody.innerHTML = `
      <p class="quiz-step">第 ${riddleIndex + 1} / ${RIDDLES.length} 则</p>
      <blockquote class="riddle-clue">“${item.clue}”</blockquote>
      <p class="riddle-ask">这则判词，写的是谁？</p>
      <div class="riddle-options" id="riddleOptions">
        ${options.map((name, i) => `
          <button class="riddle-option" type="button" data-riddle-opt="${name}">
            <span class="opt-mark">${'ABCD'[i]}</span><span>${name}</span>
          </button>`).join('')}
      </div>
      <div class="quiz-feedback" id="riddleFeedback">先想一想判词里的典故与谐音。</div>
      <div class="card-actions"><button class="btn btn--solid btn--sm" type="button" id="riddleNext" disabled>下一则</button></div>
    `;
    $$('[data-riddle-opt]', riddleBody).forEach((btn) => {
      btn.addEventListener('click', () => answerRiddle(btn.dataset.riddleOpt));
    });
    $('#riddleNext', riddleBody).addEventListener('click', nextRiddle);
  }

  function answerRiddle(picked) {
    if (riddleLocked) return;
    riddleLocked = true;
    const item = RIDDLES[riddleIndex];
    $$('[data-riddle-opt]', riddleBody).forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.riddleOpt === item.name) btn.classList.add('is-correct');
      if (btn.dataset.riddleOpt === picked && picked !== item.name) btn.classList.add('is-wrong');
    });
    const feedback = $('#riddleFeedback', riddleBody);
    if (picked === item.name) {
      riddleCorrect += 1;
      feedback.className = 'quiz-feedback is-correct';
      feedback.innerHTML = `<strong>正是${item.name}。</strong>${item.note}`;
    } else {
      feedback.className = 'quiz-feedback is-wrong';
      feedback.innerHTML = `<strong>不是${picked}，是${item.name}。</strong>${item.note}`;
    }
    riddleScore.textContent = riddleCorrect + ' / ' + RIDDLES.length;
    const next = $('#riddleNext', riddleBody);
    next.disabled = false;
    next.textContent = riddleIndex === RIDDLES.length - 1 ? '查看结果' : '下一则';
  }

  function nextRiddle() {
    if (riddleIndex < RIDDLES.length - 1) {
      riddleIndex += 1;
      renderRiddle();
      return;
    }
    riddleBar.style.width = '100%';
    riddleBody.innerHTML = `
      <div class="quiz-result">
        <span class="result-seal" aria-hidden="true">钗</span>
        <h4>判词已读尽</h4>
        <p class="result-score">认对 ${riddleCorrect} / ${RIDDLES.length} 位故人</p>
        <p>判词是曹雪芹埋下的命运伏笔。认得出名字，也未必读得尽她们的结局。</p>
        <div class="result-actions">
          <button class="btn btn--solid btn--sm" type="button" id="riddleRestart">再认一遍</button>
          <a class="btn btn--outline btn--sm" href="character.html#twelve">去看十二钗</a>
        </div>
      </div>`;
    $('#riddleRestart', riddleBody).addEventListener('click', () => {
      riddleIndex = 0;
      riddleCorrect = 0;
      renderRiddle();
    });
  }

  /* ==========================================================
     三、人物性格测试
     ========================================================== */
  const PERSONALITY = [
    {
      q: '春日游园，见落花满地，你最先想做什么？',
      options: [
        { text: '把花瓣收进锦囊，寻一处干净土埋了。', type: 'dai' },
        { text: '命人扫净，免得挡了往来的路。', type: 'bao' },
        { text: '招呼姐妹来花下坐坐，先饮一杯。', type: 'xiang' },
        { text: '想着该修一条排水沟，别让花堵了水。', type: 'tan' }
      ]
    },
    {
      q: '诗社出了个难题，你多半会怎样？',
      options: [
        { text: '独坐窗下慢慢想，写不出便罢。', type: 'dai' },
        { text: '先看别人怎么写，再交一首稳妥的。', type: 'bao' },
        { text: '边吃酒边写，先笑了再说。', type: 'xiang' },
        { text: '提议改题、定规矩，让大家都写得出。', type: 'tan' }
      ]
    },
    {
      q: '朋友受了委屈，来找你倾诉。你会：',
      options: [
        { text: '陪她哭一场，先把心里的苦倒出来。', type: 'dai' },
        { text: '劝她忍一忍，别把事闹大。', type: 'bao' },
        { text: '拉她出去散心，吃点好的。', type: 'xiang' },
        { text: '问清缘由，替她讨一个公道。', type: 'tan' }
      ]
    },
    {
      q: '坐在一桌好菜前，你首先注意到的是：',
      options: [
        { text: '这花开得这样好，过几日又要谢了。', type: 'dai' },
        { text: '座次怎么排，谁该坐哪里。', type: 'bao' },
        { text: '先给旁人斟酒，别冷落了谁。', type: 'xiang' },
        { text: '这一席要花多少银子，如何张罗。', type: 'tan' }
      ]
    },
    {
      q: '若给你一间屋子，你会把它布置成：',
      options: [
        { text: '满架诗书，窗前种竹，案上留一枝花。', type: 'dai' },
        { text: '简洁素净，东西各有其位，不添多余之物。', type: 'bao' },
        { text: '宽敞热闹，朋友常来，酒壶常满。', type: 'xiang' },
        { text: '案上摆着账册与地图，窗下能议正事。', type: 'tan' }
      ]
    }
  ];

  const RESULTS = {
    dai: {
      name: '林黛玉', title: '潇湘妃子', seal: '黛', id: 'daiyu',
      text: '你灵秀、敏感，重情也重真。对美与逝去格外敏锐，宁可自己受一点委屈，也不愿说违心的话。',
      more: '黛玉的尖刻里有自尊，眼泪里有深情。若你像她，记得给自己留一处不被风雨惊动的窗。'
    },
    bao: {
      name: '薛宝钗', title: '蘅芜君', seal: '钗', id: 'baochai',
      text: '你周全、克制，善于把场面安顿妥帖。你相信分寸与秩序，也懂得在复杂人事里保存体面。',
      more: '宝钗的“冷”不是无情，而是把情绪收在礼法之内。若你像她，偶尔也可以允许自己任性一次。'
    },
    xiang: {
      name: '史湘云', title: '枕霞旧友', seal: '湘', id: 'xiangyun',
      text: '你爽朗、率真，有一副热心肠。再难的事，你也愿意先笑一笑，再拉上朋友一起面对。',
      more: '湘云自幼孤苦，却把日子过成了酒与诗。若你像她，你的明亮本身就是一种力量。'
    },
    tan: {
      name: '贾探春', title: '蕉下客', seal: '探', id: 'tanchun',
      text: '你清醒、果敢，遇事愿意站出来。你看得见问题，也不怕动手去改，是人群里那个“能担事”的人。',
      more: '探春理家、结社、维护尊严，样样不肯含糊。若你像她，请记得在担当之外，也给自己留一点松弛。'
    }
  };

  const personalityCard = $('#personalityCard');
  const personalityBody = $('#personalityBody');
  const personalityStep = $('#personalityStep');
  const personalityDots = $('#personalityDots');
  let pIndex = 0;
  let pScores = { dai: 0, bao: 0, xiang: 0, tan: 0 };
  let pLocked = false;

  function renderPersonality() {
    if (!personalityBody) return;
    pLocked = false;
    const q = PERSONALITY[pIndex];
    personalityStep.textContent = `第 ${pIndex + 1} / ${PERSONALITY.length} 题`;
    personalityDots.innerHTML = PERSONALITY.map((_, i) =>
      `<i class="${i < pIndex ? 'is-done' : i === pIndex ? 'is-now' : ''}"></i>`).join('');
    personalityBody.innerHTML = `
      <h3>${q.q}</h3>
      <div class="personality-options">
        ${q.options.map((o, i) => `
          <button class="personality-option" type="button" data-p-opt="${o.type}">
            <span class="opt-key">${'ABCD'[i]}</span><span>${o.text}</span>
          </button>`).join('')}
      </div>`;
    $$('[data-p-opt]', personalityBody).forEach((btn) => {
      btn.addEventListener('click', () => answerPersonality(btn.dataset.pOpt));
    });
  }

  function answerPersonality(type) {
    if (pLocked) return;
    pLocked = true;
    pScores[type] += 1;
    if (pIndex < PERSONALITY.length - 1) {
      pIndex += 1;
      renderPersonality();
      return;
    }
    showPersonalityResult();
  }

  function showPersonalityResult() {
    const order = ['dai', 'bao', 'xiang', 'tan'];
    let best = order[0];
    order.forEach((key) => {
      if (pScores[key] > pScores[best]) best = key;
    });
    const r = RESULTS[best];
    personalityStep.textContent = '测试完成';
    personalityDots.innerHTML = PERSONALITY.map(() => '<i class="is-done"></i>').join('');
    personalityBody.innerHTML = `
      <div class="personality-result">
        <span class="result-kicker">Your Red Chamber Persona · 你的红楼性情</span>
        <h3>${r.title}</h3>
        <p class="result-persona">最像你的人物：${r.name}</p>
        <p>${r.text}</p>
        <p>${r.more}</p>
        <div class="result-actions">
          <a class="btn btn--solid btn--sm" href="character.html#${r.id}">读 ${r.name} 小传</a>
          <button class="btn btn--outline btn--sm" type="button" id="pRestart">再测一次</button>
        </div>
      </div>`;
    $('#pRestart', personalityBody).addEventListener('click', () => {
      pIndex = 0;
      pScores = { dai: 0, bao: 0, xiang: 0, tan: 0 };
      renderPersonality();
    });
  }

  /* ==========================================================
     四、诗韵一隅
     ========================================================== */
  const POEMS = [
    {
      title: '葬花吟', line: '“花谢花飞花满天，红消香断有谁怜？”',
      note: '黛玉以花自喻，写青春易逝、知音难觅。全诗由伤春转入对命运的诘问。',
      meta: '林黛玉 · 第二十七回', img: 'images/poetry/burial.jpg', alt: '葬花吟诗意图'
    },
    {
      title: '枉凝眉', line: '“一个是阆苑仙葩，一个是美玉无瑕。”',
      note: '《红楼梦曲》之一，写宝黛爱情的虚妄与遗恨。“枉凝眉”三字，已是无望的注脚。',
      meta: '《红楼梦曲》· 第五回', img: 'images/poetry/jade-moon.jpg', alt: '枉凝眉诗意图'
    },
    {
      title: '秋窗风雨夕', line: '“秋花惨淡秋草黄，耿耿秋灯秋夜长。”',
      note: '第四十五回秋夜风雨，黛玉独坐潇湘馆，写下这首拟《春江花月夜》的秋窗词。',
      meta: '林黛玉 · 第四十五回', img: 'images/poetry/autumn-window.jpg', alt: '秋窗风雨夕诗意图'
    },
    {
      title: '桃花行', line: '“桃花帘外东风软，桃花帘内晨妆懒。”',
      note: '第七十回黛玉所作，以桃花起兴，写春光与人事的对照，众人读之皆叹。',
      meta: '林黛玉 · 第七十回', img: 'images/poetry/peach.jpg', alt: '桃花行诗意图'
    }
  ];

  let poemIndex = 0;
  const poemTitle = $('#poemCornerTitle');
  const poemLine = $('#poemLine');
  const poemNote = $('#poemNote');
  const poemMeta = $('#poemMeta');
  const poemImage = $('#poemImage');
  const poemCount = $('#poemCount');

  function renderPoem(i) {
    if (!poemLine) return;
    poemIndex = (i + POEMS.length) % POEMS.length;
    const p = POEMS[poemIndex];
    if (poemImage) {
      poemImage.classList.add('is-switching');
      setTimeout(() => {
        poemImage.src = p.img;
        poemImage.alt = p.alt;
        poemImage.classList.remove('is-switching');
      }, 160);
    }
    poemTitle.textContent = p.title;
    poemLine.textContent = p.line;
    poemNote.textContent = p.note;
    poemMeta.textContent = p.meta;
    poemCount.textContent = `${poemIndex + 1} / ${POEMS.length}`;
  }

  const poemPrev = $('#poemPrev');
  const poemNext = $('#poemNext');
  if (poemPrev) poemPrev.addEventListener('click', () => renderPoem(poemIndex - 1));
  if (poemNext) poemNext.addEventListener('click', () => renderPoem(poemIndex + 1));

  /* ==========================================================
     五、留言校验与笺墙
     ========================================================== */
  const form = $('#messageForm');
  const nameInput = $('#visitorName');
  const identityInput = $('#visitorIdentity');
  const messageInput = $('#visitorMessage');
  const agreeInput = $('#visitorAgree');
  const messageCount = $('#messageCount');
  const formStatus = $('#formStatus');
  const wall = $('#messageWall');
  const wallEmpty = $('#wallEmpty');
  const STORAGE_KEY = 'daguan-honglou-notes';

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveNotes(notes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.slice(0, 20)));
    } catch (e) {
      /* 本地存储不可用时，留言仍会显示在当前页面 */
    }
  }

  function noteElement(note) {
    const item = document.createElement('div');
    item.className = 'wall-note';
    const head = document.createElement('div');
    head.className = 'wall-note-head';
    const name = document.createElement('strong');
    name.textContent = note.name + ' · ' + (note.identity || '读者') + ' · ' + (note.keyword || '诗');
    const time = document.createElement('span');
    time.textContent = note.time || '';
    head.append(name, time);
    const text = document.createElement('p');
    text.textContent = note.message;
    item.append(head, text);
    return item;
  }

  let notes = loadNotes();

  function renderWall() {
    if (!wall) return;
    wall.innerHTML = '';
    if (!notes.length) {
      wall.innerHTML = '<p class="wall-empty" id="wallEmpty">雅集初开，虚席待君。</p>';
      return;
    }
    notes.forEach((note) => wall.appendChild(noteElement(note)));
  }

  function setError(field, message) {
    const error = $(`[data-error-for="${field}"]`);
    if (error) error.textContent = message || '';
    const input = field === 'name' ? nameInput : field === 'message' ? messageInput : agreeInput;
    if (input) input.classList.toggle('is-invalid', Boolean(message));
  }

  function validateForm() {
    let ok = true;
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (name.length < 2) {
      setError('name', '请写下至少两个字的称呼。');
      ok = false;
    } else {
      setError('name', '');
    }
    if (message.length < 10) {
      setError('message', '留言至少十字，让心意有处安放。');
      ok = false;
    } else {
      setError('message', '');
    }
    if (!agreeInput.checked) {
      setError('agree', '请勾选同意，留言才会留在本机笺墙。');
      ok = false;
    } else {
      setError('agree', '');
    }
    return ok;
  }

  if (messageInput && messageCount) {
    messageInput.addEventListener('input', () => {
      messageCount.textContent = `${messageInput.value.length} / 300`;
      if (messageInput.value.trim().length >= 10) setError('message', '');
    });
  }
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      if (nameInput.value.trim().length >= 2) setError('name', '');
    });
  }
  if (agreeInput) {
    agreeInput.addEventListener('change', () => {
      if (agreeInput.checked) setError('agree', '');
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      formStatus.className = 'form-status';
      formStatus.textContent = '';
      if (!validateForm()) {
        formStatus.classList.add('is-error');
        formStatus.textContent = '请先补全标有 * 的内容。';
        return;
      }
      const note = {
        name: nameInput.value.trim(),
        identity: identityInput.value,
        keyword: (form.querySelector('input[name="keyword"]:checked') || {}).value || '诗',
        message: messageInput.value.trim(),
        time: new Date().toLocaleDateString('zh-CN')
      };
      notes.unshift(note);
      notes = notes.slice(0, 20);
      saveNotes(notes);
      renderWall();
      form.reset();
      messageInput.value = '';
      messageCount.textContent = '0 / 300';
      setError('name', '');
      setError('message', '');
      setError('agree', '');
      formStatus.classList.add('is-success');
      formStatus.textContent = '笺已入墙。谢谢你留下这一句。';
    });
  }

  /* ==========================================================
     初始化
     ========================================================== */
  if (quizBody) renderQuiz();
  if (riddleBody) renderRiddle();
  if (personalityBody) renderPersonality();
  if (poemLine) renderPoem(0);
  if (wall) renderWall();
})();
