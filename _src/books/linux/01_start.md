# intro | - | 이 교본 보는 법 | 시작
> 순서대로 따라 하면 터미널을 처음 여는 날부터 서버 하나를 관리하는 데까지 간다.

리눅스는 외워서 배우는 게 아니라 **쳐 보면서** 익히는 과목이다. 이 교본의 모든 명령은 실제 터미널에서 그대로 따라 칠 수 있게 썼다. 명령을 읽기만 하면 다음 날 잊고, 한 번 쳐 보면 일주일 가고, 일부러 틀려 보고 에러를 읽어 보면 오래 간다.

교본은 이렇게 생겼다.

- **검은 판(터미널)**: `user@ubuntu:~$` 뒤가 내가 치는 명령, 그 아래가 화면에 나오는 결과다. 복사 버튼을 누르면 명령 부분만 복사된다.
- **`$` 와 `#`**: 프롬프트가 `$`로 끝나면 일반 사용자, `#`로 끝나면 관리자(root)로 친 명령이다.
- **시험 포인트**: 파란 상자는 리눅스마스터 2급 필기에 나오는 내용이다. 실무만 필요하면 건너뛰어도 된다.
- **주의**: 주황 상자는 서버를 망가뜨리거나 데이터를 날릴 수 있는 부분이다.
- **문제**: 장마다 끝에 있다. 정답·해설은 접혀 있다.

명령 결과에 나오는 날짜, 용량, 프로세스 번호 같은 숫자는 컴퓨터마다 다르게 나온다. 모양과 의미만 같으면 맞게 한 것이다.

기준 환경은 **Ubuntu 24.04**다. 회사 서버에서 많이 쓰는 Rocky Linux(레드햇 계열)와 다른 부분은 따로 적었다.

# ch0 | 0 | 리눅스는 무엇인가 | 시작
> 왜 서버는 거의 다 리눅스인지, 배포판은 무엇인지부터.

## 0-1. 운영체제와 커널

운영체제(OS)는 하드웨어와 프로그램 사이의 관리자다. 그중 핵심, 즉 CPU·메모리·디스크·네트워크를 직접 다루는 부분을 **커널**이라고 한다. 리눅스는 엄밀히 말하면 이 커널의 이름이다.

| 층 | 예 | 하는 일 |
|---|---|---|
| 응용 프로그램 | 웹 서버(nginx), 데이터베이스(MySQL) | 실제 서비스 |
| 셸 | bash, zsh | 사람의 명령을 커널에 전달 |
| 커널 | 리눅스 커널 | 하드웨어 관리, 프로세스·메모리·파일 관리 |
| 하드웨어 | CPU, 메모리, 디스크 | |

사용자가 명령을 치면 **셸**이 그 명령을 해석해서 커널에 일을 시킨다. 셸은 통역사, 커널은 실제로 일하는 사람이라고 생각하면 된다.

## 0-2. 리눅스의 역사와 특징

1991년 핀란드 대학생 **리누스 토르발스**가 처음 만들어 공개했다. 소스 코드를 누구나 보고 고치고 다시 배포할 수 있는 **오픈소스**이고, 라이선스는 **GPL**이다. GPL은 "고쳐서 배포하면 고친 소스도 공개해야 한다"는 조건이 붙은 라이선스다.

리눅스가 서버 시장을 차지한 이유는 이렇다.

- 무료이고, 소스가 공개되어 있어 문제를 직접 고칠 수 있다.
- 멀티유저·멀티태스킹: 여러 사람이 동시에 접속해 여러 작업을 돌린다.
- 오래 켜 두어도 안정적이고 가볍다. 화면(GUI) 없이 돌릴 수 있다.
- 클라우드(AWS, 네이버 클라우드 등) 서버, 안드로이드, 공유기, 슈퍼컴퓨터까지 대부분 리눅스 커널을 쓴다.

:::exam 리눅스 역사
리누스 토르발스(1991), GNU 프로젝트(리처드 스톨먼), GPL·LGPL·BSD·아파치 라이선스의 차이, 리눅스는 **유닉스 계열(유닉스 호환)** 운영체제라는 점이 필기에 자주 나온다. BSD·아파치 라이선스는 고친 소스를 공개하지 않아도 된다.
:::

## 0-3. 배포판

커널만으로는 쓸 수 없어서, 커널에 셸·명령어·설치 프로그램·패키지 관리자를 묶어 배포하는데 이걸 **배포판(distribution)** 이라고 한다.

