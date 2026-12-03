# ch12 | 12 | 압축과 아카이브 | 시스템 관리
> 여러 파일을 하나로 묶는 것(tar)과 크기를 줄이는 것(gzip)은 다른 일이다.

## 12-1. 묶기와 압축

| 단계 | 도구 | 결과 |
|---|---|---|
| 여러 파일을 하나로 **묶기** | `tar` | `backup.tar` |
| 하나의 파일을 **압축** | `gzip`, `bzip2`, `xz` | `.gz`, `.bz2`, `.xz` |
| 둘 다 | `tar` + 옵션 | `backup.tar.gz` (= `.tgz`) |

윈도우의 zip은 묶기와 압축을 한 번에 하지만, 리눅스 전통 방식은 tar로 묶은 다음 gzip으로 압축한다. tar 옵션 하나로 두 단계를 같이 처리한다.

## 12-2. tar

| 옵션 | 뜻 |
|---|---|
| `c` | 만들기 (create) |
| `x` | 풀기 (extract) |
| `t` | 목록 보기 |
| `v` | 처리하는 파일 이름 보여 주기 |
| `f 파일` | 아카이브 파일 이름 (**옵션 맨 끝에**) |
| `z` / `j` / `J` | gzip / bzip2 / xz 압축 |
| `-C 디렉터리` | 풀 위치 지정 |

```term
user@ubuntu:~$ mkdir -p proj/src && echo "main" > proj/src/main.c && echo "readme" > proj/README
user@ubuntu:~$ tar czvf proj.tar.gz proj
proj/
proj/src/
proj/src/main.c
proj/README
user@ubuntu:~$ tar tzf proj.tar.gz
proj/
proj/src/
proj/src/main.c
proj/README
user@ubuntu:~$ mkdir restore && tar xzf proj.tar.gz -C restore
user@ubuntu:~$ ls restore/proj
README  src
```

외우는 법: **c**reate **z**ip **v**erbose **f**ile = `czvf`, e**x**tract = `xzvf`. `f`는 바로 뒤에 파일 이름이 와야 해서 항상 마지막에 둔다.

## 12-3. 압축 도구 비교

| 도구 | 압축 | 풀기 | 확장자 | tar 옵션 | 특징 |
|---|---|---|---|---|---|
| gzip | `gzip 파일` | `gunzip`, `gzip -d` | `.gz` | `z` | 빠름, 가장 흔함 |
| bzip2 | `bzip2 파일` | `bunzip2` | `.bz2` | `j` | gzip보다 잘 줄고 느림 |
| xz | `xz 파일` | `unxz` | `.xz` | `J` | 가장 잘 줄고 가장 느림 |
| zip | `zip -r a.zip 폴더` | `unzip a.zip` | `.zip` | - | 윈도우와 주고받을 때 |

`gzip memo.txt`를 하면 원본 `memo.txt`는 사라지고 `memo.txt.gz`만 남는다. 원본을 남기려면 `-k` 옵션을 쓴다.

:::exam 압축 명령
tar 옵션 조합(`cvf`, `xvf`, `tvf`, `z`/`j`/`J`), 압축 효율 순서(xz > bzip2 > gzip), gzip은 원본을 지운다는 점, `compress`/`uncompress`(.Z)도 보기로 나온다.
:::

:::q 12-1 | tar 명령 | ★★
1. `/etc` 디렉터리를 bzip2로 압축한 `etc.tar.bz2`로 만드는 명령
2. `site.tar.gz`를 `/var/www`에 푸는 명령
3. `logs.tar.xz` 안의 파일 목록만 보는 명령
:::

:::ans
1. `tar cjvf etc.tar.bz2 /etc`
2. `tar xzvf site.tar.gz -C /var/www`
3. `tar tJvf logs.tar.xz`

요즘 GNU tar는 풀 때 압축 종류를 알아서 판단해서 `tar xf 파일`만 해도 된다. 시험에서는 옵션을 정확히 쓰는 문제가 나오니 `z`, `j`, `J` 구분은 외워 두자.
:::

# ch13 | 13 | 디스크와 파일 시스템 | 시스템 관리
> 디스크를 붙이고, 나누고, 포맷하고, 디렉터리에 연결한다.

## 13-1. 사용량 보기

```term
user@ubuntu:~$ df -h
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2        40G   12G   26G  32% /
/dev/sda1       1.1G  6.1M  1.1G   1% /boot/efi
tmpfs           1.9G     0  1.9G   0% /dev/shm
user@ubuntu:~$ du -sh /var/log
86M	/var/log
user@ubuntu:~$ du -h --max-depth=1 /var | sort -hr | head -3
1.6G	/var
1.1G	/var/lib
312M	/var/cache
```

| 명령 | 질문 |
|---|---|
| `df -h` | 디스크(파일 시스템)마다 얼마나 찼나? |
| `du -sh 경로` | 이 디렉터리가 얼마나 차지하나? |

"디스크가 꽉 찼다"는 알림이 오면 `df -h`로 어느 디스크인지 보고, `du`로 어느 디렉터리가 큰지 좁혀 간다. 범인은 대부분 로그(`/var/log`)다.

## 13-2. 장치 이름

