# -*- coding: utf-8 -*-
"""Tatoeba の例文から、words.js の各単語に例文1つと日本語訳を選んで examples/<言語>.json を作る

使い方: python3 -I build_examples.py [Tatoebaのデータフォルダ(既定: data/tatoeba)]
必要なファイル(https://downloads.tatoeba.org/exports/per_language/ から取得):
  {eng,jpn,spa,fra,deu,ita}_sentences.tsv.bz2
  {eng,spa,fra,deu,ita}-jpn_links.tsv.bz2 / {spa,fra,deu,ita}-eng_links.tsv.bz2
例文は Tatoeba(https://tatoeba.org)より。ライセンス: CC BY 2.0 FR
作り直したら、端末に古い例文が残らないよう service-worker.js の CACHE_NAME を上げる。

日本語訳が直接ない例文は、英訳を経由して日本語訳を探す。
例文は「語がそのままの形で1回だけ現れる、短すぎず長すぎない文」を優先し、
同じ文がほかの語で使われすぎないようにする。
"""
import bz2, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "data", "tatoeba")
OUT = os.path.join(HERE, "examples")
LANGS = {"en": "eng", "es": "spa", "fr": "fra", "de": "deu", "it": "ita"}
MAX_CHARS = 70      # 例文の最大文字数(スマホのカードに収まる長さ)
IDEAL_TOKENS = 7    # この語数に近い文を優先する
TOKEN = re.compile(r"[^\W\d_]+")  # 文字だけを1語とする(don't → don / t。単語リストの区切り方と同じ)


def rows(name):
    with bz2.open(os.path.join(DATA, name), "rt", encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n").split("\t")


def links(name):
    out = {}
    for parts in rows(name):
        if len(parts) >= 2:
            out.setdefault(parts[0], []).append(parts[1])
    return out


def sentences(code, keep):
    """keep に含まれるIDの文だけを読み込む(英語は約200万文あるため)"""
    out = {}
    for parts in rows(f"{code}_sentences.tsv.bz2"):
        if len(parts) >= 3 and parts[0] in keep:
            out[parts[0]] = parts[2]
    return out


def load_words():
    with open(os.path.join(HERE, "words.js"), encoding="utf-8") as f:
        s = f.read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


def main():
    words = load_words()
    jpn = {}
    for parts in rows("jpn_sentences.tsv.bz2"):
        if len(parts) >= 3:
            jpn[parts[0]] = parts[2]
    eng_jpn = links("eng-jpn_links.tsv.bz2")
    os.makedirs(OUT, exist_ok=True)
    for lang, code in LANGS.items():
        # 文ID → 日本語訳の候補ID(直接の訳、なければ英訳経由)
        to_jpn = {k: list(v) for k, v in (eng_jpn if code == "eng" else links(f"{code}-jpn_links.tsv.bz2")).items()}
        if code != "eng":
            for src, engs in links(f"{code}-eng_links.tsv.bz2").items():
                if src not in to_jpn:
                    via = [j for e in engs for j in eng_jpn.get(e, [])]
                    if via:
                        to_jpn[src] = via
        texts = sentences(code, to_jpn)
        # 語 → その語を含む文(短い文だけ)
        index = {}
        for sid, text in texts.items():
            if len(text) > MAX_CHARS:
                continue
            tokens = [t.lower() for t in TOKEN.findall(text)]
            if len(tokens) < 3:
                continue
            for tok in set(tokens):
                index.setdefault(tok, []).append((sid, len(tokens), tokens.count(tok)))
        used = {}
        result = {}
        for word, _meaning in words[lang]["list"]:
            best = None
            for sid, n_tokens, count in index.get(word.lower(), []):
                ja = [jpn[j] for j in to_jpn.get(sid, []) if j in jpn]
                if not ja:
                    continue
                score = abs(n_tokens - IDEAL_TOKENS) + (count - 1) * 3 + used.get(sid, 0) * 4
                if best is None or score < best[0]:
                    best = (score, sid, min(ja, key=len))
            if best:
                _, sid, ja = best
                used[sid] = used.get(sid, 0) + 1
                result[word] = [texts[sid], ja]
        path = os.path.join(OUT, f"{lang}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        total = len(words[lang]["list"])
        print(f"{lang}: {len(result)}/{total}語に例文 ({os.path.getsize(path) / 1048576:.2f}MB)")


if __name__ == "__main__":
    main()
