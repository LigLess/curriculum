# ch9 | 9 | 함수 | 함수와 포인터
> 같은 코드를 이름 붙여 묶어 두고 필요할 때 부른다. 값은 복사되어 넘어간다는 것이 핵심.

## 9-1. 함수 만들기

```c run
#include <stdio.h>

int add(int a, int b) {     // 반환형 이름(매개변수)
    return a + b;
}

void line(int n) {          // 돌려줄 값이 없으면 void
    for (int i = 0; i < n; i++) putchar('-');
    putchar('\n');
}

int main(void) {
    line(12);
    printf("3 + 4 = %d\n", add(3, 4));
    int r = add(add(1, 2), 10);   // 안쪽 호출 결과가 바깥 인자로
    printf("r = %d\n", r);
    line(12);
    return 0;
}
```

```out
------------
3 + 4 = 7
r = 13
------------
```

`return`을 만나면 그 자리에서 함수가 끝나고 값을 들고 호출한 곳으로 돌아간다. `return` 뒤의 코드는 실행되지 않는다.

## 9-2. 선언을 먼저 써야 하는 이유

C 컴파일러는 위에서 아래로 읽는다. `main`에서 `add`를 부르는데 `add`가 `main` 아래에 정의되어 있으면, 컴파일러는 그런 함수를 아직 모른다. 그래서 위에 **선언(원형)** 만 먼저 써 둔다.

```c run
#include <stdio.h>

double area(double r);      // 함수 원형: 이런 함수가 뒤에 있다

int main(void) {
    printf("%.2f\n", area(3));
    return 0;
}

double area(double r) {
    return 3.14159 * r * r;
}
```

```out
28.27
```

## 9-3. 값에 의한 전달

함수에 넘긴 인자는 **복사본**이다. 함수 안에서 매개변수를 바꿔도 원래 변수는 그대로다.

```c run
#include <stdio.h>

void addTen(int x) {
    x = x + 10;
    printf("함수 안 x = %d\n", x);
}

int main(void) {
    int a = 5;
    addTen(a);
    printf("main의 a = %d\n", a);
    return 0;
}
```

```out
함수 안 x = 15
main의 a = 5
```

`addTen(a)`를 부르면 `a`의 값 5가 `x`라는 **새 칸**에 복사된다. `x`를 아무리 바꿔도 `a`와는 다른 칸이다. 시험지를 복사해서 친구에게 주면, 친구가 복사본에 낙서해도 내 원본은 깨끗한 것과 같다. 원본을 바꾸게 하려면 원본의 **주소**를 넘겨야 한다. 이게 10장 포인터의 출발점이다.

## 9-4. 지역 · 전역 · static 변수

| 종류 | 만드는 곳 | 살아 있는 기간 | 보이는 범위 |
|---|---|---|---|
| 지역 변수 | 함수·블록 안 | 함수가 끝나면 사라짐 | 그 블록 안 |
| 전역 변수 | 모든 함수 밖 | 프로그램 끝까지 | 파일 전체 |
| static 지역 변수 | 함수 안 + `static` | 프로그램 끝까지 (값 유지) | 그 함수 안 |

```c run
#include <stdio.h>

int total = 0;              // 전역

void visit(void) {
    int local = 0;          // 부를 때마다 새로 0
    static int count = 0;   // 처음 한 번만 0, 이후 값이 유지됨
    local++;
    count++;
    total++;
    printf("local=%d count=%d total=%d\n", local, count, total);
}

int main(void) {
    visit();
    visit();
    visit();
    return 0;
}
```

```out
local=1 count=1 total=1
local=1 count=2 total=2
local=1 count=3 total=3
```

`static` 지역 변수는 "함수 안에서만 보이지만 값은 잊지 않는 변수"다. 전역 변수는 어디서든 바꿀 수 있어서 편하지만, 프로그램이 커지면 누가 바꿨는지 추적하기 어렵다. 꼭 필요할 때만 쓴다.

