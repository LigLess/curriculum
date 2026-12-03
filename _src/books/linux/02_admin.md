# ch6 | 6 | 사용자와 그룹 | 사용자와 권한
> 리눅스는 처음부터 여러 사람이 함께 쓰도록 만들어졌다. 누가 무엇을 할 수 있는지가 보안의 시작이다.

## 6-1. root와 sudo

**root**는 시스템의 모든 것을 할 수 있는 관리자 계정이다(사용자 번호 UID 0). 평소에는 일반 사용자로 일하고, 관리자 권한이 필요한 명령 앞에만 `sudo`를 붙인다.

```term
user@ubuntu:~$ apt update
E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)
user@ubuntu:~$ sudo apt update
[sudo] password for user:
```

| 명령 | 뜻 |
|---|---|
| `sudo 명령` | 이 명령 하나만 root 권한으로 (내 비밀번호 입력) |
| `sudo -i` | root 셸로 들어가기 |
| `su - 사용자` | 다른 사용자로 전환 (그 사용자 비밀번호 입력) |
| `su -` | root로 전환 (root 비밀번호 입력) |
| `exit` | 원래 사용자로 돌아오기 |

`sudo`를 쓸 수 있는 사람은 Ubuntu에서는 `sudo` 그룹, Rocky에서는 `wheel` 그룹 회원이다. `su -`에서 `-`를 붙이면 그 사용자의 환경(홈 디렉터리, 환경 변수)까지 통째로 바꿔 로그인한다.

## 6-2. 사용자 정보 파일

```term
user@ubuntu:~$ grep user /etc/passwd
user:x:1000:1000:User,,,:/home/user:/bin/bash
```

`/etc/passwd`는 콜론(`:`)으로 나뉜 7개 칸으로 되어 있다.

| 칸 | 값 | 뜻 |
|---|---|---|
| 1 | `user` | 사용자 이름 |
| 2 | `x` | 비밀번호 (실제는 `/etc/shadow`에) |
| 3 | `1000` | UID (사용자 번호, root는 0) |
| 4 | `1000` | GID (기본 그룹 번호) |
| 5 | `User,,,` | 설명(이름 등) |
| 6 | `/home/user` | 홈 디렉터리 |
| 7 | `/bin/bash` | 로그인 셸 (`/usr/sbin/nologin`이면 로그인 불가) |

암호화된 비밀번호는 root만 읽을 수 있는 `/etc/shadow`에, 그룹 정보는 `/etc/group`에 있다.

:::exam 사용자 파일
`/etc/passwd` 7개 필드 순서, UID 0 = root, 시스템 계정은 UID 1~999(배포판마다 다름), 일반 사용자는 1000부터(Rocky·Ubuntu 기준). `/etc/shadow`, `/etc/group`, 새 사용자 홈에 복사되는 기본 파일이 있는 `/etc/skel`, 기본값 설정 파일 `/etc/default/useradd`, `/etc/login.defs`가 자주 나온다.
:::

## 6-3. 사용자 만들고 지우기

```term
root@ubuntu:~# useradd -m -s /bin/bash kim     # -m 홈 디렉터리 생성, -s 셸 지정
root@ubuntu:~# passwd kim                       # 비밀번호 설정
New password:
Retype new password:
passwd: password updated successfully
root@ubuntu:~# id kim
uid=1001(kim) gid=1001(kim) groups=1001(kim)
root@ubuntu:~# usermod -aG sudo kim              # sudo 그룹에 추가 (-a 꼭!)
root@ubuntu:~# id kim
uid=1001(kim) gid=1001(kim) groups=1001(kim),27(sudo)
root@ubuntu:~# userdel -r kim                    # -r 홈 디렉터리까지 삭제
```

| 명령 | 자주 쓰는 옵션 |
|---|---|
| `useradd` | `-m` 홈 생성, `-s` 셸, `-u` UID 지정, `-g` 기본 그룹, `-G` 추가 그룹, `-d` 홈 경로, `-e` 만료일 |
| `usermod` | `-aG 그룹` 그룹 추가, `-s` 셸 변경, `-L` 잠금, `-U` 잠금 해제, `-l` 이름 변경 |
| `userdel` | `-r` 홈 디렉터리와 메일까지 삭제 |
| `passwd` | `-l` 잠금, `-u` 해제, `-d` 비밀번호 삭제, `-S` 상태 보기 |
| `chage` | `-l` 정보 보기, `-M` 최대 사용 일수, `-E` 만료일 |

Ubuntu에서는 대화형으로 물어 가며 만들어 주는 `adduser`도 많이 쓴다.

:::warn usermod -G 에서 -a 를 빼면
`usermod -G sudo kim`처럼 `-a`(append) 없이 쓰면 기존 추가 그룹이 **전부 빠지고** sudo 그룹 하나만 남는다. 관리자 계정에서 이 실수를 하면 sudo를 못 쓰게 되는 사고가 난다.
:::

## 6-4. 그룹

```term
root@ubuntu:~# groupadd dev
root@ubuntu:~# usermod -aG dev user
root@ubuntu:~# groups user
user : user sudo dev
root@ubuntu:~# gpasswd -d user dev          # 그룹에서 빼기
Removing user user from group dev
```

그룹은 "같은 파일을 함께 쓸 사람들"을 묶는 단위다. 개발팀 전체가 `/srv/project`를 쓰게 하려면, `dev` 그룹을 만들고 디렉터리 그룹을 `dev`로 바꾼 뒤 그룹 권한을 준다(7장).

## 6-5. 누가 접속해 있나

```term
user@ubuntu:~$ who
user     pts/0        2026-12-03 15:02 (192.168.0.5)
kim      pts/1        2026-12-03 15:30 (192.168.0.8)
user@ubuntu:~$ last -n 3        # 최근 로그인 기록
user@ubuntu:~$ w                # 접속자와 하는 일
```