| 이름 | 장치 |
|---|---|
| `/dev/sda`, `/dev/sdb` | 첫째·둘째 SATA/SCSI/USB 디스크 |
| `/dev/sda1`, `/dev/sda2` | sda의 첫째·둘째 파티션 |
| `/dev/nvme0n1`, `/dev/nvme0n1p1` | NVMe SSD와 그 파티션 |
| `/dev/vda` | 가상 머신의 가상 디스크 |

```term
user@ubuntu:~$ lsblk
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sda      8:0    0   40G  0 disk
├─sda1   8:1    0  1.1G  0 part /boot/efi
└─sda2   8:2    0 38.9G  0 part /
sdb      8:16   0   10G  0 disk
```

`sdb`는 새로 붙인 빈 디스크다. 파티션도 마운트 지점도 없다.

## 13-3. 새 디스크 붙이기 4단계

가상 머신에 10GB 디스크를 하나 추가했다고 해 보자. ① 파티션 → ② 포맷 → ③ 마운트 → ④ 재부팅 후에도 유지.

```term
root@ubuntu:~# fdisk /dev/sdb          # ① 파티션 만들기 (n → p → Enter... → w)
root@ubuntu:~# mkfs.ext4 /dev/sdb1     # ② ext4 파일 시스템으로 포맷
root@ubuntu:~# mkdir /data
root@ubuntu:~# mount /dev/sdb1 /data   # ③ /data에 연결
root@ubuntu:~# df -h /data
Filesystem      Size  Used Avail Use% Mounted on
/dev/sdb1       9.8G   24K  9.3G   1% /data
root@ubuntu:~# blkid /dev/sdb1
/dev/sdb1: UUID="3f1c2a9e-7b4d-4f0e-9a51-2c8d6e0b1f77" TYPE="ext4"
```

`fdisk` 안에서 쓰는 키: `n` 새 파티션, `p` 목록, `d` 삭제, `t` 종류 변경, `w` 저장 후 종료, `q` 저장 안 하고 종료. 2TB 넘는 디스크는 `gdisk`나 `parted`(GPT 방식)를 쓴다.

:::warn 포맷 대상을 두 번 확인
`mkfs`는 그 파티션의 데이터를 전부 지운다. `/dev/sdb1`을 `/dev/sda1`로 잘못 쓰면 운영체제가 날아간다. 실행 전에 `lsblk`로 이름과 크기를 꼭 확인하자.
:::

## 13-4. /etc/fstab: 부팅할 때 자동 마운트

`mount`는 재부팅하면 풀린다. 계속 유지하려면 `/etc/fstab`에 한 줄 추가한다.

```text
UUID=3f1c2a9e-7b4d-4f0e-9a51-2c8d6e0b1f77  /data  ext4  defaults  0  2
```

| 칸 | 값 | 뜻 |
|---|---|---|
| 1 | `UUID=...` | 장치 (이름 대신 바뀌지 않는 UUID 권장) |
| 2 | `/data` | 마운트 지점 |
| 3 | `ext4` | 파일 시스템 종류 |
| 4 | `defaults` | 마운트 옵션 (`ro` 읽기 전용, `noexec` 실행 금지 등) |
| 5 | `0` | dump 백업 여부 (0 안 함) |
| 6 | `2` | 부팅 시 fsck 검사 순서 (루트 1, 나머지 2, 검사 안 함 0) |

```term
root@ubuntu:~# mount -a        # fstab을 다시 읽어 마운트 (오타 확인용)
```

:::warn fstab 오타는 부팅을 막는다
fstab에 틀린 줄이 있으면 다음 부팅 때 긴급 모드로 빠질 수 있다. 고친 뒤 재부팅하기 **전에** `mount -a`를 해서 에러가 없는지 반드시 확인한다.
:::

## 13-5. 파일 시스템 종류

| 종류 | 특징 |
|---|---|
| ext4 | Ubuntu 기본. 안정적, 저널링 지원 |
| xfs | Rocky/RHEL 기본. 큰 파일·대용량에 강함 |
| btrfs | 스냅샷, 압축 기능 |
| vfat, exfat | USB 메모리, 윈도우 호환 |
| swap | 메모리가 모자랄 때 쓰는 디스크 공간 |
| tmpfs | 메모리 위의 임시 파일 시스템 |

**저널링**은 파일을 쓰기 전에 "이제 이걸 쓸 거다"라는 기록(저널)을 먼저 남겨, 쓰는 도중 전원이 나가도 빠르게 복구하는 기능이다. ext2에는 없고 ext3부터 있다.

:::exam 디스크
fstab 6개 필드 순서, `mount`/`umount`(언마운트 철자에 n이 없다), `mkfs -t ext4`, `fsck`/`e2fsck`, 파일 시스템별 특징(ext2 저널링 없음, ext3 저널링, ext4 대용량), `df`·`du` 옵션, 디스크 쿼터(`quota`, `edquota`, `repquota`), RAID 0·1·5·6 특징과 LVM(PV → VG → LV) 개념이 자주 나온다.
:::

:::q 13-1 | fstab 해석 | ★★
다음 fstab 줄에 대해 답하시오.

```text
/dev/sdc1  /backup  xfs  defaults,noexec  0  0
```

1. 어디에 마운트되는가?
2. 이 디스크에 있는 프로그램을 실행할 수 있는가?
3. 부팅 시 파일 시스템 검사를 하는가?
:::