:::exam static 변수
"함수를 여러 번 호출했을 때 static 변수 값"을 묻는 문제가 실기에 자주 나온다. 초기화 줄(`static int count = 0;`)은 **처음 한 번만** 실행된다는 걸 기억하자.
:::

## 9-5. 재귀 함수

함수가 자기 자신을 부르는 것. 반드시 **멈추는 조건**이 있어야 한다.

```c run
#include <stdio.h>

int fact(int n) {
    if (n <= 1) return 1;        // 멈추는 조건
    return n * fact(n - 1);      // 자기 자신 호출
}

int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    printf("5! = %d\n", fact(5));
    for (int i = 0; i < 10; i++) printf("%d ", fib(i));
    printf("\n");
    return 0;
}
```

```out
5! = 120
0 1 1 2 3 5 8 13 21 34 
```

`fact(5)`는 `5 * fact(4)`를 기다리고, `fact(4)`는 `4 * fact(3)`을 기다리고… `fact(1)`이 1을 돌려주는 순간 거꾸로 하나씩 계산이 끝나며 올라온다. 종이에 호출을 계단처럼 적어 보면 금방 이해된다.

```text
fact(5) = 5 * fact(4)
              4 * fact(3)
                  3 * fact(2)
                      2 * fact(1) = 1
                      2 * 1 = 2
                  3 * 2 = 6
              4 * 6 = 24
          5 * 24 = 120
```

:::q 9-1 | 값 전달 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int f(int a, int b) {
    a = a * 2;
    b = b + a;
    return a + b;
}

int main(void) {
    int a = 3, b = 4;
    int c = f(b, a);
    printf("%d %d %d\n", a, b, c);
    return 0;
}
```
:::

:::ans
```out
3 4 19
```

`f(b, a)`로 **순서를 바꿔** 넘겼다. 함수 안의 `a`는 4, `b`는 3으로 시작한다(이름이 같아도 main의 a, b와는 다른 칸). a = 8, b = 3 + 8 = 11, 반환값 19. main의 a, b는 복사본만 넘겼으니 3, 4 그대로다.
:::

:::q 9-2 | static | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int next(void) {
    static int n = 10;
    n += 5;
    return n;
}

int main(void) {
    int a = next();
    int b = next();
    int c = next() + next();
    printf("%d %d %d\n", a, b, c);
    return 0;
}
```
:::

:::ans
```out
15 20 55
```

`n`은 10에서 시작해 호출할 때마다 5씩 늘고 값이 유지된다. 15, 20, 그리고 세 번째·네 번째 호출이 25, 30이라 c = 55.
:::

:::q 9-3 | 재귀 추적 | ★★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

void p(int n) {
    if (n == 0) return;
    printf("%d ", n);
    p(n - 1);
    printf("%d ", n);
}

int main(void) {
    p(3);
    printf("\n");
    return 0;
}
```
:::

:::ans
```out
3 2 1 1 2 3 
```

재귀 호출 **앞**의 printf는 내려가면서(3, 2, 1) 실행되고, **뒤**의 printf는 가장 깊은 곳에서 돌아 나오면서(1, 2, 3) 실행된다. p(0)은 아무것도 안 하고 바로 돌아간다.
:::

# ch10 | 10 | 포인터 1 · 주소와 * | 함수와 포인터
> 포인터는 "주소를 담는 변수"다. 이 한 문장을 그림으로 그릴 수 있으면 포인터는 끝난 것이다.

## 10-1. 모든 변수에는 주소가 있다

메모리는 번호가 붙은 칸들의 긴 줄이다. 변수를 만들면 그 줄의 어딘가에 자리가 잡히고, 그 자리의 번호가 **주소**다. `&변수`로 주소를 얻는다.

```c
#include <stdio.h>

int main(void) {
    int a = 10;
    printf("값 %d, 주소 %p\n", a, (void *)&a);
    return 0;
}
```

```text
값 10, 주소 0x7ffd5e8a1b4c   ← 실행할 때마다 달라진다
```

주소 숫자 자체는 중요하지 않다. 중요한 건 "주소를 알면 그 칸에 접근할 수 있다"는 것이다.

## 10-2. 포인터 변수

주소를 담는 변수를 **포인터**라고 하고, 자료형 뒤에 `*`를 붙여 만든다.

```c run
#include <stdio.h>