| 계열 | 대표 배포판 | 패키지 관리 | 주로 쓰는 곳 |
|---|---|---|---|
| 데비안 계열 | Debian, **Ubuntu** | `apt`, `dpkg` (.deb) | 개인 PC, 클라우드, 개발 서버 |
| 레드햇 계열 | RHEL, **Rocky Linux**, AlmaLinux, Fedora | `dnf`(예전 `yum`), `rpm` (.rpm) | 기업·공공기관 서버 |
| 기타 | Arch, openSUSE | `pacman`, `zypper` | |

CentOS는 오랫동안 기업 서버의 표준이었지만 지원이 끝나서, 지금은 Rocky Linux나 AlmaLinux로 옮겨 가는 추세다. 명령어는 90% 이상 같고, 패키지 관리와 일부 설정 파일 위치가 다르다.

:::q 0-1 | 개념 확인 | ★
빈칸에 알맞은 말을 쓰시오.

1. 하드웨어를 직접 관리하는 운영체제의 핵심 부분: (　　)
2. 사용자의 명령을 해석해 1번에 전달하는 프로그램: (　　)
3. 1번에 각종 프로그램과 설치 도구를 묶어 배포한 것: (　　)
:::

:::ans
1 커널, 2 셸, 3 배포판.

"리눅스를 설치한다"고 할 때 실제로 설치하는 건 배포판(Ubuntu, Rocky 등)이다. 배포판이 달라도 커널은 같은 리눅스 커널이라 기본 명령어는 거의 같다.
:::

:::q 0-2 | 배포판 계열 | ★
다음 중 패키지 관리 방식이 나머지와 **다른** 것은?

1. Rocky Linux  2. Fedora  3. Ubuntu  4. RHEL
:::

:::ans
3 Ubuntu. Ubuntu는 데비안 계열(`apt`, .deb)이고, 나머지는 레드햇 계열(`dnf`/`rpm`, .rpm)이다.
:::

# ch1 | 1 | 실습 환경 만들기 | 시작
> 내 PC를 망가뜨리지 않고 리눅스를 연습하는 방법 세 가지.

## 1-1. 어떤 방법이 좋을까

| 방법 | 장점 | 단점 | 추천 대상 |
|---|---|---|---|
| **WSL2** (윈도우 안의 리눅스) | 설치 5분, 윈도우와 파일 공유 | systemd·네트워크 실습이 일부 제한 | 처음 시작하는 사람 |
| **가상 머신** (VirtualBox, VMware) | 진짜 서버처럼 부팅부터 실습 | PC 사양이 어느 정도 필요 | 서버·보안 공부 |
| **클라우드 서버** (AWS 프리 티어 등) | 실제 서비스 환경 | 요금·보안 관리 필요 | 배포 실습 |

이 교본은 WSL2 Ubuntu로 시작해서, 사용자·서비스·디스크 장(6, 13, 15장)은 가상 머신에서 해 보는 걸 권한다.

## 1-2. WSL2 설치 (Windows 10/11)

1. 시작 메뉴에서 **PowerShell**을 마우스 오른쪽 클릭 → **관리자 권한으로 실행**
2. 아래 명령을 입력하고 재부팅

```term
PS C:\> wsl --install -d Ubuntu-24.04
```

3. 재부팅 후 Ubuntu 창이 열리면 사용할 **사용자 이름과 비밀번호**를 정한다. 비밀번호는 입력해도 화면에 아무것도 안 보이는 게 정상이다.
4. 설치가 끝나면 최신 상태로 한 번 업데이트한다.

```term
user@ubuntu:~$ sudo apt update && sudo apt upgrade -y
```

:::tip 윈도우 파일과 오가기
WSL 안에서 윈도우 C 드라이브는 `/mnt/c`에 있다. 반대로 윈도우 탐색기 주소창에 `\\wsl$`를 치면 리눅스 쪽 파일이 보인다.
:::

## 1-3. 가상 머신

VirtualBox를 설치하고 Ubuntu Server 또는 Rocky Linux의 ISO 파일로 새 가상 머신을 만든다. 메모리 2GB, 디스크 20GB 정도면 충분하다. 설치 중에 **스냅샷**을 꼭 찍어 두자. 실습하다 망가뜨려도 스냅샷으로 돌아가면 된다. 가상 머신을 쓰는 가장 큰 이유다.

## 1-4. 원격 접속 (SSH)

실제 서버는 모니터 없이 다른 컴퓨터에서 **SSH**로 접속해서 쓴다.

```term
PS C:\> ssh user@192.168.0.10
user@192.168.0.10's password:
user@server:~$
```

윈도우 10/11에는 ssh 명령이 기본으로 들어 있다. 접속하면 프롬프트의 컴퓨터 이름이 바뀌는 걸 확인하자. 지금 어느 컴퓨터에 명령을 치고 있는지 항상 프롬프트로 확인하는 습관이 중요하다.