:::q 6-1 | passwd 해석 | ★★
`/etc/passwd`의 다음 줄을 보고 답하시오.

```text
backup:x:34:34:backup:/var/backups:/usr/sbin/nologin
```

1. UID
2. 홈 디렉터리
3. 이 계정으로 로그인할 수 있는가?
:::

:::ans
1. 34
2. `/var/backups`
3. 없다. 셸이 `/usr/sbin/nologin`이라 로그인하면 바로 거부된다.

UID가 1000 미만이고 셸이 nologin인 계정은 사람이 아니라 프로그램(서비스)이 쓰는 **시스템 계정**이다. 웹 서버는 `www-data`, 데이터베이스는 `mysql` 계정으로 돈다. root로 서비스를 돌리지 않는 이유는, 해킹당했을 때 피해를 그 계정 권한 안으로 줄이기 위해서다.
:::

:::q 6-2 | 사용자 관리 | ★★
다음 작업을 순서대로 하는 명령을 쓰시오. (root로 실행)

1. 홈 디렉터리와 bash 셸을 가진 사용자 `lee` 만들기
2. `lee`의 비밀번호 설정
3. `lee`를 기존 그룹을 유지한 채 `dev` 그룹에 추가
4. `lee` 계정 잠그기
:::

:::ans
```term
root@ubuntu:~# useradd -m -s /bin/bash lee
root@ubuntu:~# passwd lee
root@ubuntu:~# usermod -aG dev lee
root@ubuntu:~# usermod -L lee
```

4번은 `passwd -l lee`도 된다. 퇴사자 계정을 바로 지우지 않고 잠가 두는 건, 그 사람이 만든 파일과 기록을 확인할 시간이 필요해서다.
:::

# ch7 | 7 | 권한 | 사용자와 권한
> rwx 아홉 글자와 숫자 세 개. 리눅스마스터에서 가장 많이 나오고, 실무에서 가장 많이 사고 나는 곳.

## 7-1. ls -l 한 줄 읽기

```term
user@ubuntu:~$ ls -l
-rwxr-x--- 1 user dev  1240 Dec  3 16:00 deploy.sh
drwxr-xr-x 2 user user 4096 Dec  3 16:01 docs
```

:::fig 권한 열 글자는 파일 종류 1글자 + 소유자·그룹·기타 사용자 3글자씩.
<svg viewBox="0 0 720 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="권한 문자열을 종류, 소유자, 그룹, 기타로 나눈 그림">
<style>
.pm-c{font-family:var(--mono);font-size:30px;font-weight:700;text-anchor:middle;fill:var(--ink)}
.pm-b{fill:none;stroke-width:2;rx:8;opacity:0;animation:pmb 6s infinite}
.pm-1{stroke:var(--sub);animation-delay:0s}.pm-2{stroke:var(--accent);animation-delay:.6s}.pm-3{stroke:var(--hi);animation-delay:1.2s}.pm-4{stroke:var(--warn);animation-delay:1.8s}
@keyframes pmb{0%{opacity:0;transform:translateY(6px)}8%,90%{opacity:1;transform:none}100%{opacity:0}}
.pm-t{font-family:var(--font);font-size:14px;font-weight:700;text-anchor:middle;fill:var(--ink);opacity:0;animation:pmb 6s infinite}
.pm-n{font-family:var(--mono);font-size:16px;font-weight:700;text-anchor:middle;opacity:0;animation:pmb 6s infinite}
.pm-s{font-family:var(--font);font-size:12px;text-anchor:middle;fill:var(--sub);opacity:0;animation:pmb 6s infinite}
</style>
<text class="pm-c" x="80" y="70">-</text>
<text class="pm-c" x="170" y="70">r</text><text class="pm-c" x="210" y="70">w</text><text class="pm-c" x="250" y="70">x</text>
<text class="pm-c" x="340" y="70">r</text><text class="pm-c" x="380" y="70">-</text><text class="pm-c" x="420" y="70">x</text>
<text class="pm-c" x="510" y="70">-</text><text class="pm-c" x="550" y="70">-</text><text class="pm-c" x="590" y="70">-</text>
<rect class="pm-b pm-1" x="58" y="36" width="44" height="48" rx="8"/>
<rect class="pm-b pm-2" x="148" y="36" width="124" height="48" rx="8"/>
<rect class="pm-b pm-3" x="318" y="36" width="124" height="48" rx="8"/>
<rect class="pm-b pm-4" x="488" y="36" width="124" height="48" rx="8"/>
<text class="pm-t" x="80" y="116" style="animation-delay:0s">종류</text>
<text class="pm-t" x="210" y="116" style="animation-delay:.6s">소유자 (u)</text>
<text class="pm-t" x="380" y="116" style="animation-delay:1.2s">그룹 (g)</text>
<text class="pm-t" x="550" y="116" style="animation-delay:1.8s">기타 (o)</text>
<text class="pm-s" x="80" y="140" style="animation-delay:0s">- 파일 · d 디렉터리 · l 링크</text>
<text class="pm-n" x="210" y="150" style="animation-delay:2.4s;fill:var(--accent)">4+2+1 = 7</text>
<text class="pm-n" x="380" y="150" style="animation-delay:2.7s;fill:var(--accent)">4+0+1 = 5</text>
<text class="pm-n" x="550" y="150" style="animation-delay:3s;fill:var(--accent)">0+0+0 = 0</text>
<text class="pm-s" x="380" y="186" style="animation-delay:3.3s;font-size:13px">r = 4 · w = 2 · x = 1  →  chmod 750</text>
</svg>
:::