int main(void) {
    int a = 10;
    int *p = &a;     // p에 a의 주소를 넣는다 → "p가 a를 가리킨다"

    printf("a = %d\n", a);
    printf("*p = %d\n", *p);   // p가 가리키는 곳의 값

    *p = 20;                   // p가 가리키는 곳(=a)에 20을 넣는다
    printf("a = %d\n", a);

    printf("%d\n", p == &a);   // p에 든 값은 a의 주소
    return 0;
}
```

```out
a = 10
*p = 10
a = 20
1
```

`*`가 두 군데서 다른 뜻으로 쓰여서 헷갈린다. 이렇게 구분하자.

| 위치 | 예 | 뜻 |
|---|---|---|
| 선언할 때 | `int *p;` | "p는 int의 주소를 담는 변수다" |
| 쓸 때 | `*p = 20;` | "p가 가리키는 곳으로 가서" |
| `&` | `&a` | "a의 주소" |

`*`와 `&`는 서로 반대 동작이다. `*&a`는 그냥 `a`다.

:::tip 포인터를 그림으로
변수는 상자, 포인터는 다른 상자를 가리키는 **화살표**다. 위 코드를 상자 두 개(`a`, `p`)와 화살표 하나로 그려 보자. `*p = 20`은 "화살표를 따라가서 그 상자에 20을 넣어라"다. 포인터 문제는 거의 다 이 그림으로 풀린다.
:::

## 10-3. 함수로 원본 바꾸기 (swap)

9장에서 함수는 복사본을 받는다고 했다. 원본을 바꾸려면 원본의 **주소**를 넘기고, 함수 안에서 `*`로 찾아가서 바꾼다.

```c run
#include <stdio.h>

void swapWrong(int x, int y) {   // 값만 복사됨
    int t = x; x = y; y = t;
}

void swap(int *x, int *y) {      // 주소를 받음
    int t = *x;
    *x = *y;
    *y = t;
}

int main(void) {
    int a = 1, b = 2;
    swapWrong(a, b);
    printf("swapWrong 후: a=%d b=%d\n", a, b);
    swap(&a, &b);
    printf("swap 후:      a=%d b=%d\n", a, b);
    return 0;
}
```

```out
swapWrong 후: a=1 b=2
swap 후:      a=2 b=1
```

이제 `scanf("%d", &n)`에 `&`를 붙이는 이유가 보인다. `scanf`도 원본 `n`에 값을 써 넣어야 하니 주소가 필요한 것이다.

## 10-4. 여러 값을 돌려받기

`return`은 값 하나만 돌려준다. 여러 개를 돌려받고 싶으면 결과를 담을 변수의 주소를 넘긴다.

```c run
#include <stdio.h>

void divide(int a, int b, int *q, int *r) {
    *q = a / b;
    *r = a % b;
}

int main(void) {
    int q, r;
    divide(17, 5, &q, &r);
    printf("17 / 5 = 몫 %d, 나머지 %d\n", q, r);
    return 0;
}
```

```out
17 / 5 = 몫 3, 나머지 2
```

## 10-5. NULL과 초기화

아무것도 가리키지 않는 포인터에는 `NULL`을 넣어 둔다. 초기화하지 않은 포인터에는 쓰레기 주소가 들어 있어서, `*p = 5;` 하는 순간 아무 데나 써 버린다.

```c
int *p = NULL;           // 아직 가리킬 곳 없음
if (p != NULL) {         // 쓰기 전에 확인
    *p = 5;
}
```

:::warn 포인터 자료형을 맞춰야 하는 이유
`int *`는 "가리키는 곳에서 4바이트를 int로 읽어라"는 뜻까지 담고 있다. `double`의 주소를 `int *`에 넣으면 8바이트 중 4바이트만 엉뚱하게 읽는다. 포인터의 자료형은 **가리키는 대상의 자료형**과 같아야 한다.
:::

:::q 10-1 | 포인터 추적 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int main(void) {
    int a = 3, b = 7;
    int *p = &a, *q = &b;
    *p = *p + *q;
    p = q;
    *p = *p * 2;
    printf("%d %d %d\n", a, b, *p);
    return 0;
}
```
:::

