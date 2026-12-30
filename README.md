# DEV-LOG

https://thepackour.github.io 의 소스입니다. Jekyll로 만들었고, `main`에 올리면 GitHub Pages가 알아서 빌드합니다.

## 글 쓰기

`_posts` 폴더에 `2026-12-28-글-주소.md` 형식의 이름으로 파일을 만듭니다. 형식은 [`_drafts/template.md`](_drafts/template.md)를 복사해서 쓰면 됩니다. `_drafts`에 있는 글은 사이트에 나오지 않습니다.

- `categories`: [`_data/menu.yml`](_data/menu.yml)에 적힌 이름을 그대로 씁니다. 예: `[Study, 스터디 1]`
- `tags`: 자유롭게 적습니다. 태그 목록과 개수는 자동으로 채워집니다.
- 날짜가 미래인 글은 그 날짜가 지난 뒤 다시 빌드될 때 나옵니다.
- 수식: LaTeX 문법을 `$$`로 감쌉니다. 문장 안에 적으면 글자 크기로, 위아래를 한 줄씩 비우고 따로 적으면 가운데에 크게 나옵니다. `$` 하나는 그냥 달러 기호입니다.
  - 문장 안의 수식에 `|`를 쓰면 표로 바뀌니 `\lvert x \rvert`, `P(A \mid B)`처럼 적습니다.
  - `{{`나 `{%`가 이어지면 빌드가 깨지거나 수식이 사라집니다. `{ {`처럼 한 칸 띄웁니다.

## 고칠 곳

| 바꿀 것 | 파일 |
|---|---|
| 블로그 이름, 프로필, 왼쪽 아래 링크 | `_config.yml` |
| 메뉴와 카테고리 | `_data/menu.yml` |
| 프로젝트 | `_data/projects.yml` |
| 프로젝트와 저장소의 해시태그(what, how, from) | `_data/repo_tags.yml` |

폰트는 [Pretendard](https://github.com/orioncactus/pretendard)입니다(SIL Open Font License, `assets/font/LICENSE.txt`).

수식은 [KaTeX](https://katex.org) 0.19.5로 그립니다(MIT License, `assets/katex/LICENSE.txt`).
