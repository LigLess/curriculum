# ch13 | 13 | 동적 메모리 | 응용
> 실행 중에 필요한 만큼 메모리를 빌리고, 다 쓰면 돌려준다. 빌린 사람이 돌려줘야 한다.

## 13-1. 왜 필요한가

배열 크기는 컴파일할 때 정해져야 한다. "학생 수를 입력받아 그만큼 배열을 만들고 싶다"면 실행 중에 메모리를 빌려야 한다. 이걸 **동적 할당**이라 하고, `<stdlib.h>`의 `malloc`을 쓴다.

| 영역 | 무엇이 들어가나 | 언제 사라지나 |
|---|---|---|
| 스택 | 지역 변수, 매개변수 | 함수가 끝나면 자동으로 |
| 힙 | `malloc`으로 빌린 메모리 | `free`할 때까지 (안 하면 계속) |
| 데이터 | 전역·static 변수, 문자열 상수 | 프로그램 끝날 때 |

## 13-2. malloc과 free

```c run in="4\n70 85 90 65"
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    printf("학생 수: ");
    scanf("%d", &n);

    int *score = malloc(sizeof(int) * n);   // int n칸 빌리기
    if (score == NULL) {                    // 빌리기 실패 확인
        printf("메모리 부족\n");
        return 1;
    }

    int sum = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &score[i]);
        sum += score[i];
    }
    printf("평균 %.2f\n", (double)sum / n);

    free(score);        // 다 썼으면 반납
    score = NULL;       // 반납한 주소를 다시 쓰지 않도록
    return 0;
}
```

```out
학생 수: 4
70 85 90 65
평균 77.50
```

`malloc(바이트 수)`은 빌린 메모리의 시작 주소를 돌려준다. 크기는 반드시 `sizeof(자료형) * 개수`로 계산한다. `malloc(n)`이라고 쓰면 n**바이트**라 int n개에는 모자란다.

| 함수 | 하는 일 |
|---|---|
| `malloc(크기)` | 빌림. 내용은 쓰레기 값 |
| `calloc(개수, 크기)` | 빌리고 0으로 채움 |
| `realloc(주소, 새 크기)` | 크기를 늘리거나 줄임 |
| `free(주소)` | 반납 |

:::warn 동적 메모리 3대 실수
1. **free 안 하기 (메모리 누수)**: 짧은 프로그램은 끝날 때 회수되지만, 서버처럼 계속 도는 프로그램은 메모리를 점점 먹다가 죽는다.
2. **free한 뒤 또 쓰기**: 이미 반납한 칸이라 다른 데이터가 들어와 있을 수 있다. 보안 취약점(use-after-free)의 원인이다.
3. **두 번 free하기**: 프로그램이 바로 죽을 수 있다. free 후 `NULL`을 넣어 두면 `free(NULL)`은 아무 일도 안 해서 안전하다.
:::

## 13-3. 문자열 동적 할당

```c run
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *copyUpper(const char *src) {
    char *dst = malloc(strlen(src) + 1);   // 글자 수 + \0
    if (dst == NULL) return NULL;
    int i;
    for (i = 0; src[i] != '\0'; i++) {
        dst[i] = (src[i] >= 'a' && src[i] <= 'z') ? src[i] - 32 : src[i];
    }
    dst[i] = '\0';
    return dst;                            // 힙 메모리라 함수가 끝나도 살아 있다
}

int main(void) {
    char *s = copyUpper("hello, heap");
    printf("%s\n", s);
    free(s);                               // 받은 쪽이 반납
    return 0;
}
```

```out
HELLO, HEAP
```

함수 안의 지역 배열(`char buf[50]`) 주소를 돌려주면 안 된다. 함수가 끝나는 순간 스택에서 사라지기 때문이다. 함수 밖으로 결과를 내보내려면 힙에 만들어서 주소를 돌려주고, 받은 쪽에서 `free`한다.

