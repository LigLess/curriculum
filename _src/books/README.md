# 교본 원고와 빌드

C언어(c.html)·리눅스(linux.html) 교본의 원고와 만드는 프로그램.

- 원고: `c/*.md`, `linux/*.md` (장 머리: `# 아이디 | 번호 | 제목 | 그룹`)
- 빌드: `python3 build.py c` 또는 `python3 build.py linux` → `dist/` 에 생성 (markdown 패키지 필요)
- C는 빌드할 때 `run` 표시된 예제를 gcc로 컴파일·실행해 실행 결과 블록과 비교한다
- 만든 html을 저장소 맨 위로 복사해 커밋