| 칸 | 예 | 뜻 |
|---|---|---|
| 1 | `-` / `d` / `l` | 일반 파일 / 디렉터리 / 심볼릭 링크 |
| 2~10 | `rwxr-x---` | 소유자·그룹·기타 사용자의 권한 |
| 11 | `1` | 링크 수 |
| 12, 13 | `user dev` | 소유자, 그룹 |
| 14 | `1240` | 크기(바이트) |
| 15 | `Dec 3 16:00` | 수정 시각 |

## 7-2. r, w, x의 뜻

| 권한 | 파일에서 | 디렉터리에서 |
|---|---|---|
| `r` (4) | 내용 읽기 | 안의 파일 **목록** 보기 (`ls`) |
| `w` (2) | 내용 고치기 | 안에 파일 **만들기·지우기·이름 바꾸기** |
| `x` (1) | 실행하기 | 안으로 **들어가기** (`cd`) |

디렉터리의 `w`가 중요하다. 파일을 지울 수 있는지는 **파일 권한이 아니라 그 파일이 든 디렉터리의 w 권한**이 정한다.

## 7-3. chmod: 권한 바꾸기

숫자로: 소유자·그룹·기타 각각 r=4, w=2, x=1을 더한 세 자리.

| 숫자 | 권한 | 자주 쓰는 곳 |
|---|---|---|
| 755 | `rwxr-xr-x` | 실행 파일, 디렉터리 |
| 644 | `rw-r--r--` | 일반 파일 |
| 700 | `rwx------` | 나만 쓰는 디렉터리 |
| 600 | `rw-------` | 비밀 키, 비밀번호 파일 |
| 750 | `rwxr-x---` | 팀만 쓰는 스크립트 |

```term
user@ubuntu:~$ touch run.sh
user@ubuntu:~$ ls -l run.sh
-rw-rw-r-- 1 user user 0 Dec  3 16:10 run.sh
user@ubuntu:~$ chmod 755 run.sh
user@ubuntu:~$ ls -l run.sh
-rwxr-xr-x 1 user user 0 Dec  3 16:10 run.sh
user@ubuntu:~$ chmod g-x,o-rx run.sh       # 기호로: 그룹 x 빼고, 기타 r,x 빼기
user@ubuntu:~$ ls -l run.sh
-rwxr----- 1 user user 0 Dec  3 16:10 run.sh
user@ubuntu:~$ chmod u=rw,go= run.sh        # 소유자는 rw, 그룹·기타는 없음
user@ubuntu:~$ ls -l run.sh
-rw------- 1 user user 0 Dec  3 16:10 run.sh
```

기호 방식: **누구**(`u` 소유자, `g` 그룹, `o` 기타, `a` 모두) + **어떻게**(`+` 추가, `-` 빼기, `=` 정확히 이것만) + **무엇을**(`r` `w` `x`). 디렉터리와 안의 파일 전체에 적용하려면 `-R`.

:::warn chmod 777
"권한 에러가 나서 777로 바꿨더니 된다"는 해결이 아니다. 모든 사용자가 읽고 고치고 실행할 수 있게 문을 다 열어 둔 것이다. 웹 서버 업로드 폴더를 777로 두었다가 해킹 파일이 올라와 실행되는 사고가 실제로 흔하다. 필요한 사람에게 필요한 권한만 준다.
:::

## 7-4. chown: 주인 바꾸기

```term
root@ubuntu:~# chown kim report.txt            # 소유자만
root@ubuntu:~# chown kim:dev report.txt        # 소유자와 그룹
root@ubuntu:~# chown :dev report.txt           # 그룹만 (chgrp dev report.txt 와 같다)
root@ubuntu:~# chown -R www-data:www-data /var/www/html
```

소유자를 바꾸는 건 root만 할 수 있다.

## 7-5. umask: 기본 권한

새로 만든 파일은 처음부터 어떤 권한을 갖고 태어날까? 기준값(파일 666, 디렉터리 777)에서 **umask 값을 빼서** 정해진다.

```term
user@ubuntu:~$ umask
0002
user@ubuntu:~$ touch f.txt; mkdir d
user@ubuntu:~$ ls -ld f.txt d
drwxrwxr-x 2 user user 4096 Dec  3 16:20 d
-rw-rw-r-- 1 user user    0 Dec  3 16:20 f.txt
user@ubuntu:~$ umask 027
user@ubuntu:~$ touch g.txt; ls -l g.txt
-rw-r----- 1 user user 0 Dec  3 16:21 g.txt
```

| umask | 파일 (666 기준) | 디렉터리 (777 기준) |
|---|---|---|
| 002 | 664 `rw-rw-r--` | 775 `rwxrwxr-x` |
| 022 | 644 `rw-r--r--` | 755 `rwxr-xr-x` |
| 027 | 640 `rw-r-----` | 750 `rwxr-x---` |
| 077 | 600 `rw-------` | 700 `rwx------` |

파일은 기준이 666이라 처음부터 실행 권한(x)이 없다. 그래서 스크립트를 만들면 늘 `chmod +x`를 따로 해야 한다.

## 7-6. 특수 권한

| 권한 | 숫자 | 표시 | 의미 | 예 |
|---|---|---|---|---|
| SetUID | 4000 | 소유자 x 자리에 `s` | 실행하는 동안 **파일 소유자** 권한으로 실행 | `/usr/bin/passwd` |
| SetGID | 2000 | 그룹 x 자리에 `s` | 실행 시 그룹 권한 / 디렉터리면 새 파일이 그 그룹을 물려받음 | 팀 공유 폴더 |
| Sticky bit | 1000 | 기타 x 자리에 `t` | 디렉터리에서 **자기 파일만** 지울 수 있음 | `/tmp` |