:::ans
1. `/backup`
2. 없다. `noexec` 옵션 때문에 실행 권한이 있어도 실행이 막힌다. 백업·업로드용 디스크에 해킹 파일이 올라와도 실행되지 않게 하는 보안 설정이다.
3. 하지 않는다. 6번째 칸이 0이다.
:::

:::q 13-2 | 순서 맞추기 | ★★
새 디스크 `/dev/sdb`를 `/data`에서 쓰기까지의 작업을 순서대로 나열하시오.

가. `mount /dev/sdb1 /data`
나. `/etc/fstab`에 등록
다. `fdisk /dev/sdb`로 파티션 생성
라. `mkfs.ext4 /dev/sdb1`
:::

:::ans
다 → 라 → 가 → 나.

파티션을 나누고, 그 위에 파일 시스템을 만들고(포맷), 디렉터리에 연결하고, 재부팅 후에도 유지되게 등록한다. 집으로 치면 방을 나누고, 바닥을 깔고, 문을 달고, 주소를 등록하는 순서다.
:::

# ch14 | 14 | 네트워크 기초 명령 | 서버 운영
> 내 서버의 IP를 보고, 연결을 확인하고, 다른 서버에 접속한다.

## 14-1. IP 주소 보기

```term
user@ubuntu:~$ ip addr
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN
    inet 127.0.0.1/8 scope host lo
2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP
    link/ether 08:00:27:3a:5b:7c brd ff:ff:ff:ff:ff:ff
    inet 192.168.0.10/24 brd 192.168.0.255 scope global dynamic enp0s3
user@ubuntu:~$ ip route
default via 192.168.0.1 dev enp0s3 proto dhcp
192.168.0.0/24 dev enp0s3 proto kernel scope link src 192.168.0.10
```

| 확인할 것 | 위 결과에서 |
|---|---|
| 랜카드 이름 | `enp0s3` (`lo`는 자기 자신용 가상 장치) |
| IP 주소 / 서브넷 | `192.168.0.10/24` |
| MAC 주소 | `08:00:27:3a:5b:7c` |
| 기본 게이트웨이 | `192.168.0.1` |

예전 명령 `ifconfig`, `route`, `netstat`은 `net-tools` 패키지에 있고, 요즘은 `ip`, `ss`로 바뀌었다. 시험에는 둘 다 나온다.

## 14-2. 연결 확인

```term
user@ubuntu:~$ ping -c 3 8.8.8.8
PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=117 time=31.2 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=117 time=30.8 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=117 time=31.0 ms
user@ubuntu:~$ ping -c 1 google.com
user@ubuntu:~$ curl -I https://example.com
HTTP/2 200
content-type: text/html
user@ubuntu:~$ ss -tlnp
State   Recv-Q  Send-Q  Local Address:Port  Peer Address:Port  Process
LISTEN  0       511           0.0.0.0:80         0.0.0.0:*      users:(("nginx",pid=812,fd=6))
LISTEN  0       128           0.0.0.0:22         0.0.0.0:*      users:(("sshd",pid=640,fd=3))
```

인터넷이 안 될 때는 순서대로 좁혀 간다.

1. `ping 게이트웨이` 실패 → 내 서버 랜 설정이나 선 문제
2. `ping 8.8.8.8` 실패 → 공유기·외부 회선 문제
3. `ping google.com`만 실패 → **DNS** 문제 (`/etc/resolv.conf` 확인)
4. 다 되는데 웹만 안 됨 → 방화벽이나 웹 서버(`ss -tlnp`로 80 포트가 열려 있는지)

`ss -tlnp`: `t` TCP, `l` 대기(LISTEN) 중인 것만, `n` 포트를 숫자로, `p` 프로세스 이름까지.

## 14-3. 주요 설정 파일

| 파일 | 내용 |
|---|---|
| `/etc/hostname` | 컴퓨터 이름 (`hostnamectl set-hostname web01`로 변경) |
| `/etc/hosts` | 이름 ↔ IP를 직접 적어 두는 곳 (DNS보다 먼저 확인) |
| `/etc/resolv.conf` | 사용할 DNS 서버 (`nameserver 8.8.8.8`) |
| `/etc/services` | 서비스 이름 ↔ 포트 번호 목록 |
| Ubuntu: `/etc/netplan/*.yaml` | IP 설정 |
| Rocky: `nmcli`, `/etc/NetworkManager/` | IP 설정 |

## 14-4. 원격 접속과 파일 전송

```term
user@ubuntu:~$ ssh kim@192.168.0.20                     # 원격 로그인
user@ubuntu:~$ ssh -p 2222 kim@192.168.0.20             # 포트가 22가 아닐 때
user@ubuntu:~$ scp report.pdf kim@192.168.0.20:/tmp/     # 내 파일 → 원격
user@ubuntu:~$ scp kim@192.168.0.20:/var/log/app.log .   # 원격 파일 → 여기
user@ubuntu:~$ ssh-keygen -t ed25519                     # 키 만들기
user@ubuntu:~$ ssh-copy-id kim@192.168.0.20              # 공개 키 등록 → 비밀번호 없이 접속
```

