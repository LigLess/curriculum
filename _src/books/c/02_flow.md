# ch5 | 5 | 조건문 | 기초 문법
> 조건에 따라 다른 코드를 실행한다. if와 switch, 그리고 switch의 break.

## 5-1. if · else if · else

```c run in="85"
#include <stdio.h>

int main(void) {
    int score;
    printf("점수: ");
    scanf("%d", &score);

    if (score >= 90) {
        printf("A\n");
    } else if (score >= 80) {
        printf("B\n");
    } else if (score >= 70) {
        printf("C\n");
    } else {
        printf("F\n");
    }
    return 0;
}
```

```out
점수: 85
B
```

위에서부터 검사하다가 **처음으로 참인 곳 하나만** 실행하고 나머지는 건너뛴다. 85는 `>= 90`이 거짓, `>= 80`이 참이라 B만 찍고 끝난다. `>= 70`도 참이지만 이미 앞에서 걸렸으니 보지 않는다. 그래서 큰 조건부터 차례로 쓴다.

## 5-2. 중괄호를 생략하면

실행할 문장이 하나면 중괄호를 생략할 수 있다. 하지만 생략하면 **바로 다음 한 문장만** if에 속한다.

```c run
#include <stdio.h>

int main(void) {
    int money = 500;
    if (money >= 1000)
        printf("음료를 샀다\n");
        printf("잔돈을 받았다\n");   // 들여쓰기와 상관없이 항상 실행된다
    return 0;
}
```

```out
잔돈을 받았다
```

C는 들여쓰기를 보지 않는다. 처음 배울 때는 한 줄이어도 중괄호를 꼭 쓰자.

:::warn = 와 == 를 헷갈리면
`if (a = 5)`는 "a가 5인가?"가 아니라 "a에 5를 넣어라"다. 넣은 값 5가 0이 아니니 조건은 **항상 참**이 된다. 컴파일 에러도 안 난다. `-Wall` 옵션을 켜면 경고로 알려 준다.
:::

## 5-3. switch

값이 정확히 몇 개 중 하나인지 나눌 때는 switch가 깔끔하다.

```c run in="2"
#include <stdio.h>

int main(void) {
    int menu;
    printf("1.조회 2.입금 3.출금 > ");
    scanf("%d", &menu);

    switch (menu) {
    case 1:
        printf("잔액을 조회합니다\n");
        break;
    case 2:
        printf("입금을 시작합니다\n");
        break;
    case 3:
        printf("출금을 시작합니다\n");
        break;
    default:
        printf("잘못 눌렀습니다\n");
    }
    return 0;
}
```

```out
1.조회 2.입금 3.출금 > 2
입금을 시작합니다
```

`case`의 값은 정수나 문자 상수만 된다(`case 1:`, `case 'A':`). 범위(`case >= 90`)나 문자열은 안 된다.

## 5-4. break가 없으면 아래로 쏟아진다

switch는 맞는 `case`로 **점프**한 다음, `break`를 만날 때까지 아래로 계속 실행한다.

```c run
#include <stdio.h>

int main(void) {
    int n = 2;
    switch (n) {
    case 1: printf("one ");
    case 2: printf("two ");
    case 3: printf("three ");
    default: printf("other");
    }
    printf("\n");
    return 0;
}
```

```out
two three other
```

case 2로 들어가서 break가 없으니 3, default까지 전부 실행됐다. 이걸 **fall-through**라고 한다. 실수로 빼먹으면 버그지만, 일부러 여러 case를 묶을 때 쓰기도 한다.

```c run
#include <stdio.h>

int main(void) {
    int month = 4;
    switch (month) {
    case 12: case 1: case 2:
        printf("겨울\n"); break;
    case 3: case 4: case 5:
        printf("봄\n"); break;
    default:
        printf("그 외\n");
    }
    return 0;
}
```

```out
봄
```

