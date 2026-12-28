# DEV-LOG

https://thepackour.github.io 의 소스입니다. Jekyll로 만들었고, `main`에 올리면 GitHub Pages가 알아서 빌드합니다.

## 글 쓰기

`_posts` 폴더에 `2026-12-28-글-주소.md` 형식의 이름으로 파일을 만듭니다. 형식은 [`_drafts/template.md`](_drafts/template.md)를 복사해서 쓰면 됩니다. `_drafts`에 있는 글은 사이트에 나오지 않습니다.

- `categories`: [`_data/menu.yml`](_data/menu.yml)에 적힌 이름을 그대로 씁니다. 예: `[Study, 스터디 1]`
- `tags`: 자유롭게 적습니다. 태그 목록과 개수는 자동으로 채워집니다.
- 날짜가 미래인 글은 그 날짜가 지난 뒤 다시 빌드될 때 나옵니다.

## 고칠 곳

| 바꿀 것 | 파일 |
|---|---|
| 블로그 이름, 프로필, 왼쪽 아래 링크 | `_config.yml` |
| 메뉴와 카테고리 | `_data/menu.yml` |
| 프로젝트 | `_data/projects.yml` |
| 프로젝트와 저장소의 해시태그(what, how, from) | `_data/repo_tags.yml` |

폰트는 [Pretendard](https://github.com/orioncactus/pretendard)입니다(SIL Open Font License, `assets/font/LICENSE.txt`).