:::ans
```out
10 14 14
```

1. `*p = *p + *q` → a = 3 + 7 = 10
2. `p = q` → 이제 p도 b를 가리킨다 (화살표를 옮긴 것. 값은 안 바뀐다)
3. `*p = *p * 2` → b = 14
4. `*p`는 b이므로 14

`p = q`와 `*p = *q`의 차이가 핵심이다. 앞은 **화살표를 옮기는 것**, 뒤는 **가리키는 상자의 값을 복사하는 것**이다.
:::

:::q 10-2 | 함수와 포인터 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

void f(int *x, int y) {
    *x = *x + y;
    y = *x * 2;
}

int main(void) {
    int a = 5, b = 3;
    f(&a, b);
    f(&b, a);
    printf("%d %d\n", a, b);
    return 0;
}
```
:::

:::ans
```out
8 11
```

첫 호출 `f(&a, b)`: a = 5 + 3 = 8. y는 복사본이라 바꿔도 b는 그대로 3.
두 번째 `f(&b, a)`: b = 3 + 8 = 11.
주소로 받은 쪽만 원본이 바뀐다.
:::

:::q 10-3 | 최대·최소 돌려받기 | ★★★
배열과 길이를 받아 최댓값과 최솟값을 한 번에 돌려주는 함수 `minmax`를 작성하시오. `{4, 9, -2, 7}`이면 `최대 9, 최소 -2`.
:::

:::ans
```c run
#include <stdio.h>

void minmax(int a[], int n, int *max, int *min) {
    *max = *min = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > *max) *max = a[i];
        if (a[i] < *min) *min = a[i];
    }
}

int main(void) {
    int arr[] = {4, 9, -2, 7};
    int hi, lo;
    minmax(arr, 4, &hi, &lo);
    printf("최대 %d, 최소 %d\n", hi, lo);
    return 0;
}
```

```out
최대 9, 최소 -2
```

결과를 담을 변수 `hi`, `lo`의 주소를 넘기고, 함수는 `*max`, `*min`으로 거기에 직접 쓴다. 배열은 왜 `&` 없이 그냥 넘겼는지는 다음 장에서 나온다.
:::

# ch11 | 11 | 포인터 2 · 배열과 문자열 | 함수와 포인터
> 배열 이름은 첫 칸의 주소다. 이걸 알면 배열, 문자열, 함수 인자가 한 번에 이해된다.

## 11-1. 배열 이름 = 첫 칸 주소

```c run
#include <stdio.h>