```term
user@ubuntu:~$ ls -l /usr/bin/passwd
-rwsr-xr-x 1 root root 64152 May 30  2024 /usr/bin/passwd
user@ubuntu:~$ ls -ld /tmp
drwxrwxrwt 18 root root 4096 Dec  3 16:22 /tmp
user@ubuntu:~$ chmod 4755 myprog       # SetUID 걸기
user@ubuntu:~$ chmod 1777 shared       # Sticky bit
```

일반 사용자가 `passwd`로 자기 비밀번호를 바꿀 수 있는 이유가 SetUID다. 비밀번호가 저장된 `/etc/shadow`는 root만 쓸 수 있는데, `passwd` 프로그램이 실행되는 동안은 소유자인 root 권한으로 돌기 때문이다. 대문자 `S`나 `T`로 보이면 특수 권한은 걸렸는데 그 자리의 x가 없다는 뜻이다.

:::exam 권한 계산
`chmod 754` → `rwxr-xr--`, umask 022일 때 새 파일·디렉터리 권한, SetUID(4)·SetGID(2)·Sticky(1)의 숫자와 표시 위치, `find / -perm -4000`(SetUID 파일 찾기)은 매 회 나온다. 보안 점검에서도 SetUID 파일 목록 확인은 기본이다.
:::

:::q 7-1 | 숫자 ↔ 기호 | ★★
1. `chmod 640 a.txt` 후 `ls -l`에 보이는 권한은?
2. `rwxr-x--x`를 숫자로 쓰면?
3. `-rwsr-xr-x`를 숫자 네 자리로 쓰면?
:::

:::ans
1. `-rw-r-----` (6 = 4+2, 4 = 4, 0)
2. 751 (7, 4+1, 1)
3. 4755 (SetUID 4 + 755)
:::

:::q 7-2 | 지울 수 있을까 | ★★★
`/srv/share` 디렉터리 권한이 `drwxrwxrwt root root`이고, 그 안에 `kim`이 만든 `-rw-rw-rw- kim kim memo.txt`가 있다. 사용자 `lee`는 이 파일을 (1) 고칠 수 있는가, (2) 지울 수 있는가?
:::

:::ans
(1) 고칠 수 있다. 파일 권한에서 기타 사용자에게 `w`가 있다.
(2) 지울 수 없다. 디렉터리에 Sticky bit(`t`)가 있어서 파일 소유자(kim), 디렉터리 소유자, root만 지울 수 있다.

Sticky bit가 없었다면 디렉터리의 `w` 권한만으로 남의 파일도 지울 수 있다. `/tmp`처럼 모두가 쓰는 공용 디렉터리에 Sticky bit를 거는 이유다.
:::

:::q 7-3 | umask | ★★
umask가 `026`일 때 새로 만든 파일과 디렉터리의 권한을 기호로 쓰시오.
:::

:::ans
파일 `rw-r-----` (666 - 026 = 640), 디렉터리 `rwxr-x--x` (777 - 026 = 751).

정확히는 빼기가 아니라 "umask에 켜진 비트를 끈다"는 연산이라, 파일 기준 6(rw-)에서 2(w)를 끄면 4(r--)가 되고, 6(rw-)에서 6을 끄면 0이 된다. 예를 들어 umask 033일 때 파일은 666 - 033 = 633이 아니라 644다(원래 없는 x를 뺄 수는 없다). 시험에 이 함정이 나온다.
:::

# ch8 | 8 | 리다이렉션과 파이프 | 명령 조합
> 명령의 결과를 파일로 보내고, 다른 명령으로 흘려보낸다. 리눅스 명령의 진짜 힘은 조합에서 나온다.

## 8-1. 표준 입력·출력·에러

모든 명령에는 통로가 세 개 있다.

| 이름 | 번호 | 기본 연결 |
|---|---|---|
| 표준 입력 (stdin) | 0 | 키보드 |
| 표준 출력 (stdout) | 1 | 화면 |
| 표준 에러 (stderr) | 2 | 화면 |

## 8-2. 리다이렉션

| 기호 | 뜻 |
|---|---|
| `>` | 출력을 파일로 (**덮어쓰기**) |
| `>>` | 출력을 파일 끝에 **덧붙이기** |
| `2>` | 에러만 파일로 |
| `&>` 또는 `> 파일 2>&1` | 출력과 에러 모두 파일로 |
| `<` | 파일 내용을 입력으로 |
| `> /dev/null` | 출력을 버린다 |

```term
user@ubuntu:~$ echo "첫 줄" > note.txt
user@ubuntu:~$ echo "둘째 줄" >> note.txt
user@ubuntu:~$ cat note.txt
첫 줄
둘째 줄
user@ubuntu:~$ ls /etc/hostname /nope > ok.txt 2> err.txt
user@ubuntu:~$ cat ok.txt
/etc/hostname
user@ubuntu:~$ cat err.txt
ls: cannot access '/nope': No such file or directory
user@ubuntu:~$ find / -name "*.conf" 2>/dev/null | head -3
/etc/ld.so.conf
/etc/adduser.conf
/etc/sysctl.conf
```

`2>/dev/null`은 "Permission denied" 같은 에러를 숨기고 결과만 보고 싶을 때 자주 쓴다. `/dev/null`은 넣는 건 뭐든 사라지는 블랙홀 파일이다.

:::warn > 한 번에 파일이 비워진다
`sort data.txt > data.txt`처럼 같은 파일을 읽으면서 `>`로 쓰면, 셸이 명령을 실행하기 **전에** 파일을 먼저 비워 버려서 결과가 빈 파일이 된다. 결과는 다른 파일로 받은 뒤 `mv`로 바꾼다.
:::

## 8-3. 파이프 |