:::q 13-1 | 크기 계산 | ★★
`double` 값 50개를 담을 메모리를 빌리는 코드로 옳은 것을 고르시오.

1. `double *p = malloc(50);`
2. `double *p = malloc(sizeof(double) * 50);`
3. `double *p = malloc(sizeof(p) * 50);`
4. `double p[50] = malloc(50);`
:::

:::ans
2번.

1번은 50바이트라 double 6개(48바이트)밖에 못 담는다. 3번은 `sizeof(p)`가 **포인터 크기**(8)라 우연히 맞아 보이지만 32비트 환경이나 자료형이 바뀌면 틀린다. 정석은 `sizeof(*p) * 50` 또는 `sizeof(double) * 50`. 4번은 배열에 대입할 수 없어 컴파일 에러다.
:::

:::q 13-2 | 늘어나는 배열 | ★★★
0이 입력될 때까지 정수를 계속 입력받아 저장하고, 입력이 끝나면 거꾸로 출력하시오. 처음에는 2칸만 빌리고, 꽉 차면 `realloc`으로 두 배씩 늘린다.
:::

:::ans
```c run in="5 8 2 9 4 0"
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int cap = 2, n = 0, x;
    int *a = malloc(sizeof(int) * cap);
    if (!a) return 1;

    while (scanf("%d", &x) == 1 && x != 0) {
        if (n == cap) {
            cap *= 2;
            int *tmp = realloc(a, sizeof(int) * cap);
            if (!tmp) { free(a); return 1; }
            a = tmp;
        }
        a[n++] = x;
    }
    for (int i = n - 1; i >= 0; i--) printf("%d ", a[i]);
    printf("(칸 %d개 중 %d개 사용)\n", cap, n);
    free(a);
    return 0;
}
```

```out
5 8 2 9 4 0
4 9 2 8 5 (칸 8개 중 5개 사용)
```

`realloc` 결과를 바로 `a`에 넣지 않고 `tmp`에 받는 이유: 실패하면 `NULL`이 돌아오는데, 그걸 `a`에 넣으면 원래 메모리 주소를 잃어버려 free도 못 하게 된다. 파이썬의 리스트, 자바의 ArrayList가 안에서 이렇게 동작한다.
:::

# ch14 | 14 | 파일 입출력 | 응용
> 프로그램이 끝나도 남는 데이터. 열고, 읽거나 쓰고, 닫는다.

## 14-1. 파일에 쓰기

```c run
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("score.txt", "w");    // 쓰기 모드로 열기
    if (fp == NULL) {
        printf("파일을 열 수 없음\n");
        return 1;
    }
    fprintf(fp, "Kim 90\n");
    fprintf(fp, "Lee 75\n");
    fprintf(fp, "Park 88\n");
    fclose(fp);                            // 꼭 닫기
    printf("저장 완료\n");
    return 0;
}
```

```out
저장 완료
```

| 모드 | 뜻 | 파일이 없으면 | 파일이 있으면 |
|---|---|---|---|
| `"r"` | 읽기 | 실패(NULL) | 처음부터 읽음 |
| `"w"` | 쓰기 | 새로 만듦 | **내용을 지우고** 새로 씀 |
| `"a"` | 이어 쓰기 | 새로 만듦 | 끝에 덧붙임 |
| `"r+"`, `"w+"`, `"a+"` | 읽기·쓰기 같이 | | |
| `"rb"`, `"wb"` | 바이너리 | | |

`"w"`는 기존 내용을 지운다는 걸 꼭 기억하자. 기록을 쌓으려면 `"a"`다.

## 14-2. 파일에서 읽기