int main(void) {
    int a[4] = {10, 20, 30, 40};
    int *p = a;                 // &a[0]과 같다

    printf("%d %d\n", a[0], *p);
    printf("%d %d\n", a[2], *(p + 2));
    printf("%d\n", p[3]);       // 포인터에도 [] 를 쓸 수 있다
    printf("%d\n", *a + 1);     // (*a) + 1 = 11
    printf("%d\n", *(a + 1));   // a[1] = 20
    return 0;
}
```

```out
10 10
30 30
40
11
20
```

**`a[i]`는 `*(a + i)`의 다른 표기일 뿐이다.** 컴파일러는 실제로 `a[i]`를 `*(a + i)`로 바꿔서 처리한다.

## 11-2. 포인터 + 1은 한 칸

`p + 1`은 주소에 1바이트를 더하는 게 아니라 **가리키는 자료형 한 칸만큼** 뒤로 간다. `int *`면 4바이트, `double *`면 8바이트.

:::fig `int *p`에서 `p + 1`은 다음 int 칸(4바이트 뒤)을 가리킨다.
<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="배열 네 칸과 포인터가 한 칸씩 이동하는 그림">
<style>
.pc-cell{fill:var(--paper);stroke:var(--line2);stroke-width:1.2}
.pc-on{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2;opacity:0}
.pc-on0{animation:pcon 8s infinite 0s}.pc-on1{animation:pcon 8s infinite 2s}.pc-on2{animation:pcon 8s infinite 4s}.pc-on3{animation:pcon 8s infinite 6s}
@keyframes pcon{0%{opacity:0}4%,22%{opacity:1}26%,100%{opacity:0}}
.pc-arrow{animation:pcmv 8s infinite steps(1)}
@keyframes pcmv{0%{transform:translateX(0)}25%{transform:translateX(130px)}50%{transform:translateX(260px)}75%{transform:translateX(390px)}100%{transform:translateX(0)}}
.pc-lb{animation:pclb 8s infinite steps(1)}
.pc-l0{animation:pcl 8s infinite 0s}.pc-l1{animation:pcl 8s infinite 2s}.pc-l2{animation:pcl 8s infinite 4s}.pc-l3{animation:pcl 8s infinite 6s}
@keyframes pcl{0%{opacity:0}3%,23%{opacity:1}25%,100%{opacity:0}}
</style>
<g font-family="var(--mono)" font-size="15">
<rect class="pc-cell" x="60" y="70" width="120" height="56" rx="8"/><rect class="pc-on pc-on0" x="60" y="70" width="120" height="56" rx="8"/>
<rect class="pc-cell" x="190" y="70" width="120" height="56" rx="8"/><rect class="pc-on pc-on1" x="190" y="70" width="120" height="56" rx="8"/>
<rect class="pc-cell" x="320" y="70" width="120" height="56" rx="8"/><rect class="pc-on pc-on2" x="320" y="70" width="120" height="56" rx="8"/>
<rect class="pc-cell" x="450" y="70" width="120" height="56" rx="8"/><rect class="pc-on pc-on3" x="450" y="70" width="120" height="56" rx="8"/>
<text class="svgm" x="120" y="104" text-anchor="middle">10</text><text class="svgm" x="250" y="104" text-anchor="middle">20</text>
<text class="svgm" x="380" y="104" text-anchor="middle">30</text><text class="svgm" x="510" y="104" text-anchor="middle">40</text>
<text class="svgs" x="120" y="150" text-anchor="middle" font-size="12">a[0] · 1000번지</text><text class="svgs" x="250" y="150" text-anchor="middle" font-size="12">a[1] · 1004번지</text>
<text class="svgs" x="380" y="150" text-anchor="middle" font-size="12">a[2] · 1008번지</text><text class="svgs" x="510" y="150" text-anchor="middle" font-size="12">a[3] · 1012번지</text>
<g class="pc-arrow"><path d="M120 22 V60" stroke="var(--hi)" stroke-width="2.5"/><path d="M113 52 L120 64 L127 52 Z" fill="var(--hi)"/></g>
<text class="svgm pc-l0" x="134" y="30" fill="var(--accent)" font-weight="600">p</text>
<text class="svgm pc-l1" x="264" y="30" fill="var(--accent)" font-weight="600">p + 1</text>
<text class="svgm pc-l2" x="394" y="30" fill="var(--accent)" font-weight="600">p + 2</text>
<text class="svgm pc-l3" x="524" y="30" fill="var(--accent)" font-weight="600">p + 3</text>
</g>
</svg>
:::

```c run
#include <stdio.h>

int main(void) {
    int a[] = {3, 6, 9, 12};
    int *p = a;
    int sum = 0;
    while (p < a + 4) {     // 배열 끝 주소 전까지
        sum += *p;
        p++;                // 다음 칸으로
    }
    printf("합 %d\n", sum);
    printf("주소 차이 %ld칸\n", (long)(&a[3] - &a[0]));
    return 0;
}
```

```out
합 30
주소 차이 3칸
```

## 11-3. 함수에 배열 넘기기

배열을 함수에 넘기면 배열 전체가 복사되지 않고 **첫 칸의 주소만** 넘어간다. 그래서

- 함수 안에서 배열 칸을 바꾸면 **원본이 바뀐다.**
- 함수 안에서는 배열 크기를 알 수 없어서 **길이를 따로 넘겨야 한다.**

```c run
#include <stdio.h>