`A | B`는 A의 출력을 B의 입력으로 넘긴다. 작은 명령을 레고처럼 이어 붙인다.

```term
user@ubuntu:~$ ls /etc | wc -l                 # /etc 안 항목 수
196
user@ubuntu:~$ cat /etc/passwd | grep bash     # bash 쓰는 계정
root:x:0:0:root:/root:/bin/bash
user:x:1000:1000:User,,,:/home/user:/bin/bash
user@ubuntu:~$ history | grep apt | tail -3
```

## 8-4. 파이프와 짝꿍 명령들

| 명령 | 하는 일 |
|---|---|
| `grep 패턴` | 패턴이 든 줄만 |
| `sort` | 정렬 (`-n` 숫자, `-r` 역순, `-k2` 2번째 칸 기준, `-t:` 구분자) |
| `uniq` | 연속된 중복 제거 (`-c` 개수 세기). 보통 `sort` 다음에 |
| `cut` | 칸 자르기 (`-d:` 구분자, `-f1,3` 1·3번째 칸) |
| `wc` | 줄(`-l`)·단어(`-w`)·글자(`-c`) 수 |
| `head`, `tail` | 앞·뒤 몇 줄 |
| `tr` | 글자 바꾸기 (`tr a-z A-Z`) |
| `tee 파일` | 화면에도 보여 주고 파일에도 저장 |

실습용 로그 파일을 만들어 보자.

```term
user@ubuntu:~$ printf "10.0.0.1 GET /index 200\n10.0.0.2 GET /login 404\n10.0.0.1 POST /login 200\n10.0.0.3 GET /admin 404\n10.0.0.1 GET /index 200\n" > access.log
user@ubuntu:~$ cut -d' ' -f1 access.log | sort | uniq -c | sort -rn
      3 10.0.0.1
      1 10.0.0.3
      1 10.0.0.2
user@ubuntu:~$ grep ' 404$' access.log | cut -d' ' -f3
/login
/admin
user@ubuntu:~$ cut -d: -f1,7 /etc/passwd | head -3
root:/bin/bash
daemon:/usr/sbin/nologin
bin:/usr/sbin/nologin
user@ubuntu:~$ echo hello | tr a-z A-Z
HELLO
```

첫 번째 조합 `cut | sort | uniq -c | sort -rn`은 "가장 많이 나온 것 순위"를 뽑는 공식이다. 접속 IP 순위, 많이 쓴 명령 순위 등에 그대로 쓴다. `uniq`는 **바로 붙어 있는** 중복만 합치기 때문에 반드시 `sort`를 먼저 한다.

:::q 8-1 | 리다이렉션 | ★★
다음 명령을 차례로 실행한 뒤 `cat out.txt`의 결과는?

```term
$ echo A > out.txt
$ echo B >> out.txt
$ echo C > out.txt
$ echo D >> out.txt
```
:::

:::ans
```text
C
D
```

세 번째 `>`가 파일을 비우고 C를 썼고, 네 번째 `>>`가 D를 덧붙였다.
:::

:::q 8-2 | 파이프 조합 | ★★★
`/etc/passwd`에서 로그인 셸(7번째 칸)별로 몇 개의 계정이 쓰는지, 많은 순으로 출력하는 명령을 한 줄로 쓰시오.
:::

:::ans
```term
$ cut -d: -f7 /etc/passwd | sort | uniq -c | sort -rn
     22 /usr/sbin/nologin
      2 /bin/bash
      1 /bin/sync
```

(숫자는 시스템마다 다르다.) 칸 자르기 → 정렬 → 개수 세기 → 개수 기준 역순 정렬. 8-4의 공식 그대로다.
:::

:::q 8-3 | 에러 숨기기 | ★★
일반 사용자로 `find / -name "*.log"`를 하면 "Permission denied"가 잔뜩 섞여 나온다. 에러는 버리고 결과는 `logs.txt`에 저장하는 명령을 쓰시오.
:::

:::ans
```term
$ find / -name "*.log" 2>/dev/null > logs.txt
```

`2>`는 에러 통로(2번)만 따로 보낸다. 순서는 바뀌어도(`> logs.txt 2>/dev/null`) 같다.
:::

# ch9 | 9 | 찾기와 텍스트 처리 | 명령 조합
> find로 파일을, grep으로 내용을 찾는다. sed와 awk는 맛만 보고 가자.

## 9-1. find: 파일 찾기

```text
find  [어디서]  [조건]  [할 일]
```

| 조건 | 뜻 |
|---|---|
| `-name "*.log"` | 이름 (대소문자 무시는 `-iname`) |
| `-type f` / `-type d` | 파일 / 디렉터리 |
| `-size +100M` | 100MB보다 큰 (`-1k`는 1KB 미만) |
| `-mtime -7` | 7일 이내 수정 (`+30`은 30일보다 오래) |
| `-user kim` | 소유자 |
| `-perm 644` / `-perm -4000` | 권한이 정확히 644 / SetUID가 걸린 |
| `-empty` | 빈 파일·디렉터리 |

```term
user@ubuntu:~$ find ~ -name "*.txt" -type f
user@ubuntu:~$ find /var/log -name "*.log" -mtime -1
root@ubuntu:~# find / -size +500M 2>/dev/null          # 디스크를 잡아먹는 큰 파일
root@ubuntu:~# find /usr/bin -perm -4000                # SetUID 파일 점검
/usr/bin/passwd
/usr/bin/sudo
/usr/bin/su
...
root@ubuntu:~# find /tmp -name "*.tmp" -mtime +7 -delete       # 7일 지난 임시 파일 삭제
root@ubuntu:~# find /srv -type f -exec chmod 644 {} \;          # 찾은 파일마다 명령 실행
```