```c run
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("score.txt", "w");
    fprintf(fp, "Kim 90\nLee 75\nPark 88\n");
    fclose(fp);

    fp = fopen("score.txt", "r");
    if (fp == NULL) return 1;

    char name[20];
    int score, sum = 0, cnt = 0;
    while (fscanf(fp, "%19s %d", name, &score) == 2) {   // 2개를 다 읽었을 때만
        printf("%-5s %3d\n", name, score);
        sum += score;
        cnt++;
    }
    fclose(fp);
    printf("평균 %.1f\n", (double)sum / cnt);
    return 0;
}
```

```out
Kim    90
Lee    75
Park   88
평균 84.3
```

`fscanf`는 읽는 데 성공한 항목 개수를 돌려준다. 파일 끝에 다다르면 `EOF`(-1)를 돌려준다. `while (!feof(fp))`로 반복하면 마지막 줄을 두 번 처리하는 버그가 잘 생겨서, **읽기 함수의 반환값으로 반복을 제어**하는 게 정석이다.

## 14-3. 한 줄씩 읽기

```c run
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("memo.txt", "w");
    fprintf(fp, "첫 줄\n둘째 줄 공백 포함\n셋째\n");
    fclose(fp);

    fp = fopen("memo.txt", "r");
    char line[100];
    int no = 1;
    while (fgets(line, sizeof(line), fp) != NULL) {
        printf("%d: %s", no++, line);   // line 끝에 \n이 이미 들어 있다
    }
    fclose(fp);
    return 0;
}
```

```out
1: 첫 줄
2: 둘째 줄 공백 포함
3: 셋째
```

:::q 14-1 | 모드 고르기 | ★
다음 상황에 맞는 `fopen` 모드를 쓰시오.

1. 프로그램을 실행할 때마다 로그 파일 끝에 한 줄씩 기록한다.
2. 설정 파일을 읽기만 한다.
3. 매번 결과 파일을 새로 만든다(이전 결과는 필요 없다).
:::

:::ans
1 `"a"`, 2 `"r"`, 3 `"w"`.

로그에 `"w"`를 쓰면 실행할 때마다 이전 기록이 사라진다. 실무에서 실제로 자주 나는 사고다.
:::

:::q 14-2 | 단어 세기 | ★★★
파일 `words.txt`에 `apple banana cherry`와 `dog egg` 두 줄을 쓴 뒤, 다시 읽어서 단어 개수와 가장 긴 단어를 출력하시오.
:::

:::ans
```c run
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *fp = fopen("words.txt", "w");
    fprintf(fp, "apple banana cherry\ndog egg\n");
    fclose(fp);

    fp = fopen("words.txt", "r");
    if (!fp) return 1;
    char w[50], longest[50] = "";
    int cnt = 0;
    while (fscanf(fp, "%49s", w) == 1) {
        cnt++;
        if (strlen(w) > strlen(longest)) strcpy(longest, w);
    }
    fclose(fp);
    printf("단어 %d개, 가장 긴 단어 %s\n", cnt, longest);
    return 0;
}
```

```out
단어 5개, 가장 긴 단어 banana
```

`%s`는 공백과 줄바꿈을 구분자로 쓰니 줄이 바뀌어도 단어 단위로 계속 읽는다. `%49s`처럼 최대 글자 수를 적어 두면 배열을 넘치게 쓰는 일을 막을 수 있다. banana와 cherry는 둘 다 6글자인데, `>`로 비교했으니 먼저 나온 banana가 남는다.
:::

# ch15 | 15 | 전처리기와 분할 컴파일 | 응용
> 프로그램이 커지면 파일을 나눈다. 헤더 파일과 #define 매크로의 함정까지.

## 15-1. #define 매크로

`#define`은 컴파일 전에 **글자를 그대로 바꿔치기**한다. 계산하지 않는다.

```c run
#include <stdio.h>
#define SQUARE(x) x * x
#define SQUARE2(x) ((x) * (x))

int main(void) {
    printf("%d\n", SQUARE(3));       // 3 * 3
    printf("%d\n", SQUARE(1 + 2));   // 1 + 2 * 1 + 2
    printf("%d\n", SQUARE2(1 + 2));  // ((1 + 2) * (1 + 2))
    return 0;
}
```