:::q 1-1 | 환경 고르기 | ★
다음 상황에 가장 알맞은 실습 환경을 고르시오. (WSL2 / 가상 머신 / 클라우드 서버)

1. 디스크를 새로 붙이고 파티션을 나누는 연습을 하고 싶다.
2. 노트북으로 명령어만 빠르게 연습하고 싶다.
3. 만든 웹 사이트를 친구들이 인터넷으로 접속하게 하고 싶다.
:::

:::ans
1 가상 머신, 2 WSL2, 3 클라우드 서버.

디스크·파티션·부팅처럼 시스템을 건드리는 실습은 망가져도 되는 가상 머신이 맞다. 가상 디스크를 추가하는 것도 클릭 몇 번이면 된다.
:::

# ch2 | 2 | 셸과 첫 명령어 | 기본 명령
> 프롬프트 읽는 법, 명령의 구조, 그리고 모르는 명령을 스스로 찾는 법.

## 2-1. 프롬프트 읽기

```term
user@ubuntu:~$
```

| 부분 | 뜻 |
|---|---|
| `user` | 지금 로그인한 사용자 |
| `ubuntu` | 컴퓨터(호스트) 이름 |
| `~` | 지금 있는 디렉터리 (`~`는 내 홈 디렉터리) |
| `$` | 일반 사용자 (`#`이면 root) |

## 2-2. 명령의 구조

```text
명령어  [옵션]  [대상]
ls      -l      /etc
```

```term
user@ubuntu:~$ whoami
user
user@ubuntu:~$ date
Thu Dec  3 15:20:41 KST 2026
user@ubuntu:~$ echo 안녕하세요
안녕하세요
user@ubuntu:~$ ls -l -a        # 옵션 여러 개
user@ubuntu:~$ ls -la          # 붙여 써도 같다
user@ubuntu:~$ ls --all        # 긴 옵션은 -- 두 개
```

리눅스는 **대소문자를 구분**한다. `ls`는 되지만 `LS`는 "command not found"다. 파일 이름도 `Report.txt`와 `report.txt`는 다른 파일이다.

## 2-3. 모르는 명령 찾기

| 방법 | 예 | 설명 |
|---|---|---|
| `--help` | `ls --help` | 옵션 요약. 가장 빠르다 |
| `man` | `man ls` | 매뉴얼 전체. `q`로 나간다 |
| `whatis` | `whatis ls` | 한 줄 설명 |
| `which` | `which python3` | 명령 파일이 어디 있는지 |

`man` 화면에서 `/단어`로 검색, `n`으로 다음 결과, `q`로 종료한다. 이 조작은 5장의 `less`, `vi`와도 같다.

## 2-4. 시간을 아끼는 키

| 키 | 기능 |
|---|---|
| <kbd>Tab</kbd> | 명령·파일 이름 자동 완성. 두 번 누르면 후보 목록 |
| <kbd>↑</kbd> <kbd>↓</kbd> | 이전에 친 명령 불러오기 |
| <kbd>Ctrl</kbd>+<kbd>C</kbd> | 실행 중인 명령 강제 중단 |
| <kbd>Ctrl</kbd>+<kbd>L</kbd> | 화면 지우기 (`clear`와 같다) |
| <kbd>Ctrl</kbd>+<kbd>R</kbd> | 지난 명령 검색 |
| <kbd>Ctrl</kbd>+<kbd>A</kbd> / <kbd>E</kbd> | 줄 맨 앞 / 맨 뒤로 |
| <kbd>Ctrl</kbd>+<kbd>D</kbd> | 로그아웃 (입력 끝) |

```term
user@ubuntu:~$ history | tail -3
  101  ls -la
  102  date
  103  history | tail -3
user@ubuntu:~$ !102          # 102번 명령 다시 실행
date
Thu Dec  3 15:21:07 KST 2026
user@ubuntu:~$ !!            # 바로 앞 명령 다시 실행
```

Tab 자동 완성은 오타를 줄여 주는 가장 강력한 도구다. 파일 이름을 끝까지 치지 말고 앞 두세 글자 + Tab 습관을 들이자.

:::exam 셸
리눅스 기본 셸은 **bash**(Bourne Again Shell). 그 밖에 sh, csh, ksh, zsh, dash가 있다. 지금 셸은 `echo $SHELL`, 쓸 수 있는 셸 목록은 `/etc/shells`, 로그인 셸 변경은 `chsh -s /bin/zsh`. `history`, `!번호`, `!!`, `alias`도 자주 나온다.
:::