`-exec 명령 {} \;`에서 `{}`는 찾은 파일 이름 자리, `\;`는 명령의 끝 표시다.

## 9-2. grep: 내용 찾기

| 옵션 | 뜻 |
|---|---|
| `-i` | 대소문자 무시 |
| `-v` | 패턴이 **없는** 줄 |
| `-n` | 줄 번호 표시 |
| `-c` | 맞는 줄 개수 |
| `-r` | 디렉터리 아래 모든 파일 |
| `-l` | 맞는 내용이 있는 파일 이름만 |
| `-w` | 단어 단위로 |
| `-E` | 확장 정규식 (`\|`, `+`, `?`, `{}`) |

```term
user@ubuntu:~$ grep -n 404 access.log
2:10.0.0.2 GET /login 404
4:10.0.0.3 GET /admin 404
user@ubuntu:~$ grep -c 'GET' access.log
4
user@ubuntu:~$ grep -v '^#' /etc/ssh/sshd_config | grep -v '^$' | head -3
Include /etc/ssh/sshd_config.d/*.conf
KbdInteractiveAuthentication no
UsePAM yes
user@ubuntu:~$ grep -E 'admin|login' access.log
10.0.0.2 GET /login 404
10.0.0.1 POST /login 200
10.0.0.3 GET /admin 404
```

세 번째 명령은 설정 파일에서 **주석(`#`으로 시작)과 빈 줄을 빼고** 실제 설정만 보는 관용구다. 정말 자주 쓴다.

## 9-3. 정규 표현식 기초

| 기호 | 뜻 | 예 |
|---|---|---|
| `^` | 줄의 시작 | `^root` |
| `$` | 줄의 끝 | `bash$` |
| `.` | 아무 글자 하나 | `r..t` |
| `*` | 앞 글자 0번 이상 | `ab*c` → ac, abc, abbc |
| `[abc]` | 괄호 안 하나 | `[Ss]erver` |
| `[^0-9]` | 숫자가 아닌 것 | |
| `+` | 앞 글자 1번 이상 (`-E`) | `[0-9]+` |
| `\|` | 또는 (`-E`) | `error\|fail` |

와일드카드(4장)와 헷갈리지 말자. 와일드카드의 `*`는 "아무 글자 여러 개"지만, 정규식의 `*`는 "바로 앞 글자의 반복"이다.

## 9-4. sed와 awk 맛보기

`sed`는 줄 단위 편집기다. 주로 **찾아 바꾸기**에 쓴다.

```term
user@ubuntu:~$ echo "hello world" | sed 's/world/linux/'
hello linux
user@ubuntu:~$ sed -n '2,3p' access.log               # 2~3번째 줄만
10.0.0.2 GET /login 404
10.0.0.1 POST /login 200
user@ubuntu:~$ sed 's/404/NOT_FOUND/g' access.log | head -2
10.0.0.1 GET /index 200
10.0.0.2 GET /login NOT_FOUND
user@ubuntu:~$ sed -i.bak 's/Port 22/Port 2222/' sshd_config     # 원본 수정 + .bak 백업
```

`awk`는 칸(필드)으로 나눠 처리하는 데 강하다. `$1`, `$2`는 1번째·2번째 칸, `$0`은 줄 전체, `NR`은 줄 번호, `NF`는 칸 개수다.

```term
user@ubuntu:~$ awk '{print $1, $4}' access.log | head -2
10.0.0.1 200
10.0.0.2 404
user@ubuntu:~$ awk '$4 == 404 {print NR": "$3}' access.log
2: /login
4: /admin
user@ubuntu:~$ awk -F: '$3 >= 1000 {print $1}' /etc/passwd
nobody
user
```

마지막 명령은 UID가 1000 이상인 계정(사람 계정)을 뽑는다. `nobody`는 UID가 65534라 같이 나온다.

:::q 9-1 | find 조건 | ★★
다음 조건으로 파일을 찾는 명령을 쓰시오.

1. `/home` 아래에서 이름이 `.bak`으로 끝나는 파일
2. `/var` 아래에서 크기가 100MB를 넘는 파일
3. `/` 아래 모든 SetUID 파일 (에러는 숨기기)
:::

:::ans
1. `find /home -type f -name "*.bak"`
2. `find /var -type f -size +100M`
3. `find / -perm -4000 2>/dev/null`

`-name` 뒤 패턴은 따옴표로 감싸야 한다. 안 감싸면 셸이 현재 디렉터리의 파일 이름으로 `*.bak`을 먼저 바꿔 버려서 엉뚱하게 찾는다.
:::

:::q 9-2 | grep 옵션 | ★★
`app.log`에서 다음을 하는 명령을 쓰시오.

1. `error`가 들어간 줄을 대소문자 구분 없이, 줄 번호와 함께
2. `DEBUG`가 **없는** 줄만
3. `error`가 몇 줄인지 개수만
:::

:::ans
1. `grep -in error app.log`
2. `grep -v DEBUG app.log`
3. `grep -c error app.log`
:::

:::q 9-3 | 정규식 | ★★★
다음 중 `grep '^a.*z$'`에 걸리는 줄을 모두 고르시오.

1. `az`  2. `abcz`  3. `baz`  4. `a z`  5. `abz!`
:::

:::ans
1, 2, 4.

`^a`로 시작하고, 아무 글자(`.`)가 0개 이상(`*`) 이어지고, `z$`로 끝나야 한다. 3은 b로 시작해서, 5는 `!`로 끝나서 빠진다. 4의 빈칸도 "아무 글자"에 포함된다.
:::

# ch10 | 10 | 프로세스와 작업 관리 | 시스템 관리
> 실행 중인 프로그램을 보고, 멈추고, 끝낸다. 서버가 느릴 때 가장 먼저 보는 곳.