:::exam switch fall-through
break가 빠진 switch의 출력을 묻는 문제는 실기 단골이다. "맞는 case에서 시작해 break 또는 switch 끝까지"를 기억하자.
:::

:::q 5-1 | 짝수 홀수 · 양수 음수 | ★
정수 하나를 입력받아 `양수 짝수`, `양수 홀수`, `음수`, `0` 중 하나를 출력하는 프로그램을 작성하시오.
:::

:::ans
```c run in="7"
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    if (n > 0) {
        if (n % 2 == 0) printf("양수 짝수\n");
        else printf("양수 홀수\n");
    } else if (n < 0) {
        printf("음수\n");
    } else {
        printf("0\n");
    }
    return 0;
}
```

```out
7
양수 홀수
```

먼저 큰 분류(양수/음수/0)로 나누고, 양수 안에서 다시 짝홀을 나누는 구조다. `if (n % 2 == 0 && n > 0)`처럼 한 줄에 다 넣어도 되지만, 조건이 늘어날수록 이렇게 나누는 편이 읽기 쉽다.
:::

:::q 5-2 | break 없는 switch | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int main(void) {
    int i = 3, sum = 0;
    switch (i) {
    case 1: sum += 1;
    case 3: sum += 3;
    case 5: sum += 5; break;
    case 7: sum += 7;
    default: sum += 100;
    }
    printf("%d\n", sum);
    return 0;
}
```
:::

:::ans
```out
8
```

case 3으로 들어가 `sum += 3`, break가 없으니 case 5의 `sum += 5`까지 실행하고 거기 break에서 멈춘다. 3 + 5 = 8.
:::

:::q 5-3 | 윤년 | ★★★
연도를 입력받아 윤년이면 `윤년`, 아니면 `평년`을 출력하시오. 윤년 규칙: 4로 나누어떨어지면 윤년, 그중 100으로 나누어떨어지면 평년, 그중 400으로 나누어떨어지면 다시 윤년.
:::

:::ans
```c run in="1900"
#include <stdio.h>

int main(void) {
    int y;
    scanf("%d", &y);
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0)
        printf("윤년\n");
    else
        printf("평년\n");
    return 0;
}
```

```out
1900
평년
```

규칙을 그대로 if-else로 옮기면 조건이 세 겹이 되는데, 정리하면 "4의 배수이면서 100의 배수가 아니거나, 400의 배수"다. 2000년은 400의 배수라 윤년, 1900년은 100의 배수라 평년, 2024년은 윤년이다. 경계값(1900, 2000)을 꼭 넣어서 확인하는 습관을 들이자.
:::

# ch6 | 6 | 반복문 | 기초 문법
> for, while, do-while. 반복 횟수를 정확히 세는 게 핵심이다.

## 6-1. for

```c run
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) {
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}
```

```out
1 2 3 4 5 
```

`for (시작; 조건; 증감)`. 실행 순서는 ① 시작 한 번 → ② 조건 검사 → ③ 몸통 → ④ 증감 → 다시 ②. 조건이 거짓이 되는 순간 끝난다.

| 바퀴 | i | 조건 `i <= 5` | 출력 |
|---|---|---|---|
| 1 | 1 | 참 | 1 |
| 2 | 2 | 참 | 2 |
| … | … | … | … |
| 5 | 5 | 참 | 5 |
| - | 6 | 거짓 → 끝 | |

반복문이 끝난 뒤 `i`는 5가 아니라 **6**이라는 점이 시험에 자주 나온다(for 밖에서 `i`를 선언한 경우).

## 6-2. 합계 구하기

```c run
#include <stdio.h>

int main(void) {
    int sum = 0;                 // 반복 전에 0으로
    for (int i = 1; i <= 100; i++) {
        sum += i;
    }
    printf("1~100 합: %d\n", sum);

    int even = 0;
    for (int i = 2; i <= 100; i += 2) even += i;
    printf("짝수 합: %d\n", even);
    return 0;
}
```

```out
1~100 합: 5050
짝수 합: 2550
```

누적할 변수는 **반복문 밖에서** 0으로 만든다. 안에서 `int sum = 0;`을 하면 매 바퀴 0으로 초기화된다.

## 6-3. while과 do-while

몇 번 돌지 미리 모를 때는 while이 자연스럽다.

```c run
#include <stdio.h>

