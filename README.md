# claude-plugin-install-lemo-opuscar

Three short films for International Arabic Language Day (18 December), made in code with the
[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) Claude Code plugin
(`claude plugin install lemo-opuscar@lemolab`).

| Folder | Film | Length |
|---|---|---|
| `arabic-day/` | حياة الحرف: ink, the letter ض in Thuluth, gold illumination. إعداد الطالبة: ميريهان أحمد بدرالدين | 65.8 s |
| `arabic-day-2/` | لغتي هويتي: a Baghdadi Qaida page; nine students each hold a letter. إعداد أ/ أحمد بدرالدين (أخصائي النطق والتخاطب) | 112 s |
| `arabic-day-3/` | العربية لغتي: a Baghdadi Qaida page; seven letters join into «العربية». تنفيذ الطالبة: ماسة أحمد بدرالدين | 96 s |

Each folder has its narration (`lines.json`, `SCRIPT_ar.md` where present), subtitles, `CREDITS`, and `build.sh`, which
records the voice, mixes the music and renders the video. Videos and other build output are not stored here.

Film 2 uses photos of students. They are minors, so the photos are not in this public repository: `build.sh` for
film 2 needs them placed in `arabic-day-2/crops/` locally.
