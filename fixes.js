// words.js(自動生成)の誤訳を、読み込み時に補正する。
// words.js を作り直しても消えないよう別ファイルにしている。利用者が辞書タブで直した意味はさらに優先される。
(function applyMeaningFixes() {
  // 英単語の意味の修正。欧州4言語は英語経由で意味を付けているため、
  // 修正前と同じ意味をもつ他言語の語(例: es son / fr sont = are)にも同じ修正が反映される。
  const EN_FIXES = {
    in: "…の中に、…で",
    what: "何、どんな",
    on: "…の上に、…について",
    have: "持っている、…がある、(完了形を作る)",
    do: "する、行う",
    was: "…だった、…であった、いた",
    are: "…である、…だ、いる",
    can: "…できる、…してもよい、…かもしれない",
    were: "…だった、いた",
    could: "…できた、…できるだろう、…かもしれない",
    am: "…である、…だ、いる",
    through: "…を通って、…を通じて",
    might: "…かもしれない",
    shall: "…しましょうか、…するだろう",
    will: "…だろう、…するつもり、意志、遺言",
    even: "…でさえ、さらに、偶数の",
    made: "作った、作られた(makeの過去・過去分詞)",
    said: "言った(sayの過去・過去分詞)、前述の",
    better: "より良い、もっと上手に",
    ok: "オーケー、大丈夫、よし",
    look: "見る、…に見える、外観",
    like: "…が好きだ、…のような、…のように",
    well: "よく、上手に、まあ、元気な",
    wanted: "欲しかった、…したかった",
    had: "持っていた、…してしまっていた",
    found: "見つけた(findの過去・過去分詞)、…を設立する",
    right: "正しい、右の、ちょうど",
    fine: "元気な、良い、罰金",
    saw: "見た(seeの過去)、のこぎり",
    won: "勝った(winの過去)、ウォン(韓国の通貨)",
    may: "…かもしれない、…してもよい、5月",
    mean: "意味する、意地悪な、平均",
    guy: "男、やつ",
    lot: "たくさん、区画、くじ",
    kind: "種類、親切な",
    trying: "…しようとしている、つらい",
    care: "気にかける、世話、注意",
    bring: "持ってくる、連れてくる",
    call: "呼ぶ、電話する、通話",
    while: "…する間に、しばらくの間",
    for: "…のために、…の間",
    miss: "恋しく思う、逃す、…さん(未婚女性)",
    become: "…になる",
    whether: "…かどうか",
    across: "…を横切って、…の向こう側に",
    minute: "分、少しの間",
    talking: "話している、話すこと",
    eyes: "目",
    girls: "少女たち、女の子たち",
    sounds: "音、…に聞こえる",
    stole: "盗んだ(stealの過去)、ストール",
    lied: "うそをついた(lieの過去)",
    rush: "急ぐ、殺到する、急ぎ",
    state: "状態、州、国家"
  };
  // その言語だけの誤訳(英語経由の修正より優先する)
  const WORD_FIXES = {
    en: {
      don: "(don't の一部)…しない",
      haven: "(haven't の一部)…していない、持っていない",
      whose: "誰の",
      kindness: "親切、優しさ"
    },
    es: {
      hay: "ある、いる(haberの活用)",
      tan: "とても、それほど",
      hasta: "…まで、…さえ",
      como: "…のように、…として、どのように",
      minutos: "分",
      "señorita": "お嬢さん、…さん(未婚女性)",
      "extraño": "奇妙な、恋しく思う(extrañarの活用)"
    },
    fr: {
      est: "…である(êtreの活用)、東",
      "même": "同じ、…でさえ",
      fois: "回、度",
      reste: "残る、残り",
      quel: "どの、何の",
      quelle: "どの、何の",
      genre: "種類、ジャンル、…みたいな",
      mlle: "…さん(未婚女性、mademoiselleの略)"
    },
    de: {
      hat: "持っている(habenの活用)",
      tut: "する(tunの活用)",
      macht: "する、作る(machenの活用)",
      bei: "…のところで、…の際に",
      wieder: "再び、また",
      wie: "どのように、…のように",
      mag: "好きだ(mögenの活用)",
      wurde: "…になった、…された(werdenの過去)"
    },
    it: {
      sei: "(君は)…である(essereの活用)、6",
      del: "…の(di + il)",
      volta: "回、度",
      gia: "すでに、もう",
      dai: "さあ、ほら、…から(da + i)",
      altro: "他の、別の",
      visto: "見た(vedereの過去分詞)、ビザ",
      anche: "…も、また",
      come: "どのように、…のように",
      cosa: "もの、こと、何",
      signorina: "お嬢さん、…さん(未婚女性)"
    }
  };
  if (typeof WORDS === "undefined") return;
  // 修正前の英語の意味 → 修正後の意味
  const byGloss = {};
  for (const [word, meaning] of (WORDS.en && WORDS.en.list) || []) {
    if (EN_FIXES[word] && !byGloss[meaning]) byGloss[meaning] = EN_FIXES[word];
  }
  for (const [lang, data] of Object.entries(WORDS)) {
    const words = WORD_FIXES[lang] || {};
    for (const entry of data.list) {
      const fixed = words[entry[0]] || byGloss[entry[1]];
      if (fixed) entry[1] = fixed;
    }
  }
})();