:::q 2-1 | 프롬프트 | ★
프롬프트가 `root@web01:/var/log#`이다. 다음을 답하시오.

1. 로그인한 사용자
2. 컴퓨터 이름
3. 현재 디렉터리
4. 관리자 권한인지
:::

:::ans
1 root, 2 web01, 3 /var/log, 4 관리자(끝이 `#`).

root 프롬프트(`#`)에서는 명령 하나로 시스템 전체를 지울 수도 있다. 프롬프트가 `#`일 때는 Enter 누르기 전에 한 번 더 보는 습관이 필요하다.
:::

:::q 2-2 | 도움말 | ★
`cp` 명령에 "복사하면서 진행 상황을 보여 주는 옵션"이 있는지 알고 싶다. 인터넷 검색 없이 확인하는 명령 두 가지를 쓰시오.
:::

:::ans
`cp --help` 또는 `man cp`. (`-v`, `--verbose` 옵션이 "무엇을 하는지 설명하면서" 실행한다.)

`cp --help | grep verbose`처럼 8장의 파이프와 grep을 함께 쓰면 긴 도움말에서 원하는 줄만 찾을 수 있다.
:::

# ch3 | 3 | 디렉터리 구조와 경로 | 기본 명령
> 리눅스의 모든 것은 / 하나에서 시작하는 나무 구조 안에 있다.

## 3-1. 디렉터리 구조 (FHS)

윈도우는 C:, D: 드라이브로 나뉘지만 리눅스는 **루트 `/`** 하나에서 모든 디렉터리가 가지처럼 뻗어 나간다. 디스크를 새로 붙여도 이 나무의 어딘가(예: `/data`)에 붙인다(13장).

:::fig `/`에서 시작하는 리눅스 디렉터리 나무. 자주 들어가는 곳만 표시했다.
<svg viewBox="0 0 760 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="루트 디렉터리 아래 주요 디렉터리">
<style>
.ft-l{stroke:var(--line2);stroke-width:1.5;fill:none;stroke-dasharray:300;stroke-dashoffset:300;animation:ftd 1.4s ease forwards}
@keyframes ftd{to{stroke-dashoffset:0}}
.ft-b{fill:var(--paper);stroke:var(--line2);stroke-width:1.2}
.ft-r{fill:var(--accent);}
.ft-n{font-family:var(--mono);font-size:14px;font-weight:600;fill:var(--ink);text-anchor:middle}
.ft-s{font-family:var(--font);font-size:11.5px;fill:var(--sub);text-anchor:middle}
.ft-g{opacity:0;animation:ftg .5s ease forwards}
@keyframes ftg{to{opacity:1}}
</style>
<rect class="ft-r" x="350" y="10" width="60" height="38" rx="9"/>
<text x="380" y="35" text-anchor="middle" font-family="var(--mono)" font-size="16" font-weight="700" fill="var(--on-accent)">/</text>
<path class="ft-l" d="M380 48 V80 M55 80 H705 M55 80 V104 M150 80 V104 M245 80 V104 M340 80 V104 M435 80 V104 M530 80 V104 M620 80 V104 M705 80 V104"/>
<g class="ft-g" style="animation-delay:.6s"><rect class="ft-b" x="15" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="55" y="129">/home</text><text class="ft-s" x="55" y="164">사용자 집</text><text class="ft-s" x="55" y="180">/home/user</text></g>
<g class="ft-g" style="animation-delay:.7s"><rect class="ft-b" x="110" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="150" y="129">/root</text><text class="ft-s" x="150" y="164">root의 집</text></g>
<g class="ft-g" style="animation-delay:.8s"><rect class="ft-b" x="205" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="245" y="129">/etc</text><text class="ft-s" x="245" y="164">설정 파일</text><text class="ft-s" x="245" y="180">passwd, fstab</text></g>
<g class="ft-g" style="animation-delay:.9s"><rect class="ft-b" x="300" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="340" y="129">/var</text><text class="ft-s" x="340" y="164">바뀌는 데이터</text><text class="ft-s" x="340" y="180">/var/log 로그</text></g>
<g class="ft-g" style="animation-delay:1s"><rect class="ft-b" x="395" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="435" y="129">/usr</text><text class="ft-s" x="435" y="164">프로그램</text><text class="ft-s" x="435" y="180">/usr/bin</text></g>
<g class="ft-g" style="animation-delay:1.1s"><rect class="ft-b" x="490" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="530" y="129">/tmp</text><text class="ft-s" x="530" y="164">임시 파일</text></g>
<g class="ft-g" style="animation-delay:1.2s"><rect class="ft-b" x="580" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="620" y="129">/dev</text><text class="ft-s" x="620" y="164">장치 파일</text><text class="ft-s" x="620" y="180">/dev/sda</text></g>
<g class="ft-g" style="animation-delay:1.3s"><rect class="ft-b" x="670" y="104" width="80" height="40" rx="8"/><text class="ft-n" x="710" y="129">/proc</text><text class="ft-s" x="710" y="164">커널·프로세스</text><text class="ft-s" x="710" y="180">정보 (가상)</text></g>
<text class="ft-s" x="380" y="232" style="font-size:12.5px">그 밖에 /boot(부팅 파일), /bin·/sbin(기본 명령), /lib(라이브러리), /mnt·/media(마운트 지점), /opt(추가 프로그램)</text>
</svg>
:::