void doubleAll(int arr[], int n) {    // int *arr 와 완전히 같다
    printf("함수 안 sizeof(arr) = %zu\n", sizeof(arr));
    for (int i = 0; i < n; i++) arr[i] *= 2;
}

int main(void) {
    int a[5] = {1, 2, 3, 4, 5};
    printf("main sizeof(a) = %zu\n", sizeof(a));
    doubleAll(a, 5);
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

```out
main sizeof(a) = 20
함수 안 sizeof(arr) = 8
2 4 6 8 10 
```

함수 안의 `arr`는 이미 포인터라서 `sizeof`가 배열 크기(20)가 아니라 포인터 크기(64비트 PC에서 8)를 준다. 7장에서 "함수 매개변수에는 `sizeof` 공식이 안 통한다"고 한 이유가 이것이다.

## 11-4. 문자열과 포인터

```c run
#include <stdio.h>

int main(void) {
    char arr[] = "cat";       // 배열: 글자를 내 칸에 복사해 둠 → 수정 가능
    const char *ptr = "dog";  // 포인터: 읽기 전용 영역의 문자열을 가리킴

    arr[0] = 'b';
    printf("%s %s\n", arr, ptr);
    printf("%c %c\n", *(ptr + 1), ptr[2]);

    ptr = "fox";              // 포인터는 다른 문자열을 가리키게 바꿀 수 있다
    printf("%s\n", ptr);
    return 0;
}
```

```out
bat dog
o g
fox
```

`char *ptr = "dog";`로 만든 문자열은 수정하면 안 된다(`ptr[0] = 'f'`는 실행 중에 죽을 수 있다). 그래서 `const`를 붙여 두는 게 안전하다. 글자를 바꿀 문자열은 배열로 만든다.

## 11-5. 포인터 배열과 이중 포인터

```c run
#include <stdio.h>

int main(void) {
    const char *days[] = {"월", "화", "수"};   // 문자열 주소 3개를 담은 배열
    for (int i = 0; i < 3; i++) printf("%s ", days[i]);
    printf("\n");

    int x = 5;
    int *p = &x;
    int **pp = &p;           // 포인터의 주소를 담는 포인터
    **pp = 50;               // pp → p → x
    printf("x = %d\n", x);
    return 0;
}
```

```out
월 화 수 
x = 50
```

`**pp`는 화살표를 두 번 따라가는 것이다. 이중 포인터는 "함수 안에서 포인터 자체를 바꾸고 싶을 때"(예: 동적 메모리를 할당해서 돌려줄 때) 쓴다.

:::exam 포인터와 배열
`*(p + 2)`, `*p + 2`, `p[2]`, `*(a + 1) + 1` 같은 식의 값을 묻는 문제가 정보처리기사 실기 C 문제의 단골이다. `*` 가 `+` 보다 먼저라는 것, 그리고 `a[i]` = `*(a + i)` 두 가지로 거의 다 풀린다.
:::

:::q 11-1 | 포인터 연산 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

int main(void) {
    int a[] = {5, 10, 15, 20, 25};
    int *p = a + 1;
    printf("%d\n", *p + 2);
    printf("%d\n", *(p + 2));
    printf("%d\n", p[-1]);
    p += 2;
    printf("%d\n", *p++);
    printf("%d\n", *p);
    return 0;
}
```
:::

:::ans
```out
12
20
5
20
25
```

`p`를 그림으로 따라가면 된다.

| 코드 | p가 가리키는 곳 | 출력 |
|---|---|---|
| `int *p = a + 1;` | `a[1]` (10) | |
| `*p + 2` | 그대로 | 10 + 2 = **12** (`*`가 `+`보다 먼저) |
| `*(p + 2)` | 그대로 | `a[3]` = **20** |
| `p[-1]` | 그대로 | `*(p - 1)` = `a[0]` = **5** |
| `p += 2;` | `a[3]` (20) | |
| `*p++` | 출력 후 `a[4]`로 | **20** |
| `*p` | `a[4]` | **25** |

`*(p + 2)`나 `p[-1]`은 계산만 할 뿐 `p` 자체를 옮기지 않는다. `p`가 실제로 움직이는 건 `p += 2`와 `p++`뿐이다. `*p++`는 "지금 가리키는 값을 쓰고, 그다음 p를 한 칸 옮긴다"는 뜻으로, 4장의 후위 증가와 같은 규칙이다.
:::

:::q 11-2 | 배열을 받는 함수 | ★★
배열에서 짝수의 개수를 세는 함수 `countEven(int *a, int n)`을 포인터 연산만으로(`[]` 없이) 작성하시오.
:::

:::ans
```c run
#include <stdio.h>

int countEven(int *a, int n) {
    int cnt = 0;
    for (int *p = a; p < a + n; p++) {
        if (*p % 2 == 0) cnt++;
    }
    return cnt;
}

int main(void) {
    int arr[] = {3, 8, 12, 7, 6, 1};
    printf("%d\n", countEven(arr, 6));
    return 0;
}
```

```out
3
```

`p`가 첫 칸부터 `a + n`(마지막 칸 바로 다음 주소) 전까지 한 칸씩 이동한다. `a + n`은 존재하지 않는 칸이지만 "여기서 멈춰라"라는 표시로 주소를 비교하는 건 괜찮다. 실제로 `*(a + n)`을 읽으면 안 된다.
:::

:::q 11-3 | 문자열 길이 직접 구하기 | ★★★
`strlen`을 쓰지 않고, 포인터로 문자열 길이를 구하는 함수 `myLen(const char *s)`를 작성하시오.
:::

:::ans
```c run
#include <stdio.h>

int myLen(const char *s) {
    const char *start = s;
    while (*s != '\0') s++;
    return (int)(s - start);
}

int main(void) {
    printf("%d %d\n", myLen("pointer"), myLen(""));
    return 0;
}
```

```out
7 0
```

`s`를 `\0`이 나올 때까지 밀고 나간 뒤, 끝 주소에서 시작 주소를 빼면 그 사이 칸 수가 곧 길이다. 같은 배열 안의 두 포인터를 빼면 "몇 칸 떨어져 있는지"가 나온다. 실제 `strlen`도 이런 식으로 만들어져 있다.
:::

# ch12 | 12 | 구조체 | 함수와 포인터
> 서로 다른 자료형을 하나로 묶어 새 자료형을 만든다. 학생 한 명, 상품 하나 같은 단위.

## 12-1. struct 만들기

```c run
#include <stdio.h>
#include <string.h>

struct Student {
    char name[20];
    int kor, eng;
    double avg;
};

int main(void) {
    struct Student s1;
    strcpy(s1.name, "Kim");
    s1.kor = 90;
    s1.eng = 75;
    s1.avg = (s1.kor + s1.eng) / 2.0;

    struct Student s2 = {"Lee", 80, 100, 0};   // 선언 순서대로 초기화
    s2.avg = (s2.kor + s2.eng) / 2.0;

    printf("%s %.1f\n", s1.name, s1.avg);
    printf("%s %.1f\n", s2.name, s2.avg);
    return 0;
}
```

```out
Kim 82.5
Lee 90.0
```

구조체 안의 각 칸을 **멤버**라고 하고, `변수.멤버`로 접근한다. 구조체 변수끼리는 `s2 = s1;`처럼 통째로 대입(복사)할 수 있다. 배열과 다른 점이다.

## 12-2. typedef로 이름 줄이기

매번 `struct Student`라고 쓰기 번거로우면 `typedef`로 별명을 붙인다.

```c
typedef struct {
    int x, y;
} Point;          // 이제 Point p; 로 쓸 수 있다
```

## 12-3. 구조체 배열

```c run
#include <stdio.h>

typedef struct {
    char name[20];
    int score;
} Player;

int main(void) {
    Player team[3] = {
        {"민수", 72},
        {"지은", 95},
        {"현우", 88}
    };
    int best = 0;
    for (int i = 1; i < 3; i++) {
        if (team[i].score > team[best].score) best = i;
    }
    printf("1등: %s (%d점)\n", team[best].name, team[best].score);
    return 0;
}
```

```out
1등: 지은 (95점)
```

## 12-4. 구조체 포인터와 ->

구조체를 함수에 그냥 넘기면 통째로 복사된다(크면 느리고, 원본도 안 바뀐다). 보통은 주소를 넘긴다. 포인터로 멤버에 접근할 때는 `(*p).멤버` 대신 `p->멤버`를 쓴다.

```c run
#include <stdio.h>

typedef struct {
    char name[20];
    int hp;
} Monster;

void hit(Monster *m, int damage) {
    m->hp -= damage;               // (*m).hp -= damage; 와 같다
    if (m->hp < 0) m->hp = 0;
}

int main(void) {
    Monster slime = {"슬라임", 30};
    hit(&slime, 12);
    printf("%s HP %d\n", slime.name, slime.hp);
    hit(&slime, 40);
    printf("%s HP %d\n", slime.name, slime.hp);
    return 0;
}
```

```out
슬라임 HP 18
슬라임 HP 0
```

| 가진 것 | 멤버 접근 |
|---|---|
| 구조체 변수 `s` | `s.hp` |
| 구조체 포인터 `p` | `p->hp` 또는 `(*p).hp` |

`*p.hp`라고 쓰면 `.`이 `*`보다 먼저라 `*(p.hp)`가 되어 에러다. 그래서 괄호를 치거나 `->`를 쓴다.

:::q 12-1 | 구조체 복사 | ★★
다음 코드의 실행 결과를 쓰시오.

```c run
#include <stdio.h>

typedef struct { int x, y; } Point;

void move1(Point p) { p.x += 10; }
void move2(Point *p) { p->y += 10; }

int main(void) {
    Point a = {1, 2};
    Point b = a;
    b.x = 5;
    move1(a);
    move2(&a);
    printf("%d %d / %d %d\n", a.x, a.y, b.x, b.y);
    return 0;
}
```
:::

:::ans
```out
1 12 / 5 2
```

`b = a`는 값 전체를 **복사**한 것이라 `b.x = 5`는 a에 영향이 없다. `move1`은 복사본을 받으니 a.x는 그대로 1. `move2`는 주소를 받아 a.y를 12로 바꾼다.
:::

:::q 12-2 | 성적표 | ★★★
학생 3명의 이름, 국어, 수학 점수를 구조체 배열에 넣고, 평균이 높은 순서로 출력하시오.

```out
지은 95.0
현우 82.5
민수 70.0
```
:::

:::ans
```c run
#include <stdio.h>

typedef struct {
    char name[20];
    int kor, math;
    double avg;
} Student;

int main(void) {
    Student s[3] = {{"민수", 60, 80}, {"지은", 100, 90}, {"현우", 85, 80}};
    int n = 3;
    for (int i = 0; i < n; i++) s[i].avg = (s[i].kor + s[i].math) / 2.0;

    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (s[j].avg < s[j + 1].avg) {
                Student t = s[j];     // 구조체 통째로 바꾸기
                s[j] = s[j + 1];
                s[j + 1] = t;
            }

    for (int i = 0; i < n; i++) printf("%s %.1f\n", s[i].name, s[i].avg);
    return 0;
}
```

```out
지은 95.0
현우 82.5
민수 70.0
```

7장의 버블 정렬과 똑같은데, 비교는 `avg` 멤버로 하고 바꿀 때는 **구조체 전체**를 바꾼다. 점수만 바꾸면 이름과 점수가 서로 어긋난다.
:::