int main(void) {
    int n = 2026, digits = 0, sum = 0;
    while (n > 0) {
        sum += n % 10;   // 일의 자리
        n /= 10;         // 일의 자리를 떼어 냄
        digits++;
    }
    printf("자릿수 %d, 자릿수 합 %d\n", digits, sum);
    return 0;
}
```

```out
자릿수 4, 자릿수 합 10
```

`n % 10`으로 끝자리를 꺼내고 `n /= 10`으로 끝자리를 버리는 패턴은 정말 자주 나온다.

do-while은 **조건을 나중에 검사**해서 최소 한 번은 실행된다. 메뉴를 먼저 보여 주고 입력받는 구조에 잘 맞는다.

```c run in="5\n-1\n3"
#include <stdio.h>

int main(void) {
    int n;
    do {
        printf("1~4 사이 숫자: ");
        scanf("%d", &n);
    } while (n < 1 || n > 4);
    printf("입력: %d\n", n);
    return 0;
}
```

```out
1~4 사이 숫자: 5
1~4 사이 숫자: -1
1~4 사이 숫자: 3
입력: 3
```

## 6-4. break와 continue

- `break`: 반복문을 **즉시 빠져나간다.**
- `continue`: 이번 바퀴의 나머지를 건너뛰고 **다음 바퀴로** 간다.

```c run
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0) continue;  // 3의 배수는 건너뜀
        if (i > 8) break;          // 8을 넘으면 끝
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}
```

```out
1 2 4 5 7 8 
```

## 6-5. 중첩 반복과 별 찍기

반복문 안에 반복문을 넣으면 바깥 한 바퀴마다 안쪽이 처음부터 끝까지 돈다. 바깥은 **줄**, 안쪽은 **칸**이라고 생각하면 쉽다.

```c run
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 4; i++) {          // 줄
        for (int j = 1; j <= 4 - i; j++)    // 앞쪽 빈칸
            printf(" ");
        for (int j = 1; j <= 2 * i - 1; j++) // 별
            printf("*");
        printf("\n");
    }
    return 0;
}
```

```out
   *
  ***
 *****
*******
```

i번째 줄에 빈칸이 `4 - i`개, 별이 `2i - 1`개. 모양을 보고 줄 번호와 개수의 관계식을 먼저 찾는 게 별 찍기의 전부다.

:::warn 무한 루프
`while (i < 10)` 안에서 `i`를 바꾸지 않으면 영원히 돈다. 콘솔에서 **Ctrl + C**로 멈출 수 있다. `for (;;)`나 `while (1)`은 일부러 만드는 무한 루프인데, 반드시 안에 `break`가 있어야 한다.
:::

:::q 6-1 | 반복 횟수 세기 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int main(void) {
    int i, cnt = 0;
    for (i = 0; i < 20; i += 3) {
        cnt++;
    }
    printf("%d %d\n", i, cnt);
    return 0;
}
```
:::

:::ans
```out
21 7
```

`i`는 0, 3, 6, 9, 12, 15, 18일 때 몸통을 실행한다(7번). 18 다음 21이 되면 `21 < 20`이 거짓이라 끝나고, 이때 `i`는 21로 남는다.
:::

:::q 6-2 | 구구단 | ★
2단부터 9단까지, 한 단을 한 줄에 `2x1=2 2x2=4 ...` 형태로 출력하시오. (2단과 3단만 예시)

```out
2x1=2 2x2=4 2x3=6 2x4=8 2x5=10 2x6=12 2x7=14 2x8=16 2x9=18
3x1=3 3x2=6 3x3=9 ...
```
:::