키 방식은 개인 키(`~/.ssh/id_ed25519`, 절대 남에게 주지 않는다)와 공개 키(`.pub`, 서버에 등록)를 짝으로 쓴다. 비밀번호보다 안전해서 실제 서버는 비밀번호 로그인을 끄고 키만 허용하는 경우가 많다. 개인 키 파일의 권한은 반드시 600이어야 한다(7장).

## 14-5. 꼭 알아 둘 포트 번호

| 포트 | 서비스 | 포트 | 서비스 |
|---|---|---|---|
| 20, 21 | FTP | 110 | POP3 |
| 22 | SSH | 143 | IMAP |
| 23 | Telnet | 443 | HTTPS |
| 25 | SMTP | 3306 | MySQL |
| 53 | DNS | 3389 | 원격 데스크톱 |
| 80 | HTTP | 8080 | 웹 (대체) |

:::exam 네트워크
포트 번호, `ifconfig`·`ip`·`netstat`·`ss`·`route`·`ping`·`traceroute`·`nslookup`·`dig`·`host` 명령의 용도, `/etc/hosts`·`/etc/resolv.conf`·`/etc/services` 파일의 역할, IPv4 사설 주소 대역(10.x, 172.16~31.x, 192.168.x), 서브넷 마스크 계산이 나온다. telnet은 암호화가 없어 ssh로 대체되었다는 점도.
:::

:::q 14-1 | 문제 좁히기 | ★★
서버에서 `ping 8.8.8.8`은 되는데 `ping naver.com`은 "Temporary failure in name resolution"이 난다. 무엇이 문제이고, 어떤 파일을 먼저 확인해야 하는가?
:::

:::ans
DNS(이름 → IP 변환) 문제다. 인터넷 연결 자체는 된다(8.8.8.8 응답). `/etc/resolv.conf`의 `nameserver` 설정을 확인한다. `/etc/hosts`에 잘못된 줄이 있는지도 함께 본다.
:::

:::q 14-2 | 포트 확인 | ★★
웹 서버를 설치했는데 브라우저로 접속이 안 된다. 서버에서 80번 포트로 웹 서버가 대기 중인지 확인하는 명령을 쓰시오.
:::

:::ans
`ss -tlnp | grep :80` (또는 `netstat -tlnp | grep :80`).

결과에 nginx나 apache가 `0.0.0.0:80`으로 LISTEN 중이면 웹 서버는 정상이고, 방화벽(Ubuntu `ufw`, Rocky `firewalld`)이나 클라우드 보안 그룹을 확인할 차례다. 아무것도 안 나오면 웹 서버가 안 떠 있는 것이다(15장 `systemctl status`).
:::

# ch15 | 15 | 서비스, 로그, 예약 작업 | 서버 운영
> 서버 프로그램을 켜고 끄고, 기록을 보고, 정해진 시간에 일을 시킨다.

## 15-1. systemd와 systemctl

요즘 배포판은 부팅과 서비스 관리를 **systemd**가 맡는다(PID 1). 웹 서버, DB, SSH처럼 뒤에서 계속 도는 프로그램을 **서비스(데몬)** 라고 하고, `systemctl`로 다룬다.

| 명령 | 뜻 |
|---|---|
| `systemctl status nginx` | 상태 보기 |
| `systemctl start nginx` | 시작 |
| `systemctl stop nginx` | 중지 |
| `systemctl restart nginx` | 재시작 |
| `systemctl reload nginx` | 끊지 않고 설정만 다시 읽기 |
| `systemctl enable nginx` | 부팅할 때 자동 시작 |
| `systemctl disable nginx` | 자동 시작 끄기 |
| `systemctl enable --now nginx` | 자동 시작 등록 + 지금 시작 |
| `systemctl list-units --type=service` | 서비스 목록 |

```term
root@ubuntu:~# systemctl status nginx
● nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-12-03 15:02:11 KST; 1h 40min ago
   Main PID: 812 (nginx)
```

`Loaded` 줄의 `enabled`는 "부팅 시 자동 시작", `Active`의 `active (running)`은 "지금 돌고 있음"이다. 둘은 별개다. `start`만 하고 `enable`을 안 하면 재부팅 후 서비스가 안 올라와 있다.

## 15-2. 부팅 단계 (target)

| 예전 런레벨 | systemd target | 상태 |
|---|---|---|
| 0 | `poweroff.target` | 종료 |
| 1 | `rescue.target` | 단일 사용자(복구) 모드 |
| 3 | `multi-user.target` | 텍스트 모드, 네트워크 O (서버 기본) |
| 5 | `graphical.target` | GUI 모드 |
| 6 | `reboot.target` | 재부팅 |

```term
root@ubuntu:~# systemctl get-default
multi-user.target
root@ubuntu:~# systemctl set-default graphical.target
```

## 15-3. 로그 보기

```term
root@ubuntu:~# journalctl -u nginx --since "1 hour ago"
root@ubuntu:~# journalctl -f                        # 실시간
root@ubuntu:~# journalctl -p err -b                 # 이번 부팅 이후 에러만
root@ubuntu:~# tail -f /var/log/auth.log            # 로그인·sudo 기록 (Rocky: /var/log/secure)
```