## 10-1. 프로세스 보기

실행 중인 프로그램 하나하나를 **프로세스**라고 하고, 각각 고유 번호 **PID**가 있다.

```term
user@ubuntu:~$ ps
    PID TTY          TIME CMD
   2301 pts/0    00:00:00 bash
   2388 pts/0    00:00:00 ps
user@ubuntu:~$ ps aux | head -3
USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root           1  0.0  0.3  22044 12988 ?        Ss   15:01   0:01 /sbin/init
root           2  0.0  0.0      0     0 ?        S    15:01   0:00 [kthreadd]
user@ubuntu:~$ ps -ef | grep nginx
user@ubuntu:~$ pstree | head -5
```

| 명령 | 용도 |
|---|---|
| `ps aux` / `ps -ef` | 모든 프로세스 (BSD식 / 유닉스식 옵션) |
| `top` | 실시간 CPU·메모리 순위 (`q` 종료, `P` CPU순, `M` 메모리순, `k` 종료시키기) |
| `htop` | top의 보기 좋은 버전 (설치 필요) |
| `pstree` | 부모-자식 관계를 나무로 |
| `pgrep 이름` | 이름으로 PID 찾기 |

PID 1번은 부팅할 때 가장 먼저 실행되어 나머지 모든 프로세스의 조상이 되는 프로세스다. 요즘 배포판에서는 **systemd**다(15장).

`STAT` 칸: `R` 실행 중, `S` 대기(잠듦), `T` 정지, `Z` 좀비(끝났는데 부모가 정리하지 않은 프로세스).

## 10-2. 시그널과 kill

`kill`은 이름과 달리 프로세스에 **신호(시그널)** 를 보내는 명령이다. 어떤 신호를 보내느냐에 따라 끝내기도, 멈추기도, 설정을 다시 읽게 하기도 한다.

| 번호 | 이름 | 뜻 |
|---|---|---|
| 1 | SIGHUP | 설정 다시 읽기 (데몬) / 터미널 끊김 |
| 2 | SIGINT | 인터럽트 = <kbd>Ctrl</kbd>+<kbd>C</kbd> |
| 9 | SIGKILL | **강제** 종료 (무시할 수 없다) |
| 15 | SIGTERM | 정상 종료 요청 (**kill 기본값**) |
| 18 | SIGCONT | 멈춘 프로세스 계속 |
| 19 | SIGSTOP | 일시 정지 (무시할 수 없다) |
| 20 | SIGTSTP | 일시 정지 = <kbd>Ctrl</kbd>+<kbd>Z</kbd> |

```term
user@ubuntu:~$ sleep 1000 &
[1] 2450
user@ubuntu:~$ kill 2450              # 15번 SIGTERM: "정리하고 끝내 주세요"
[1]+  Terminated              sleep 1000
user@ubuntu:~$ kill -9 2471           # 응답이 없을 때만 강제로
user@ubuntu:~$ pkill -f myapp.py      # 이름으로 찾아서 종료
user@ubuntu:~$ kill -l                # 시그널 목록
```

먼저 15번으로 정상 종료를 요청하고, 끝나지 않을 때만 9번을 쓴다. 9번은 프로그램이 저장·정리할 기회 없이 바로 죽이기 때문에 데이터가 깨질 수 있다.

## 10-3. 포그라운드와 백그라운드

| 명령·키 | 뜻 |
|---|---|
| `명령 &` | 백그라운드로 실행 (터미널을 바로 돌려받음) |
| <kbd>Ctrl</kbd>+<kbd>Z</kbd> | 지금 프로그램 일시 정지 |
| `jobs` | 이 터미널의 작업 목록 |
| `bg %1` | 1번 작업을 백그라운드에서 계속 |
| `fg %1` | 1번 작업을 앞으로 가져오기 |
| `nohup 명령 &` | 로그아웃해도 계속 실행 |

```term
user@ubuntu:~$ sleep 300
^Z
[1]+  Stopped                 sleep 300
user@ubuntu:~$ bg %1
[1]+ sleep 300 &
user@ubuntu:~$ jobs
[1]+  Running                 sleep 300 &
user@ubuntu:~$ nohup python3 server.py > server.log 2>&1 &
```

터미널을 닫으면 그 터미널에서 실행한 프로그램은 같이 종료된다(SIGHUP를 받기 때문). 계속 돌려야 하면 `nohup`을 쓰거나, 제대로 하려면 15장의 서비스로 등록한다.

## 10-4. 우선순위 nice

nice 값은 -20(가장 높은 우선순위)부터 19(가장 낮은)까지, 기본 0이다. 값이 클수록 다른 프로세스에 CPU를 "양보"한다(nice하다).

```term
user@ubuntu:~$ nice -n 10 tar czf backup.tar.gz /home/user    # 낮은 우선순위로 실행
root@ubuntu:~# renice -n -5 -p 2450                            # 실행 중인 프로세스 조정
```

우선순위를 높이는 것(음수)은 root만 할 수 있다.

## 10-5. 시스템 상태

```term
user@ubuntu:~$ uptime
 16:40:12 up  1:39,  2 users,  load average: 0.08, 0.12, 0.10
user@ubuntu:~$ free -h
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.1Gi       1.6Gi        12Mi       1.3Gi       2.7Gi
Swap:          1.0Gi          0B       1.0Gi
```

load average 세 숫자는 1분·5분·15분 평균 부하다. CPU 코어 수보다 계속 크면 서버가 버거워하는 것이다. 메모리는 `free`보다 `available`을 보는 게 정확하다. 리눅스는 남는 메모리를 캐시(buff/cache)로 쓰다가 필요하면 돌려준다.