:::ans
```c
#include <stdio.h>

int main(void) {
    for (int dan = 2; dan <= 9; dan++) {
        for (int k = 1; k <= 9; k++) {
            printf("%dx%d=%d ", dan, k, dan * k);
        }
        printf("\n");
    }
    return 0;
}
```

바깥 반복이 "단(줄)", 안쪽이 "곱하는 수(칸)"다. `printf("\n")`이 안쪽 반복 **밖**, 바깥 반복 **안**에 있어야 단마다 줄이 바뀐다. 위치를 한 줄만 옮겨도 모양이 완전히 달라지니 직접 옮겨 보며 차이를 확인해 보자.
:::

:::q 6-3 | 소수 판별 | ★★★
2부터 50까지의 소수(1과 자기 자신으로만 나누어떨어지는 수)를 모두 출력하시오.
:::

:::ans
```c run
#include <stdio.h>

int main(void) {
    for (int n = 2; n <= 50; n++) {
        int isPrime = 1;              // 일단 소수라고 가정
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {         // 나누어떨어지는 수가 하나라도 있으면
                isPrime = 0;
                break;                // 더 볼 필요 없음
            }
        }
        if (isPrime) printf("%d ", n);
    }
    printf("\n");
    return 0;
}
```

```out
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 
```

"일단 참이라고 가정하고, 반례를 하나라도 찾으면 거짓으로 바꾼다"는 **깃발(flag) 변수** 패턴이다. 나누는 수는 `n - 1`까지 볼 필요 없이 `d * d <= n`(제곱근)까지만 보면 된다. 36 = 4×9라면 작은 쪽 4를 이미 확인했기 때문이다.
:::

# ch7 | 7 | 배열 | 자료 다루기
> 같은 자료형의 값 여러 개를 번호로 관리한다. 번호는 0부터.

## 7-1. 배열 만들고 쓰기

```c run
#include <stdio.h>

int main(void) {
    int score[5] = {90, 72, 85, 64, 100};
    int sum = 0;

    for (int i = 0; i < 5; i++) {
        printf("score[%d] = %d\n", i, score[i]);
        sum += score[i];
    }
    printf("평균 %.1f\n", sum / 5.0);
    return 0;
}
```

```out
score[0] = 90
score[1] = 72
score[2] = 85
score[3] = 64
score[4] = 100
평균 82.2
```

`int score[5]`는 `int` 칸 5개가 메모리에 **연달아** 붙어 있는 것이다. 번호(인덱스)는 0부터 4까지. `score[5]`는 없다.

## 7-2. 초기화 규칙

```c run
#include <stdio.h>

int main(void) {
    int a[5] = {1, 2};            // 나머지는 0
    int b[] = {3, 6, 9};          // 크기 생략 → 개수만큼(3)
    int c[100] = {0};             // 전부 0으로 만드는 관용구

    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\nb 크기 %zu, c[99] = %d\n", sizeof(b) / sizeof(b[0]), c[99]);
    return 0;
}
```

```out
1 2 0 0 0 
b 크기 3, c[99] = 0
```

`sizeof(b) / sizeof(b[0])`는 "배열 전체 바이트 ÷ 칸 하나 바이트"로 개수를 구하는 공식이다. 단, 함수 매개변수로 넘어온 배열에는 안 통한다(11장에서 이유가 나온다).

:::warn 범위를 넘으면
`score[5]`, `score[-1]`처럼 없는 칸에 접근해도 C는 **막지 않는다.** 옆에 있는 다른 변수를 읽거나 덮어써 버리고, 운이 나쁘면 프로그램이 죽는다. 자바나 파이썬처럼 친절하게 에러를 내 주지 않는다는 게 C의 특징이자 보안 취약점(버퍼 오버플로)의 원인이다.
:::

## 7-3. 최댓값 · 최솟값