| 로그 파일 | 내용 |
|---|---|
| `/var/log/syslog` (Rocky: `messages`) | 시스템 전반 |
| `/var/log/auth.log` (Rocky: `secure`) | 로그인, sudo, ssh 인증 |
| `/var/log/dmesg`, `dmesg` 명령 | 부팅·하드웨어(커널) 메시지 |
| `/var/log/nginx/access.log` | 웹 접속 기록 |
| `/var/log/wtmp`, `btmp` | 로그인 성공·실패 기록 (`last`, `lastb`로 본다) |

`auth.log`에서 "Failed password"가 수천 줄씩 찍혀 있다면 누군가 비밀번호를 무작위로 대입하고 있다는 뜻이다. 보안 관제의 기본이 이 로그를 읽는 것이다.

```term
root@ubuntu:~# grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head -3
    412 45.135.232.19
     97 183.81.169.238
     12 192.168.0.77
```

8장과 9장에서 배운 조합으로 "로그인 실패가 많은 IP 순위"를 뽑았다.

## 15-4. cron: 정해진 시간에 실행

```term
user@ubuntu:~$ crontab -e      # 내 예약 작업 편집
user@ubuntu:~$ crontab -l      # 목록 보기
```

```text
# 분  시  일  월  요일   명령
  0   3   *   *   *     /home/user/backup.sh          # 매일 새벽 3시
  */10 *  *   *   *     /home/user/check.sh           # 10분마다
  30  18  *   *   1-5   /home/user/report.sh          # 평일 오후 6시 30분
  0   0   1   *   *     /home/user/monthly.sh         # 매달 1일 자정
```

| 칸 | 범위 |
|---|---|
| 분 | 0~59 |
| 시 | 0~23 |
| 일 | 1~31 |
| 월 | 1~12 |
| 요일 | 0~7 (0과 7이 일요일, 1이 월요일) |

`*`는 "매번", `*/10`은 "10마다", `1-5`는 범위, `1,15`는 목록이다. cron은 환경 변수가 거의 없는 상태로 돌아서, 명령과 파일은 **절대 경로**로 쓰는 게 안전하다. 실행 기록은 `/var/log/syslog`(Rocky `/var/log/cron`)에 남는다.

:::exam systemd · cron
런레벨 0~6과 target 대응, `systemctl` 하위 명령, `crontab` 필드 순서(분 시 일 월 요일)와 `-e`·`-l`·`-r` 옵션, `/etc/crontab`, 한 번만 예약하는 `at`, 로그 파일 위치와 `rsyslog` 설정 파일 `/etc/rsyslog.conf`, 로그 순환 `logrotate`가 나온다.
:::

:::q 15-1 | 서비스 | ★★
nginx 설정을 고쳤다. 다음을 하는 명령을 쓰시오.

1. 접속을 끊지 않고 설정만 다시 읽기
2. 재부팅해도 자동으로 켜지게 하기
3. 왜 안 켜지는지 최근 로그 보기
:::

:::ans
1. `systemctl reload nginx`
2. `systemctl enable nginx`
3. `journalctl -u nginx -n 50` (또는 `systemctl status nginx`의 아래쪽 로그)

nginx는 설정 파일 문법 검사 명령 `nginx -t`가 있어서, reload 전에 먼저 돌려 보는 게 안전하다.
:::

:::q 15-2 | cron 읽기 | ★★
다음 cron 줄은 언제 실행되는가?

1. `0 9 * * 1`
2. `*/15 * * * *`
3. `0 2 1,15 * *`
4. `30 23 * 12 *`
:::

:::ans
1. 매주 월요일 오전 9시 0분
2. 15분마다 (0, 15, 30, 45분)
3. 매달 1일과 15일 새벽 2시
4. 12월 한 달 동안 매일 밤 11시 30분
:::

# ch16 | 16 | 셸 스크립트 | 서버 운영
> 매일 치는 명령 묶음을 파일 하나로. 자동화의 시작이다.

## 16-1. 첫 스크립트

```sh file="hello.sh"
#!/bin/bash
# 첫 줄(셔뱅): 이 파일을 bash로 실행하라는 표시
echo "안녕하세요, $USER 님"
echo "오늘은 $(date +%Y-%m-%d) 입니다"
```

```term
user@ubuntu:~$ chmod +x hello.sh       # 실행 권한 (7장)
user@ubuntu:~$ ./hello.sh
안녕하세요, user 님
오늘은 2026-12-03 입니다
```

`./`를 붙이는 이유: 리눅스는 명령을 `PATH` 환경 변수에 적힌 디렉터리에서만 찾고, 보안상 현재 디렉터리(`.`)는 넣지 않는다. 그래서 "여기 있는 hello.sh"라고 경로를 직접 알려 준다.

## 16-2. 변수와 인자

```sh file="greet.sh"
#!/bin/bash
name="리눅스"            # = 양옆에 빈칸이 있으면 안 된다
count=3
echo "$name 공부 ${count}일째"

echo "스크립트 이름: $0"
echo "첫째 인자: $1, 둘째 인자: $2"
echo "인자 개수: $#"
echo "모든 인자: $@"
```

```term
user@ubuntu:~$ bash greet.sh 사과 바나나
리눅스 공부 3일째
스크립트 이름: greet.sh
첫째 인자: 사과, 둘째 인자: 바나나
인자 개수: 2
모든 인자: 사과 바나나
```

