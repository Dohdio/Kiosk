# 키오스크 연습

Android 8 이상, 최신 Android System WebView 환경을 권장한다. 프로젝트의 assets/index.html을 Chrome으로 열면 PC에서도 오프라인 실습이 가능하다. VS Code에서 수정 후 브라우저 새로고침으로 확인한다. 개발자 도구의 기기 모드에서 세로 800×1280과 가로 1280×800을 비교한다. check.html은 버튼 흐름을 자동 실행하고 탭 제목에 PASS 또는 ERROR를 표시한다.

## 식당, 테이블오더, 카페, 패스트푸드 2.0

네 번째 패스트푸드 칸을 누르면 세로형 주문기가 열린다. 매장식사나 포장주문을 누르면 자유롭게 주문할 수 있다. 강의에서는 첫 화면 하단의 **세트 주문 순서** 또는 **교환권 사용 순서**를 열고 **따라하기**를 누른다. 빨간 점선이 다음 버튼을 보여 준다. 파란 안내의 ×를 누르면 주문을 유지한 채 안내만 끈다.

실습용 리아불고기 세트는 7,500원이다. 교환권은 화면의 노란 바코드를 터치해 연습한다. 주문 확인에서 포인트 적립을 누르거나 카드 삽입 후 적립 질문에 예를 누르면 연습용 번호를 입력할 수 있다. 실제 번호나 카드를 사용하지 않는다.

assets/fast.js와 fast.css가 패스트푸드 화면과 동작을 담당한다. check.html?fastGuide는 강의 순서 두 개를, check.html?fastTest는 자유 주문과 교환권 차액, 선택적 적립을 검사한다.

세 번째 칸은 세로형 카페다. 메뉴 사진을 눌러 옵션을 고른 뒤 장바구니에 담는다. 결제하기 → 먹고가기 또는 포장하기 → 결제 방법 → 스탬프 연습(010 뒤 8자리 입력 또는 건너뛰기) → 모의 결제 → 영수증 선택 순서로 진행한다. assets/cafe.js에서 메뉴와 옵션을, assets/cafe.css에서 화면을 관리한다. check.html?cafeTest로 세 가지 결제 경로를 점검한다.

앱은 세로 8칸 선택 화면에서 시작한다. 첫 칸은 세로 식당키오스크다. 카드결제, 카카오페이, 모바일쿠폰, 후불결제를 연습하고 영수증 발급 여부를 선택한다. 카카오페이와 쿠폰은 화면 속 연습용 바코드를 터치해 전액 결제하는 방식이다. 두 번째 칸은 테이블오더로 Android에서 가로로 전환한다. PC에서는 브라우저 창을 가로로 조정한다. 대기 화면을 터치하면 3열 2행으로 음식이 표시된다. 아래로 스크롤하면 추가 메뉴가 보인다. 더치페이는 결제할 음식을 고르고 카드를 제거한 뒤 남은 음식을 결제한다.

## 구성

- DESIGN.md에 원본 화면 분석과 추정 동작을 정리했다.
- assets/table-order.js에서 두 종류가 공유하는 6개 분류, 54개 메뉴, 연습 가격, 추천 조합을 관리한다. 사진 번호는 sheets 배열 순서로 파일당 9개씩(마지막 캔 음료 파일은 6개) 왼쪽 위에서 오른쪽 아래로 매긴다. 네 번째 값이 true인 메뉴는 굽기 선택을 제공한다. assets/app.js는 주문 상태와 결제 분기를 관리한다.
- assets/style.css에서 비율과 색상을 조정한다. Main.java는 로컬 WebView와 Android 뒤로 가기를 담당한다. 앱은 네트워크 권한을 요구하지 않는다.

## Windows 빌드

현재 작업 폴더에는 도구가 준비되어 있다. 새 PC에서는 아래 ZIP을 .tools 안에 각각 풀어 다음 파일이 존재하도록 한다.

- [Corretto 17](https://corretto.aws/downloads/latest/amazon-corretto-17-x64-windows-jdk.zip) → .tools/jdk17*/bin/javac.exe
- [Android Platform 35](https://dl.google.com/android/repository/platform-35_r02.zip) → .tools/android-35/android.jar
- [Android Build Tools 35](https://dl.google.com/android/repository/build-tools_r35_windows.zip) → .tools/android-15/aapt.exe

PowerShell에서 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File build.ps1`을 실행한다. build/practice.jks는 로컬 테스트 서명용이다. 같은 기기에 업데이트 설치하려면 보관해야 한다. 공개 배포용 키는 별도 관리한다.

build/Kiosk.apk를 USB로 태블릿에 복사하고 파일 앱에서 열어 설치한다. 설치 권한 요청이 표시되면 해당 파일 앱에만 허용하고 설치 후 해제한다. 비행기 모드에서 시작, 옵션 수정, 카드 제거, 더치페이, 영수증, 장시간 미조작 시 주문 유지와 홈 버튼 초기화 및 시스템 뒤로 가기를 확인한다.