```c run
#include <stdio.h>

int main(void) {
    int a[] = {34, 7, 81, 23, 56, 7};
    int n = sizeof(a) / sizeof(a[0]);
    int max = a[0], min = a[0], maxIdx = 0;

    for (int i = 1; i < n; i++) {
        if (a[i] > max) { max = a[i]; maxIdx = i; }
        if (a[i] < min) min = a[i];
    }
    printf("최댓값 %d (위치 %d), 최솟값 %d\n", max, maxIdx, min);
    return 0;
}
```

```out
최댓값 81 (위치 2), 최솟값 7
```

최댓값의 처음 값을 0으로 두면 배열이 전부 음수일 때 틀린다. **첫 번째 원소로 시작**하는 게 안전하다.

## 7-4. 정렬 (버블 정렬)

옆 칸끼리 비교해서 큰 걸 뒤로 보내는 걸 반복한다. 한 바퀴 돌 때마다 가장 큰 값이 맨 뒤에 확정된다.

```c run
#include <stdio.h>

int main(void) {
    int a[] = {5, 2, 9, 1, 6};
    int n = 5;

    for (int i = 0; i < n - 1; i++) {          // n-1바퀴
        for (int j = 0; j < n - 1 - i; j++) {  // 뒤에 확정된 i칸은 빼고
            if (a[j] > a[j + 1]) {
                int t = a[j];                  // 두 값 바꾸기(swap)
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

```out
1 2 5 6 9 
```

두 값을 바꿀 때 임시 변수 `t`가 필요한 이유: `a[j] = a[j+1]`을 먼저 하면 원래 `a[j]` 값이 사라진다. 컵 두 개의 음료를 바꾸려면 빈 컵이 하나 더 필요한 것과 같다.

:::exam 정렬 알고리즘
버블 정렬과 선택 정렬(가장 작은 값을 찾아 앞으로 보내기)은 실기에서 "몇 회전 후의 배열 상태"를 묻는 형태로 나온다. 위 코드에서 `i`가 0일 때 한 바퀴가 끝난 상태는 `2 5 1 6 9`다.
:::

## 7-5. 2차원 배열

표 모양 데이터다. `int m[2][3]`은 2행 3열.

```c run
#include <stdio.h>

int main(void) {
    int m[2][3] = {
        {1, 2, 3},
        {4, 5, 6}
    };
    for (int r = 0; r < 2; r++) {
        int rowSum = 0;
        for (int c = 0; c < 3; c++) {
            printf("%3d", m[r][c]);
            rowSum += m[r][c];
        }
        printf(" | 합 %d\n", rowSum);
    }
    return 0;
}
```

```out
  1  2  3 | 합 6
  4  5  6 | 합 15
```

메모리에는 `1 2 3 4 5 6`처럼 **행 순서대로 한 줄로** 저장된다. 그래서 `m[1][0]`은 맨 앞에서 3칸 뒤다.

:::q 7-1 | 배열 출력 예측 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int main(void) {
    int a[5] = {1, 2, 3};
    for (int i = 1; i < 5; i++) {
        a[i] = a[i] + a[i - 1];
    }
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```
:::

:::ans
```out
1 3 6 6 6 
```

처음 배열은 `{1, 2, 3, 0, 0}`. 각 칸에 "바로 앞 칸(이미 바뀐 값)"을 더한다. a[1]=2+1=3, a[2]=3+3=6, a[3]=0+6=6, a[4]=0+6=6. 앞 칸이 **이미 바뀐 값**이라는 게 포인트다. 이렇게 하면 누적 합 배열이 된다.
:::

:::q 7-2 | 거꾸로 뒤집기 | ★★
배열 `{1, 2, 3, 4, 5, 6}`을 새 배열을 만들지 않고 제자리에서 `{6, 5, 4, 3, 2, 1}`로 뒤집으시오.
:::