| 특수 변수 | 뜻 |
|---|---|
| `$0` | 스크립트 이름 |
| `$1` ~ `$9` | 1~9번째 인자 |
| `$#` | 인자 개수 |
| `$@` | 모든 인자 |
| `$?` | 바로 앞 명령의 종료 코드 (0이면 성공) |
| `$$` | 지금 셸의 PID |

`name = "리눅스"`처럼 빈칸을 넣으면 셸은 `name`이라는 **명령**에 `=`와 `"리눅스"`를 인자로 준 걸로 이해해서 "command not found"가 난다. 처음에 가장 많이 하는 실수다.

## 16-3. 조건문

```sh file="check.sh"
#!/bin/bash
file=$1
if [ -z "$file" ]; then
    echo "사용법: $0 파일이름"
    exit 1
fi

if [ -f "$file" ]; then
    lines=$(wc -l < "$file")
    echo "$file: ${lines}줄"
elif [ -d "$file" ]; then
    echo "$file 은 디렉터리입니다"
else
    echo "$file 이 없습니다"
fi
```

```term
user@ubuntu:~$ bash check.sh /etc/passwd
/etc/passwd: 32줄
user@ubuntu:~$ bash check.sh /tmp
/tmp 은 디렉터리입니다
```

`[ ]` 안쪽 양옆에도 반드시 빈칸이 있어야 한다. `[-f "$file"]`는 에러다.

| 조건 | 참일 때 |
|---|---|
| `-f 파일` / `-d 경로` / `-e 경로` | 일반 파일이다 / 디렉터리다 / 존재한다 |
| `-r` `-w` `-x 파일` | 읽기·쓰기·실행 권한이 있다 |
| `-z "$s"` / `-n "$s"` | 문자열이 비었다 / 비어 있지 않다 |
| `"$a" = "$b"` / `!=` | 문자열이 같다 / 다르다 |
| `$a -eq $b` | 숫자가 같다 (`-ne` `-gt` `-ge` `-lt` `-le`) |

숫자 비교에 `>`를 쓰면 안 된다. `[ ]` 안의 `>`는 리다이렉션으로 해석되어 파일이 생긴다. 숫자는 `-gt`, `-lt`를 쓴다.

## 16-4. 반복문

```sh file="loop.sh"
#!/bin/bash
for f in /etc/hostname /etc/hosts /nope; do
    if [ -e "$f" ]; then echo "있음: $f"; else echo "없음: $f"; fi
done

for i in {1..3}; do
    echo "점검 $i회차"
done

n=1
while [ $n -le 3 ]; do
    echo "n=$n"
    n=$((n + 1))
done
```

```term
user@ubuntu:~$ bash loop.sh
있음: /etc/hostname
있음: /etc/hosts
없음: /nope
점검 1회차
점검 2회차
점검 3회차
n=1
n=2
n=3
```

계산은 `$(( ))` 안에서 한다. `n=n+1`은 계산이 아니라 문자열 "n+1"이 들어간다.

## 16-5. 실전 예: 디스크 경고 스크립트

```sh file="disk_alert.sh"
#!/bin/bash
# 루트(/) 사용률이 기준을 넘으면 경고를 남긴다
LIMIT=80
usage=$(df / | tail -1 | awk '{print $5}' | tr -d '%')

if [ "$usage" -ge "$LIMIT" ]; then
    echo "$(date '+%F %T') 경고: / 사용률 ${usage}%" >> /var/tmp/disk_alert.log
else
    echo "정상: / 사용률 ${usage}%"
fi
```

`df` 결과에서 마지막 줄을 꺼내고(tail), 다섯째 칸(사용률)을 뽑고(awk), `%`를 지운다(tr). 이 스크립트를 15장의 cron에 `*/30 * * * *`로 등록하면 30분마다 디스크를 감시하는 도구가 된다. 앞 장들에서 배운 것들이 이렇게 한 번에 쓰인다.

:::exam 셸 스크립트
셔뱅(`#!/bin/bash`), 특수 변수(`$0` `$#` `$?` `$@`), `test`/`[ ]` 조건 연산자, `for`·`while`·`case` 문법, 환경 변수(`PATH`, `HOME`, `PS1`)와 `export`, 설정 파일(`/etc/profile`, `~/.bashrc`, `~/.bash_profile`)의 실행 순서가 나온다.
:::

:::q 16-1 | 버그 찾기 | ★★
다음 스크립트는 에러가 나거나 의도대로 동작하지 않는다. 틀린 곳 세 군데를 고치시오.

```sh
#!/bin/bash
total = 0
for i in 1 2 3; do
    total=$total+$i
done
if [$total -gt 5]; then echo "크다"; fi
```
:::

:::ans
```sh
#!/bin/bash
total=0
for i in 1 2 3; do
    total=$((total + i))
done
if [ $total -gt 5 ]; then echo "크다"; fi
```

1. `total = 0` → `total=0` (대입할 때 `=` 양옆 빈칸 금지)
2. `total=$total+$i` → `$((total + i))` (그대로 두면 "0+1+2+3"이라는 글자가 된다)
3. `[$total -gt 5]` → `[ $total -gt 5 ]` (대괄호 안쪽 빈칸 필수)
:::