```out
9
5
9
```

`SQUARE(1 + 2)`는 `1 + 2 * 1 + 2`로 바뀌어 5가 된다. 매크로를 만들 때는 **인자마다, 그리고 전체를** 괄호로 감싼다.

:::exam 매크로 치환
"매크로가 펼쳐진 뒤의 식을 계산하라"는 문제가 자주 나온다. 머릿속으로 계산하지 말고 글자 그대로 바꿔 쓴 다음 연산자 우선순위대로 계산하면 된다.
:::

## 15-2. 파일 나누기

함수가 많아지면 역할별로 파일을 나눈다. **선언은 헤더(.h), 정의는 소스(.c)**.

```c file="calc.h"
#ifndef CALC_H        // 같은 헤더가 두 번 포함되는 것을 막는 장치
#define CALC_H

int add(int a, int b);
int mul(int a, int b);

#endif
```

```c file="calc.c"
#include "calc.h"

int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }
```

```c file="main.c"
#include <stdio.h>
#include "calc.h"     // 내가 만든 헤더는 큰따옴표

int main(void) {
    printf("%d %d\n", add(2, 3), mul(2, 3));
    return 0;
}
```

```term
$ gcc main.c calc.c -o app     # 두 파일을 함께 컴파일
$ ./app
5 6
```

`<stdio.h>`처럼 꺾쇠는 시스템 헤더를, `"calc.h"`처럼 큰따옴표는 내 프로젝트 폴더의 헤더를 먼저 찾는다. `calc.c`를 빼고 `gcc main.c`만 하면 "undefined reference to `add`" 링크 에러가 난다(0장의 링크 단계).

## 15-3. 조건부 컴파일

```c run
#include <stdio.h>
#define DEBUG 1

int main(void) {
    int x = 42;
#if DEBUG
    printf("[디버그] x = %d\n", x);
#endif
    printf("결과 %d\n", x * 2);
    return 0;
}
```

```out
[디버그] x = 42
결과 84
```

`DEBUG`를 0으로 바꾸면 디버그 줄은 아예 컴파일되지 않는다. 운영체제별로 다른 코드를 넣을 때(`#ifdef _WIN32`)도 이 방식을 쓴다.

:::q 15-1 | 매크로 펼치기 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>
#define MUL(a, b) a * b
#define MAX(a, b) ((a) > (b) ? (a) : (b))

int main(void) {
    int x = 3;
    printf("%d\n", MUL(x + 1, x - 1));
    printf("%d\n", 20 / MUL(2, 5));
    printf("%d\n", MAX(x, 7) + 1);
    return 0;
}
```
:::

:::ans
```out
5
50
8
```

- `MUL(x + 1, x - 1)` → `x + 1 * x - 1` → 3 + 3 - 1 = 5
- `20 / MUL(2, 5)` → `20 / 2 * 5` → 왼쪽부터 10 * 5 = 50
- `MAX(x, 7) + 1` → 바깥 괄호가 있어서 7 + 1 = 8

함수였다면 각각 8, 2, 8이 나왔을 것이다. 매크로는 함수가 아니라 **글자 바꿔치기**라는 걸 보여 주는 문제다.
:::

# ch16 | 16 | 종합 문제 | 응용
> 지금까지 배운 걸 섞어서 푼다. 앞 두 문제는 프로그램 만들기, 나머지는 코드 해석이다.

:::q 16-1 | 성적 처리 프로그램 | ★★★
학생 수 n과 각 학생의 이름·점수를 입력받아 구조체 배열(동적 할당)에 저장하고, 평균과 평균 이상인 학생 이름을 출력하시오.

입력 예:

```text
3
Kim 80
Lee 95
Park 70
```
:::

:::ans
```c run in="3\nKim 80\nLee 95\nPark 70"
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    char name[20];
    int score;
} Student;

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 1;

    Student *s = malloc(sizeof(Student) * n);
    if (!s) return 1;

    int sum = 0;
    for (int i = 0; i < n; i++) {
        scanf("%19s %d", s[i].name, &s[i].score);
        sum += s[i].score;
    }
    double avg = (double)sum / n;
    printf("평균 %.2f\n평균 이상:", avg);
    for (int i = 0; i < n; i++)
        if (s[i].score >= avg) printf(" %s", s[i].name);
    printf("\n");

    free(s);
    return 0;
}
```

```out
3
Kim 80
Lee 95
Park 70
평균 81.67
평균 이상: Lee
```

구조체(12장), 동적 할당(13장), 반복과 조건(5·6장)을 한 번에 쓴다. 평균을 구하려면 전체를 한 번 다 읽어야 하므로 "평균 이상" 판정은 **두 번째 반복**에서 한다. 이게 데이터를 배열에 저장해 두는 이유다.
:::

:::q 16-2 | 문자열 압축 | ★★★
같은 문자가 연속되면 `문자+개수`로 줄이는 함수를 작성하시오. `"aaabccdddd"` → `"a3b1c2d4"`.
:::

:::ans
```c run
#include <stdio.h>