:::ans
```c run
#include <stdio.h>

int main(void) {
    int a[] = {1, 2, 3, 4, 5, 6};
    int n = sizeof(a) / sizeof(a[0]);
    for (int i = 0; i < n / 2; i++) {
        int t = a[i];
        a[i] = a[n - 1 - i];
        a[n - 1 - i] = t;
    }
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

```out
6 5 4 3 2 1 
```

앞에서 i번째와 뒤에서 i번째(`n - 1 - i`)를 바꾼다. 반복을 `n / 2`까지만 해야 한다. 끝까지 돌면 두 번 바꿔서 원래대로 돌아온다.
:::

:::q 7-3 | 2차원 배열 대각선 | ★★
3×3 배열에서 왼쪽 위→오른쪽 아래 대각선의 합을 구하시오.

```c
int m[3][3] = {{1,2,3},{4,5,6},{7,8,9}};
```
:::

:::ans
```c run
#include <stdio.h>

int main(void) {
    int m[3][3] = {{1,2,3},{4,5,6},{7,8,9}};
    int sum = 0;
    for (int i = 0; i < 3; i++) sum += m[i][i];
    printf("%d\n", sum);
    return 0;
}
```

```out
15
```

대각선은 행 번호와 열 번호가 같은 칸(`m[i][i]`)이라 반복문 하나면 된다. 반대쪽 대각선은 `m[i][2 - i]`다.
:::

# ch8 | 8 | 문자열 | 자료 다루기
> C에는 문자열 자료형이 따로 없다. 끝에 \0이 붙은 char 배열일 뿐이다.

## 8-1. 문자열은 char 배열

```c run
#include <stdio.h>

int main(void) {
    char s[] = "Hi C";
    printf("%s\n", s);
    printf("크기 %zu\n", sizeof(s));
    for (int i = 0; i < (int)sizeof(s); i++) {
        if (s[i] != '\0') printf("[%d] '%c' %d\n", i, s[i], s[i]);
        else               printf("[%d] '\\0' %d\n", i, s[i]);
    }
    return 0;
}
```

```out
Hi C
크기 5
[0] 'H' 72
[1] 'i' 105
[2] ' ' 32
[3] 'C' 67
[4] '\0' 0
```

글자는 4개인데 크기는 5다. 맨 끝에 **널 문자 `\0`(값 0)** 이 자동으로 붙기 때문이다. `printf("%s")`, `strlen` 같은 함수는 이 `\0`을 만날 때까지 읽는다. 그래서 문자열을 담을 배열은 항상 **글자 수 + 1** 칸이 필요하다.

:::warn 한글은 한 글자가 여러 바이트
`char s[] = "가";`의 크기는 1+1이 아니라 4(UTF-8 기준 한글 3바이트 + `\0`)다. `char` 하나에는 영문·숫자·기호만 들어간다고 생각하자.
:::

## 8-2. 문자열 함수

`#include <string.h>`가 필요하다.

| 함수 | 하는 일 |
|---|---|
| `strlen(s)` | 길이 (`\0` 제외) |
| `strcpy(dst, src)` | src를 dst에 복사 |
| `strcat(dst, src)` | dst 뒤에 src를 이어 붙임 |
| `strcmp(a, b)` | 같으면 0, a가 사전순 앞이면 음수, 뒤면 양수 |

```c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[20];
    strcpy(name, "Kim");      // name = "Kim"; 은 안 된다
    strcat(name, " Coder");
    printf("%s (%zu글자)\n", name, strlen(name));

    printf("%d\n", strcmp("apple", "apple") == 0);
    printf("%d\n", strcmp("apple", "banana") < 0);
    return 0;
}
```

```out
Kim Coder (9글자)
1
1
```

:::warn 문자열은 = 로 넣을 수 없고 == 로 비교할 수 없다
`name = "Kim";`은 컴파일 에러다(배열 이름에는 대입이 안 된다). `if (a == b)`는 글자를 비교하는 게 아니라 **두 배열의 주소**를 비교해서 거의 항상 거짓이다. 복사는 `strcpy`, 비교는 `strcmp`.
:::