:::exam 프로세스
시그널 번호(1, 2, 9, 15, 18, 19, 20)와 이름, kill 기본 시그널은 15, nice 범위(-20~19)와 기본값 0, `jobs` `fg` `bg` `&` `nohup`, `ps`의 STAT 값, 좀비 프로세스가 자주 나온다.
:::

:::q 10-1 | 시그널 | ★★
1. `kill 1234`는 몇 번 시그널을 보내는가?
2. 데몬이 재시작 없이 설정 파일을 다시 읽게 할 때 보내는 시그널 번호는?
3. 어떤 방법으로도 무시하거나 가로챌 수 없는 시그널 두 개는?
:::

:::ans
1. 15 (SIGTERM)
2. 1 (SIGHUP)
3. 9 (SIGKILL)와 19 (SIGSTOP)
:::

:::q 10-2 | 작업 제어 | ★★
`python3 crawl.py`를 실행했는데 오래 걸린다. 끄지 않고 백그라운드로 보내서 터미널을 다시 쓰고 싶다. 순서대로 무엇을 누르고 치는가?
:::

:::ans
<kbd>Ctrl</kbd>+<kbd>Z</kbd>로 일시 정지 → `bg`로 백그라운드에서 계속 실행.

처음부터 `python3 crawl.py &`로 실행했다면 이 과정이 필요 없다. 로그아웃 후에도 돌아야 하면 처음부터 `nohup python3 crawl.py > crawl.log 2>&1 &`로 실행한다.
:::

# ch11 | 11 | 패키지 관리 | 시스템 관리
> 프로그램 설치·업데이트·삭제. 데비안 계열은 apt, 레드햇 계열은 dnf.

## 11-1. 패키지와 저장소

리눅스에서 프로그램은 **패키지** 단위로 설치한다. 인터넷의 **저장소(repository)** 에서 패키지를 받아 오고, 그 프로그램이 필요로 하는 다른 패키지(**의존성**)도 알아서 같이 설치해 준다.

| 할 일 | Ubuntu (apt) | Rocky (dnf) |
|---|---|---|
| 패키지 목록 새로고침 | `apt update` | (자동) `dnf check-update` |
| 설치 | `apt install nginx` | `dnf install nginx` |
| 삭제 | `apt remove nginx` | `dnf remove nginx` |
| 설정까지 삭제 | `apt purge nginx` | |
| 전체 업그레이드 | `apt upgrade` | `dnf upgrade` |
| 검색 | `apt search nginx` | `dnf search nginx` |
| 정보 | `apt show nginx` | `dnf info nginx` |
| 설치된 목록 | `apt list --installed` | `dnf list installed` |
| 안 쓰는 의존성 정리 | `apt autoremove` | `dnf autoremove` |

```term
user@ubuntu:~$ sudo apt update
user@ubuntu:~$ sudo apt install -y tree
user@ubuntu:~$ tree -L 1 /etc | head -5
/etc
├── adduser.conf
├── alternatives
├── apparmor.d
├── apt
```

`apt update`는 "어떤 패키지가 있는지 목록만 새로 받아 오기"이고, 실제로 프로그램을 새 버전으로 바꾸는 건 `apt upgrade`다. 이름이 비슷해서 많이 헷갈린다.

## 11-2. 패키지 파일을 직접 다루기

인터넷 저장소가 아니라 `.deb`, `.rpm` 파일을 직접 받아 설치할 때는 저수준 도구를 쓴다. 다만 이 도구들은 의존성을 자동으로 해결하지 않는다.

| 할 일 | dpkg (.deb) | rpm (.rpm) |
|---|---|---|
| 설치 | `dpkg -i 파일.deb` | `rpm -ivh 파일.rpm` |
| 업그레이드 | `dpkg -i` | `rpm -Uvh 파일.rpm` |
| 삭제 | `dpkg -r 이름` | `rpm -e 이름` |
| 설치된 목록 | `dpkg -l` | `rpm -qa` |
| 패키지 정보 | `dpkg -s 이름` | `rpm -qi 이름` |
| 패키지가 설치한 파일 | `dpkg -L 이름` | `rpm -ql 이름` |
| 이 파일은 어느 패키지 것? | `dpkg -S /bin/ls` | `rpm -qf /bin/ls` |

요즘은 `.deb` 파일도 `apt install ./파일.deb`로 설치하면 의존성까지 해결해 준다.

:::exam 패키지
rpm 옵션(`-i` 설치, `-U` 업그레이드, `-e` 삭제, `-q` 질의, `-v` 자세히, `-h` 진행 표시, `-qa`, `-qi`, `-ql`, `-qf`), yum/dnf와 apt-get/apt 명령, dpkg 옵션이 매회 출제된다. 소스 설치 3단계 `./configure` → `make` → `make install`도 나온다.
:::

:::q 11-1 | 명령 고르기 | ★
Ubuntu 서버에서 다음 작업을 하는 명령을 쓰시오.

1. 저장소의 패키지 목록 새로 받기
2. `htop` 설치
3. 설치된 모든 패키지를 최신으로 올리기
:::

:::ans
1. `sudo apt update`
2. `sudo apt install htop`
3. `sudo apt upgrade`

1번을 안 하고 2번을 하면 오래된 목록을 기준으로 받으려다 "Unable to locate package"나 404 에러가 날 수 있다. 새 서버에서는 늘 `update`부터.
:::

:::q 11-2 | rpm | ★★
Rocky Linux에서 `/usr/bin/ssh` 파일이 어떤 패키지에 들어 있는지 알아보는 명령은?
:::

:::ans
`rpm -qf /usr/bin/ssh` (또는 `dnf provides /usr/bin/ssh`). 결과로 `openssh-clients-...` 같은 패키지 이름이 나온다. 데비안 계열은 `dpkg -S /usr/bin/ssh`.
:::