void compress(const char *s, char *out) {
    int k = 0;
    for (int i = 0; s[i] != '\0'; ) {
        char c = s[i];
        int cnt = 0;
        while (s[i] == c) { cnt++; i++; }
        k += sprintf(out + k, "%c%d", c, cnt);
    }
    out[k] = '\0';
}

int main(void) {
    char res[100];
    compress("aaabccdddd", res);
    printf("%s\n", res);
    return 0;
}
```

```out
a3b1c2d4
```

바깥 반복은 "새 문자가 시작되는 위치"마다, 안쪽 while은 "같은 문자가 몇 번 이어지는지"를 센다. `i`를 안쪽 while에서 늘리기 때문에 for 문의 증감 칸은 비워 뒀다. `sprintf`는 printf와 같지만 화면 대신 문자열에 쓰고, 쓴 글자 수를 돌려준다.
:::

:::q 16-3 | 코드 해석 ① | ★★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int main(void) {
    int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int *p = a[1];
    int sum = 0;
    for (int i = 0; i < 4; i++) sum += *(p + i);
    printf("%d %d %d\n", sum, *(*(a + 2) + 1), **a + 10);
    return 0;
}
```
:::

:::ans
```out
22 8 11
```

- 2차원 배열은 메모리에 `1 2 3 4 5 6 7 8 9`로 한 줄로 놓인다. `p = a[1]`은 4가 있는 칸이고, 거기서 4칸(4, 5, 6, 7)을 더하면 22.
- `*(*(a + 2) + 1)` = `*(a[2] + 1)` = `a[2][1]` = 8.
- `**a` = `a[0][0]` = 1, 더하기 10은 11.
:::

:::q 16-4 | 코드 해석 ② | ★★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int f(int n) {
    static int memo = 0;
    if (n <= 0) return memo;
    memo += n;
    return f(n - 2);
}

int main(void) {
    printf("%d\n", f(5));
    printf("%d\n", f(4));
    return 0;
}
```
:::

:::ans
```out
9
15
```

`f(5)`: memo = 5 → f(3): memo = 8 → f(1): memo = 9 → f(-1): 9 반환.
`f(4)`: static이라 memo는 9에서 이어진다. 9 + 4 = 13 → f(2): 15 → f(0): 15 반환.

재귀(9장)와 static(9장)을 섞은 문제다. 두 번째 호출에서 memo가 0부터 다시 시작한다고 생각하면 6이라고 틀린다.
:::

:::q 16-5 | 코드 해석 ③ | ★★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

typedef struct { char *name; int age; } Person;

int main(void) {
    Person ps[] = {{"Ann", 31}, {"Bob", 25}, {"Cid", 28}};
    Person *p = ps;
    printf("%s ", (p + 1)->name);
    printf("%c ", *(p + 2)->name);
    printf("%d ", (++p)->age);
    printf("%c\n", p->name[2]);
    return 0;
}
```
:::