| 디렉터리 | 들어 있는 것 |
|---|---|
| `/bin`, `/usr/bin` | 누구나 쓰는 명령 (`ls`, `cp`) |
| `/sbin`, `/usr/sbin` | 관리자용 명령 (`useradd`, `fdisk`) |
| `/etc` | 시스템 설정 파일 |
| `/home` | 일반 사용자들의 홈 디렉터리 |
| `/root` | root의 홈 디렉터리 (`/home/root`가 아니다) |
| `/var` | 로그(`/var/log`), 메일, 웹 문서 등 크기가 계속 바뀌는 데이터 |
| `/tmp` | 임시 파일. 재부팅하면 지워질 수 있다 |
| `/dev` | 장치를 파일처럼 다루는 곳 (디스크 `/dev/sda`) |
| `/proc` | 커널과 프로세스 정보를 보여 주는 가상 디렉터리 |
| `/boot` | 커널과 부트로더 |
| `/mnt`, `/media` | 다른 디스크·USB를 붙이는 자리 |

:::exam 디렉터리 구조
"설정 파일은 `/etc`, 로그는 `/var/log`, 장치는 `/dev`, 커널 정보는 `/proc`" 연결 문제가 매번 나온다. `/proc/cpuinfo`(CPU 정보), `/proc/meminfo`(메모리 정보)도 기억해 두자.
:::

## 3-2. 절대 경로와 상대 경로

| 종류 | 시작 | 예 | 의미 |
|---|---|---|---|
| 절대 경로 | `/` | `/home/user/docs` | 루트부터의 전체 주소. 어디서 쳐도 같다 |
| 상대 경로 | 그 외 | `docs`, `../etc` | **지금 위치** 기준 |

| 기호 | 뜻 |
|---|---|
| `.` | 현재 디렉터리 |
| `..` | 한 단계 위(부모) 디렉터리 |
| `~` | 내 홈 디렉터리 |
| `-` | (cd에서) 바로 전에 있던 디렉터리 |

## 3-3. pwd, cd, ls

```term
user@ubuntu:~$ pwd
/home/user
user@ubuntu:~$ cd /etc
user@ubuntu:/etc$ cd ..
user@ubuntu:/$ cd home/user
user@ubuntu:~$ cd -
/
user@ubuntu:/$ cd
user@ubuntu:~$
```

`cd`만 치면 홈으로 돌아간다. `cd -`는 TV 리모컨의 "이전 채널" 버튼이다.

```term
user@ubuntu:~$ ls -l /etc/hostname /etc/passwd
-rw-r--r-- 1 root root    7 Nov 28 09:12 /etc/hostname
-rw-r--r-- 1 root root 1932 Dec  1 14:03 /etc/passwd
user@ubuntu:~$ ls -a
.  ..  .bash_history  .bashrc  .profile  docs
```

| 옵션 | 뜻 |
|---|---|
| `-l` | 자세히 (권한, 소유자, 크기, 날짜) |
| `-a` | 숨김 파일까지 (`.`으로 시작하는 파일) |
| `-h` | 크기를 K, M, G로 읽기 쉽게 (`-lh`) |
| `-t` | 수정 시간 순 정렬 |
| `-R` | 하위 디렉터리까지 전부 |
| `-d` | 디렉터리 자체의 정보 |

`ls -l` 한 줄의 의미는 7장(권한)에서 자세히 본다. 이름이 `.`으로 시작하는 파일은 숨김 파일이고, 주로 설정 파일이다(`.bashrc`).

:::q 3-1 | 경로 계산 | ★★
현재 위치가 `/home/user/project`일 때, 다음 명령 후의 위치를 쓰시오. (각각 따로 실행)

1. `cd ..`
2. `cd ../../..`
3. `cd ./src/../docs`
4. `cd ~/../`
:::