:::q 16-2 | 백업 스크립트 | ★★★
인자로 받은 디렉터리를 `/backup/디렉터리이름_날짜.tar.gz`로 압축하는 스크립트를 작성하시오. 인자가 없거나 디렉터리가 아니면 안내 메시지를 내고 종료한다. (날짜 예: `20261203`)
:::

:::ans
```sh file="backup.sh"
#!/bin/bash
src=$1
if [ -z "$src" ] || [ ! -d "$src" ]; then
    echo "사용법: $0 디렉터리"
    exit 1
fi

mkdir -p /backup
name=$(basename "$src")
out="/backup/${name}_$(date +%Y%m%d).tar.gz"
tar czf "$out" -C "$(dirname "$src")" "$name" && echo "완료: $out"
```

- `[ ! -d ]`의 `!`은 "아니면".
- `basename /home/user/docs`는 `docs`, `dirname`은 `/home/user`.
- `-C 상위디렉터리 이름`으로 묶으면 압축 안의 경로가 `/home/user/docs/...`가 아니라 `docs/...`로 깔끔해진다.
- `&&`는 앞 명령이 성공했을 때만 뒤를 실행한다(C의 단축 평가와 같은 원리).

cron에 `0 3 * * * /root/backup.sh /var/www`로 등록하면 매일 새벽 웹 폴더 백업이 된다.
:::

# ch17 | 17 | 종합 실습과 시험 대비 | 마무리
> 앞의 내용을 섞은 실습 하나와, 리눅스마스터 2급 스타일 문제.

## 17-1. 실습: 팀 공유 디렉터리 만들기

**요구사항**: `dev` 그룹 사람들만 `/srv/team`에 파일을 만들고 읽을 수 있다. 새 파일은 자동으로 `dev` 그룹 소유가 되어야 하고, 자기 파일만 지울 수 있어야 한다. 다른 사람은 들어오지도 못한다.

```term
root@ubuntu:~# groupadd dev
root@ubuntu:~# usermod -aG dev kim
root@ubuntu:~# usermod -aG dev lee
root@ubuntu:~# mkdir -p /srv/team
root@ubuntu:~# chown root:dev /srv/team
root@ubuntu:~# chmod 3770 /srv/team
root@ubuntu:~# ls -ld /srv/team
drwxrws--T 2 root dev 4096 Dec  3 17:10 /srv/team
```

`3770`을 풀어 보면:

- `3` = SetGID(2) + Sticky(1): 새 파일이 dev 그룹을 물려받고(`s`), 자기 파일만 지울 수 있다(`T`).
- `770`: 소유자와 dev 그룹은 모든 권한, 기타는 아무것도 없음.

기타 사용자의 x가 없으니 Sticky는 대문자 `T`로 보인다. 6장(그룹) + 7장(권한) + 특수 권한이 한 번에 쓰인 예다.

:::q 17-1 | 시험형 ① | ★★
다음 중 `chmod 2755 dir` 실행 후 `ls -ld dir`의 권한 표시로 옳은 것은?

1. `drwsr-xr-x`  2. `drwxr-sr-x`  3. `drwxr-xr-t`  4. `drwxr-Sr-x`
:::

:::ans
2번. 2000은 SetGID라 **그룹** x 자리에 `s`가 표시된다. 그룹에 x가 있으니(5 = r-x) 소문자 `s`. 1번은 SetUID(4755), 3번은 Sticky(1755)다.
:::

:::q 17-2 | 시험형 ② | ★★
다음 중 시그널과 설명의 연결이 **틀린** 것은?

1. SIGHUP(1) — 터미널 연결 끊김, 데몬 설정 다시 읽기
2. SIGINT(2) — Ctrl+C
3. SIGKILL(9) — 프로세스가 무시할 수 있는 종료 요청
4. SIGTERM(15) — kill 명령의 기본 시그널
:::

:::ans
3번. SIGKILL은 프로세스가 **무시하거나 가로챌 수 없는** 강제 종료다. 무시할 수 있는 정상 종료 요청은 SIGTERM(15)이다.
:::

:::q 17-3 | 시험형 ③ | ★★
다음 중 `/etc/fstab`의 필드 순서로 옳은 것은?

1. 장치 – 마운트 지점 – 파일 시스템 – 옵션 – dump – fsck
2. 마운트 지점 – 장치 – 파일 시스템 – 옵션 – fsck – dump
3. 장치 – 파일 시스템 – 마운트 지점 – 옵션 – dump – fsck
4. 장치 – 마운트 지점 – 옵션 – 파일 시스템 – fsck – dump
:::

:::ans
1번. "무엇을(장치) 어디에(마운트 지점) 어떤 형식으로(파일 시스템) 어떻게(옵션)" 순서, 그리고 dump(백업)와 fsck(검사) 순으로 기억하자.
:::

:::q 17-4 | 시험형 ④ | ★★★
umask가 `0027`인 사용자가 `touch a.txt; mkdir b`를 실행했다. 두 개의 권한을 숫자로 쓰시오.
:::

:::ans
`a.txt` 640, `b` 750.

파일 666에서 027의 비트를 끄면 640(`rw-r-----`), 디렉터리 777에서 끄면 750(`rwxr-x---`). 맨 앞 0은 특수 권한 자리로, umask에서는 보통 0이다.
:::