:::ans
```out
Bob C 25 b
```

- `(p + 1)->name` → `ps[1].name` = "Bob"
- `*(p + 2)->name` → `->`가 `*`보다 먼저라 `*(ps[2].name)` = 'C'
- `(++p)->age` → p를 먼저 `ps[1]`로 옮기고 그 age = 25
- `p->name[2]` → p는 이제 `ps[1]`, "Bob"의 [2] = 'b'

`->`, `[]`, `.`은 우선순위가 가장 높은 무리라서 `*`나 `++`보다 먼저 붙는다.
:::

# appx | - | 부록 · 에러 사전과 체크리스트 | 부록
> 자주 보는 에러 메시지와, 다 읽고 나서 스스로 점검할 목록.

## 자주 보는 에러

| 메시지 (gcc / Visual Studio) | 뜻 | 흔한 원인 |
|---|---|---|
| `expected ';' before ...` / C2143 | 세미콜론 없음 | 바로 **앞 줄** 끝을 확인 |
| `undeclared identifier` / C2065 | 모르는 이름 | 오타, 선언 안 함, 블록 밖에서 사용 |
| `implicit declaration of function` | 선언 없이 함수 호출 | `#include` 빠짐, 함수 원형 없음 |
| `undefined reference to ...` / LNK2019 | 링크 실패 | 함수 이름 오타, `.c` 파일을 같이 컴파일 안 함 |
| C4996 `'scanf': This function may be unsafe` | VS 보안 경고 | 맨 위에 `#define _CRT_SECURE_NO_WARNINGS` |
| `format '%d' expects argument of type 'int'` | 서식과 자료형 불일치 | `double`을 `%d`로 출력 등 |
| `Segmentation fault` | 접근하면 안 되는 메모리 접근 | 배열 범위 초과, NULL·초기화 안 한 포인터, `scanf`에 `&` 빠짐 |
| 결과가 이상한 큰 수 | 쓰레기 값 | 변수 초기화 안 함 |

## 정보처리기사 실기 C 체크리스트

- [ ] `printf` 서식 `%5d`, `%-5d`, `%05d`, `%.2f`의 출력 모양을 그릴 수 있다
- [ ] `a++`와 `++a`가 섞인 식을 한 줄씩 추적할 수 있다
- [ ] `&&`, `||` 단축 평가로 실행되지 않는 부분을 찾을 수 있다
- [ ] break 없는 switch의 출력을 구할 수 있다
- [ ] 반복문이 끝난 뒤 반복 변수의 값을 안다
- [ ] 2차원 배열이 메모리에 한 줄로 놓인다는 걸 안다
- [ ] `a[i]`, `*(a + i)`, `*a + i`, `p[-1]`을 구분한다
- [ ] 값 전달과 주소 전달 함수의 결과 차이를 설명할 수 있다
- [ ] static 지역 변수가 호출마다 유지되는 걸 추적할 수 있다
- [ ] 재귀 호출을 계단 그림으로 풀 수 있다
- [ ] `p->a`와 `(*p).a`가 같다는 것, `*p.a`는 다르다는 것을 안다
- [ ] 매크로를 글자 그대로 펼쳐서 계산할 수 있다
- [ ] 비트 연산 `&`, `|`, `^`, `~`, `<<`, `>>`를 2진수로 계산할 수 있다

다 체크했다면 다음은 자료구조(연결 리스트, 스택, 큐)를 C로 직접 만들어 보는 것을 추천한다. 포인터와 동적 할당을 가장 확실하게 익히는 방법이다.