:::ans
1. `/home/user`
2. `/`
3. `/home/user/project/docs`
4. `/home`

3번은 `src`로 들어갔다가 `..`로 다시 나와서 `docs`로 가는 것이다. `/`에서 `..`을 하면 계속 `/`에 머문다. 루트에는 부모가 없다.
:::

:::q 3-2 | 디렉터리 연결 | ★
다음 파일이 있을 디렉터리를 쓰시오.

1. 사용자 계정 목록 `passwd`
2. 시스템 로그 `syslog`
3. 첫 번째 디스크 장치 `sda`
4. CPU 정보 `cpuinfo`
:::

:::ans
1 `/etc`, 2 `/var/log`, 3 `/dev`, 4 `/proc`.
:::

# ch4 | 4 | 파일과 디렉터리 다루기 | 기본 명령
> 만들고, 복사하고, 옮기고, 지운다. 리눅스에는 휴지통이 없다.

## 4-1. 만들기: mkdir, touch

```term
user@ubuntu:~$ mkdir practice
user@ubuntu:~$ mkdir -p practice/2026/12     # 중간 디렉터리까지 한 번에
user@ubuntu:~$ cd practice
user@ubuntu:~/practice$ touch memo.txt a.log b.log
user@ubuntu:~/practice$ ls
2026  a.log  b.log  memo.txt
```

`touch`는 빈 파일을 만든다. 이미 있는 파일에 쓰면 내용은 그대로 두고 수정 시간만 지금으로 바꾼다.

## 4-2. 복사·이동·이름 바꾸기: cp, mv

```term
user@ubuntu:~/practice$ cp memo.txt memo_backup.txt        # 파일 복사
user@ubuntu:~/practice$ cp -r 2026 2026_copy               # 디렉터리는 -r
user@ubuntu:~/practice$ mv a.log logs_a.log                # 이름 바꾸기
user@ubuntu:~/practice$ mkdir logs
user@ubuntu:~/practice$ mv *.log logs/                     # 여러 파일 옮기기
user@ubuntu:~/practice$ ls logs
b.log  logs_a.log
```

`mv`는 같은 디렉터리 안에서는 **이름 바꾸기**, 다른 디렉터리로는 **이동**이다. 리눅스에는 rename 명령 대신 `mv`를 쓴다.

| 옵션 | cp / mv 공통 의미 |
|---|---|
| `-i` | 덮어쓰기 전에 물어본다 |
| `-v` | 무엇을 했는지 보여 준다 |
| `-r` | (cp) 디렉터리를 통째로 |
| `-p` | (cp) 권한·시간 정보까지 유지 |

## 4-3. 지우기: rm, rmdir

```term
user@ubuntu:~/practice$ rm memo_backup.txt
user@ubuntu:~/practice$ rmdir 2026_copy
rmdir: failed to remove '2026_copy': Directory not empty
user@ubuntu:~/practice$ rm -r 2026_copy                    # 안에 든 것까지
user@ubuntu:~/practice$ rm -i memo.txt
rm: remove regular empty file 'memo.txt'? n
```

:::warn rm에는 휴지통이 없다
`rm`으로 지운 파일은 되살리기 매우 어렵다. 특히 `rm -rf`(묻지 않고 전부 강제로)는 경로 하나만 잘못 써도 큰일이 난다. `rm -rf / home/user/tmp`처럼 빈칸 하나 실수하면 루트부터 지우려 든다. 지우기 전에 `ls`로 같은 경로를 먼저 확인하는 습관을 들이자.
:::

## 4-4. 와일드카드

| 기호 | 뜻 | 예 |
|---|---|---|
| `*` | 아무 글자 0개 이상 | `*.log` → .log로 끝나는 모든 파일 |
| `?` | 아무 글자 정확히 1개 | `file?.txt` → file1.txt, fileA.txt |
| `[abc]` | 괄호 안 글자 중 1개 | `log[12].txt` → log1.txt, log2.txt |
| `[0-9]` | 범위 중 1개 | `img[0-9].png` |

```term
user@ubuntu:~/practice$ touch img1.png img2.png img10.png report.pdf
user@ubuntu:~/practice$ ls img?.png
img1.png  img2.png
user@ubuntu:~/practice$ ls img*.png
img1.png  img10.png  img2.png
```

## 4-5. 링크: 하드 링크와 심볼릭 링크