:::q 17-5 | 시험형 ⑤ | ★★★
다음 명령의 의미로 옳은 것은?

```term
$ find /home -user kim -name "*.sh" -exec chmod 700 {} \;
```

1. `/home`의 모든 `.sh` 파일 소유자를 kim으로 바꾼다.
2. `/home` 아래 kim 소유의 `.sh` 파일 권한을 `rwx------`로 바꾼다.
3. `/home` 아래 `.sh` 파일을 kim만 찾을 수 있게 한다.
4. kim의 홈 디렉터리 권한을 700으로 바꾼다.
:::

:::ans
2번. `-user kim`(소유자 조건)과 `-name "*.sh"`(이름 조건)를 모두 만족하는 파일을 찾아, 각각에 `chmod 700`을 실행한다.
:::

# appx | - | 부록 · 명령어 한눈에 보기 | 마무리
> 이 교본에 나온 명령을 상황별로 모았다. 인쇄해서 옆에 두고 쓰기 좋다.

| 상황 | 명령 |
|---|---|
| 지금 어디? / 이동 / 목록 | `pwd` / `cd 경로` / `ls -la` |
| 만들기 | `mkdir -p 경로`, `touch 파일` |
| 복사 / 이동·이름 변경 / 삭제 | `cp -r`, `mv`, `rm -r` |
| 내용 보기 | `cat`, `less`, `head -n`, `tail -f` |
| 편집 | `vi 파일` (`i` 입력, `Esc`, `:wq`) |
| 파일 찾기 / 내용 찾기 | `find 경로 -name "패턴"` / `grep -rn 패턴 경로` |
| 권한 / 소유자 | `chmod 755 파일`, `chown 사용자:그룹 파일` |
| 사용자 | `useradd -m -s /bin/bash 이름`, `passwd`, `usermod -aG 그룹 이름`, `id` |
| 관리자로 | `sudo 명령`, `sudo -i` |
| 프로세스 | `ps aux`, `top`, `kill PID`, `kill -9 PID` |
| 백그라운드 | `명령 &`, `jobs`, `fg`, `bg`, `nohup` |
| 패키지 (Ubuntu / Rocky) | `apt update && apt install` / `dnf install` |
| 압축 / 풀기 | `tar czvf a.tar.gz 경로` / `tar xzvf a.tar.gz -C 경로` |
| 디스크 | `df -h`, `du -sh`, `lsblk`, `mount`, `/etc/fstab` |
| 네트워크 | `ip addr`, `ip route`, `ping -c 3`, `ss -tlnp`, `curl -I` |
| 원격 | `ssh 사용자@IP`, `scp 파일 사용자@IP:경로` |
| 서비스 | `systemctl status/start/stop/restart/enable 이름` |
| 로그 | `journalctl -u 이름`, `/var/log/syslog`, `/var/log/auth.log` |
| 예약 | `crontab -e` (분 시 일 월 요일 명령) |
| 리다이렉션·파이프 | `>`, `>>`, `2>/dev/null`, `\|` |
| 순위 뽑기 공식 | `cut … \| sort \| uniq -c \| sort -rn` |

## 리눅스마스터 2급 체크리스트

- [ ] 리눅스 역사(토르발스, GNU, GPL)와 라이선스 차이를 안다
- [ ] 주요 디렉터리(`/etc`, `/var/log`, `/dev`, `/proc`, `/boot`)의 역할을 안다
- [ ] 절대·상대 경로와 `.` `..` `~`를 계산할 수 있다
- [ ] 하드 링크와 심볼릭 링크를 비교할 수 있다
- [ ] vi의 모드와 주요 명령(`dd` `yy` `p` `u` `:wq` `:q!` `:%s`)을 안다
- [ ] `/etc/passwd` 7개 필드와 `/etc/shadow`, `/etc/group`의 역할을 안다
- [ ] `useradd`, `usermod`, `userdel`, `passwd`, `chage`의 주요 옵션을 안다
- [ ] 권한 숫자↔기호 변환과 umask 계산을 할 수 있다
- [ ] SetUID·SetGID·Sticky bit의 숫자, 표시, 용도를 안다
- [ ] 리다이렉션(`>` `>>` `2>` `2>&1`)과 파이프를 쓸 수 있다
- [ ] 시그널 번호(1, 2, 9, 15, 18, 19, 20)와 nice 범위를 안다
- [ ] `rpm`·`dpkg` 옵션과 `dnf`·`apt` 명령을 구분한다
- [ ] tar 옵션 조합과 gzip·bzip2·xz 차이를 안다
- [ ] fstab 6개 필드와 마운트 과정을 설명할 수 있다
- [ ] systemd target과 런레벨 대응, `systemctl` 명령을 안다
- [ ] crontab 5개 필드를 읽고 쓸 수 있다
- [ ] 셸 특수 변수(`$0` `$#` `$?` `$@`)와 조건식을 안다
- [ ] 주요 포트 번호와 네트워크 명령의 용도를 안다

시험 일정과 출제 기준은 한국정보통신진흥협회(KAIT) 리눅스마스터 공식 사이트(ihd.or.kr)에서 접수 전에 꼭 다시 확인하자.