## 8-3. 문자열 입력

```c run in="Lee Jieun"
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[50];
    printf("이름: ");
    fgets(line, sizeof(line), stdin);       // 한 줄 전체(공백 포함)
    line[strcspn(line, "\n")] = '\0';       // 끝에 딸려 온 엔터 지우기
    printf("[%s] %zu글자\n", line, strlen(line));
    return 0;
}
```

```out
이름: Lee Jieun
[Lee Jieun] 9글자
```

| 방법 | 공백 | 길이 제한 |
|---|---|---|
| `scanf("%s", s)` | 공백 앞까지만 읽음 (`Lee`) | 없음 → 넘치면 위험 |
| `fgets(s, 크기, stdin)` | 줄 전체 | 크기-1까지만 → 안전 |

`scanf("%s", s)`에는 `&`를 붙이지 않는다. 배열 이름 `s` 자체가 이미 주소이기 때문이다(11장).

## 8-4. 직접 한 글자씩 다루기

`\0`이 나올 때까지 반복하는 패턴이 문자열 처리의 기본이다.

```c run
#include <stdio.h>

int main(void) {
    char s[] = "Hello World 2026";
    int upper = 0, digit = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] >= 'A' && s[i] <= 'Z') upper++;
        else if (s[i] >= '0' && s[i] <= '9') digit++;
        if (s[i] >= 'a' && s[i] <= 'z') s[i] -= 32;   // 소문자 → 대문자
    }
    printf("%s\n대문자 %d개, 숫자 %d개\n", s, upper, digit);
    return 0;
}
```

```out
HELLO WORLD 2026
대문자 2개, 숫자 4개
```

:::q 8-1 | strlen과 sizeof | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char a[10] = "code";
    char b[] = "code";
    printf("%zu %zu\n", strlen(a), sizeof(a));
    printf("%zu %zu\n", strlen(b), sizeof(b));
    a[2] = '\0';
    printf("%s %zu\n", a, strlen(a));
    return 0;
}
```
:::

:::ans
```out
4 10
4 5
co 2
```

`strlen`은 `\0` 앞까지 센 **글자 수**, `sizeof`는 배열이 차지하는 **칸 수**다. `a`는 10칸으로 만들었으니 10, `b`는 크기를 생략해 글자 4개 + `\0` = 5. `a[2]`에 `\0`을 넣으면 문자열은 거기서 끝난 걸로 취급된다. 뒤의 `'d'`, `'e'`는 메모리에 그대로 있지만 보이지 않는다.
:::

:::q 8-2 | 뒤집어 출력 | ★★
문자열 `"stressed"`를 거꾸로 출력하시오. (`desserts`가 나와야 한다)
:::

:::ans
```c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "stressed";
    for (int i = (int)strlen(s) - 1; i >= 0; i--) {
        putchar(s[i]);
    }
    putchar('\n');
    return 0;
}
```

```out
desserts
```

마지막 글자 위치는 `strlen(s) - 1`이다. `strlen(s)`부터 시작하면 `\0`부터 찍게 된다. `strlen`의 결과는 음수가 없는 `size_t`라 `(int)`로 바꿔 두면 `i >= 0` 비교가 안전하다.
:::

:::q 8-3 | 문자열을 숫자로 | ★★★
`atoi` 함수를 쓰지 않고, 문자열 `"4096"`을 정수 4096으로 바꾸어 2를 더한 값을 출력하시오.
:::

:::ans
```c run
#include <stdio.h>

int main(void) {
    char s[] = "4096";
    int n = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        n = n * 10 + (s[i] - '0');
    }
    printf("%d\n", n + 2);
    return 0;
}
```

```out
4098
```

앞 글자부터 읽으면서 "지금까지 값 × 10 + 새 자릿수"를 반복한다. 0 → 4 → 40 → 409 → 4096. 2장에서 본 `'7' - '0'` 계산과 6장의 자릿수 패턴을 합친 것이다.
:::