```term
user@ubuntu:~/practice$ echo "원본 내용" > origin.txt
user@ubuntu:~/practice$ ln origin.txt hard.txt          # 하드 링크
user@ubuntu:~/practice$ ln -s origin.txt soft.txt       # 심볼릭 링크
user@ubuntu:~/practice$ ls -li origin.txt hard.txt soft.txt
1312 -rw-rw-r-- 2 user user 14 Dec  3 15:40 hard.txt
1312 -rw-rw-r-- 2 user user 14 Dec  3 15:40 origin.txt
1315 lrwxrwxrwx 1 user user 10 Dec  3 15:40 soft.txt -> origin.txt
user@ubuntu:~/practice$ rm origin.txt
user@ubuntu:~/practice$ cat hard.txt
원본 내용
user@ubuntu:~/practice$ cat soft.txt
cat: soft.txt: No such file or directory
```

| | 하드 링크 | 심볼릭(소프트) 링크 |
|---|---|---|
| 정체 | 같은 데이터에 붙은 **또 하나의 이름** | 원본 **경로를 적어 둔** 바로 가기 |
| inode 번호 | 원본과 같다 (1312) | 다르다 (1315) |
| 원본을 지우면 | 그대로 읽힌다 | 깨진다 |
| 디렉터리에 | 못 만든다 | 만들 수 있다 |
| 다른 파일 시스템(디스크)으로 | 못 만든다 | 만들 수 있다 |

`ls -l` 두 번째 칸의 숫자(2)가 **링크 수**, 즉 이 데이터에 붙은 이름의 개수다. 하드 링크는 모든 이름이 지워져야 데이터가 사라진다.

:::exam 링크
하드 링크와 심볼릭 링크 비교표는 거의 매회 나온다. 심볼릭 링크는 `ls -l`에서 맨 앞이 `l`이고 권한이 `lrwxrwxrwx`로 보인다는 점, `ln -s 원본 링크이름` 순서도 기억하자.
:::

:::q 4-1 | 명령 고르기 | ★
다음 작업에 알맞은 명령을 한 줄로 쓰시오.

1. `a/b/c` 디렉터리를 한 번에 만들기
2. `config.yml`을 `config.yml.bak`으로 복사하기
3. `old_name.txt`의 이름을 `new_name.txt`로 바꾸기
4. 내용이 든 디렉터리 `trash`를 통째로 지우기
:::

:::ans
1. `mkdir -p a/b/c`
2. `cp config.yml config.yml.bak`
3. `mv old_name.txt new_name.txt`
4. `rm -r trash`

2번은 실무에서 설정 파일을 고치기 전에 매번 하는 습관이다. 고치다 망가져도 백업에서 되돌릴 수 있다.
:::

:::q 4-2 | 와일드카드 | ★★
디렉터리에 `a1.txt a2.txt a10.txt b1.txt ab.txt`가 있다. 다음 명령에 나오는 파일을 모두 쓰시오.

1. `ls a?.txt`
2. `ls a*.txt`
3. `ls [ab]1.txt`
:::

:::ans
1. `a1.txt a2.txt ab.txt` — `?`는 정확히 한 글자. `a10.txt`는 두 글자라 빠진다.
2. `a1.txt a10.txt a2.txt ab.txt` — `*`는 아무 글자 몇 개든.
3. `a1.txt b1.txt`
:::

:::q 4-3 | 링크 | ★★
다음 설명 중 **틀린** 것은?

1. 하드 링크는 원본 파일을 지워도 내용을 읽을 수 있다.
2. 심볼릭 링크는 디렉터리에도 만들 수 있다.
3. 하드 링크와 원본은 inode 번호가 다르다.
4. 심볼릭 링크는 원본이 지워지면 사용할 수 없다.
:::

:::ans
3번. 하드 링크는 원본과 **같은 inode**를 가리키는 또 하나의 이름이라 inode 번호가 같다. inode는 파일의 실제 정보(권한, 크기, 데이터 위치)를 담은 번호표라고 생각하면 된다.
:::

# ch5 | 5 | 파일 내용 보기와 vi | 기본 명령
> 설정 파일을 읽고 고치는 일이 서버 관리의 절반이다.

## 5-1. 내용 보기

| 명령 | 용도 |
|---|---|
| `cat 파일` | 전체 출력. 짧은 파일 |
| `cat -n 파일` | 줄 번호 붙여 출력 |
| `less 파일` | 한 화면씩. 긴 파일 (`q` 종료, `/` 검색) |
| `head -n 5 파일` | 앞 5줄 |
| `tail -n 5 파일` | 뒤 5줄 |
| `tail -f 파일` | 끝에 새로 추가되는 줄을 계속 보여 줌 |
| `wc 파일` | 줄 수, 단어 수, 바이트 수 |

```term
user@ubuntu:~$ head -n 3 /etc/passwd
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
user@ubuntu:~$ wc -l /etc/passwd
32 /etc/passwd
```

`tail -f`는 로그를 볼 때 정말 많이 쓴다. 웹 서버 로그를 `tail -f`로 띄워 놓고 브라우저로 접속하면 접속 기록이 실시간으로 올라온다. <kbd>Ctrl</kbd>+<kbd>C</kbd>로 멈춘다.

```term
root@ubuntu:~# tail -f /var/log/syslog
```

## 5-2. vi(vim) 편집기

서버에는 메모장 같은 화면 편집기가 없는 경우가 많다. 어느 리눅스에나 들어 있는 `vi`는 꼭 기본 조작을 익혀 둬야 한다. vi는 **모드**가 있다는 점이 다른 편집기와 다르다.

| 모드 | 들어가는 법 | 하는 일 |
|---|---|---|
| 명령 모드 | <kbd>Esc</kbd> (시작하면 여기) | 이동, 삭제, 복사, 붙여넣기 |
| 입력 모드 | `i`, `a`, `o` | 글자 입력 |
| 마지막 행(ex) 모드 | `:` | 저장, 종료, 검색·치환 |

처음엔 이것만 외우자.

```text
vi memo.txt   → 파일 열기
i             → 입력 시작 (커서 앞에)
(글자 입력)
Esc           → 명령 모드로
:wq           → 저장하고 종료
:q!           → 저장하지 않고 강제 종료
```

| 명령 모드 키 | 동작 |
|---|---|
| `h` `j` `k` `l` | 왼쪽·아래·위·오른쪽 (방향키도 된다) |
| `gg` / `G` | 파일 맨 처음 / 맨 끝 |
| `dd` | 한 줄 삭제(잘라내기) |
| `yy` | 한 줄 복사 |
| `p` | 붙여넣기 (커서 아래) |
| `u` | 되돌리기 |
| `x` | 글자 하나 삭제 |
| `/단어` | 아래로 검색, `n` 다음 |
| `o` | 아래에 새 줄 만들고 입력 모드 |

| ex 모드 | 동작 |
|---|---|
| `:w` | 저장 |
| `:q` | 종료 |
| `:wq` 또는 `:x` | 저장 후 종료 |
| `:q!` | 저장 안 하고 강제 종료 |
| `:set nu` | 줄 번호 보이기 |
| `:10` | 10번째 줄로 이동 |
| `:%s/old/new/g` | 파일 전체에서 old를 new로 바꾸기 |

:::tip vi에서 갇혔을 때
뭘 눌렀는지 모르겠고 화면이 이상하면 <kbd>Esc</kbd>를 두세 번 누른 다음 `:q!` Enter. 저장하지 않고 빠져나온다. 처음 vi를 쓰는 사람의 90%가 "나가는 법"을 몰라서 당황한다.
:::

nano는 화면 아래에 단축키가 나와서 vi보다 쉽다. `^X`는 <kbd>Ctrl</kbd>+<kbd>X</kbd>(종료), `^O`는 저장이다. 다만 시험과 실무에서는 vi를 기준으로 한다.

:::exam vi 명령
`dd`, `yy`, `p`, `u`, `:wq`, `:q!`, `:%s/a/b/g`, `:set nu`, `/검색` 같은 명령의 기능을 고르는 문제가 매회 나온다. 숫자를 앞에 붙이면 반복(`3dd` = 3줄 삭제, `5yy` = 5줄 복사)이라는 것도 기억하자.
:::

:::q 5-1 | 로그 보기 | ★
다음 작업에 알맞은 명령을 쓰시오.

1. `/var/log/syslog`의 마지막 20줄만 보기
2. 웹 서버 로그 `/var/log/nginx/access.log`에 새로 쌓이는 줄을 실시간으로 보기
3. `/etc/services`가 몇 줄인지 세기
:::

:::ans
1. `tail -n 20 /var/log/syslog`
2. `tail -f /var/log/nginx/access.log`
3. `wc -l /etc/services`
:::

:::q 5-2 | vi 키 | ★★
vi로 파일을 열었다. 다음 동작에 해당하는 키를 쓰시오.

1. 현재 줄을 포함해 3줄 삭제
2. 방금 한 작업 되돌리기
3. 파일 전체의 `http`를 `https`로 바꾸기
4. 고친 내용을 버리고 나가기
:::

:::ans
1 `3dd`, 2 `u`, 3 `:%s/http/https/g`, 4 `:q!`

3번에서 `%`는 "파일 전체 줄", 끝의 `g`는 "한 줄에 여러 개 있으면 전부"다. `g`를 빼면 줄마다 첫 번째 것만 바뀐다.
:::
