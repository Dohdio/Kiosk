# 키오스크 연습

Android 8 이상, 최신 Android System WebView 환경을 권장한다. 프로젝트의 assets/index.html을 Chrome으로 열면 PC에서도 오프라인 실습이 가능하다. VS Code에서 수정 후 브라우저 새로고침으로 확인한다. 개발자 도구의 기기 모드에서 세로 800×1280과 가로 1280×800을 비교한다. check.html은 버튼 흐름을 자동 실행하고 탭 제목에 PASS 또는 ERROR를 표시한다.

## 구성

- DESIGN.md에 원본 화면 분석과 추정 동작을 정리했다.
- assets/app.js에서 상품, 가격, 분류, 옵션, 화면 상태와 결제 분기를 관리한다. 상품 번호는 food.png의 왼쪽 위부터 행 순서대로 0~8이다. 새 업종은 상품 목록, 가격, 추천 조합과 사진 매핑을 함께 변경한다.
- assets/style.css에서 비율과 색상을 조정한다. Main.java는 로컬 WebView와 Android 뒤로 가기를 담당한다. 앱은 네트워크 권한을 요구하지 않는다.

## Windows 빌드

현재 작업 폴더에는 도구가 준비되어 있다. 새 PC에서는 아래 ZIP을 .tools 안에 각각 풀어 다음 파일이 존재하도록 한다.

- [Corretto 17](https://corretto.aws/downloads/latest/amazon-corretto-17-x64-windows-jdk.zip) → .tools/jdk17*/bin/javac.exe
- [Android Platform 35](https://dl.google.com/android/repository/platform-35_r02.zip) → .tools/android-35/android.jar
- [Android Build Tools 35](https://dl.google.com/android/repository/build-tools_r35_windows.zip) → .tools/android-15/aapt.exe

PowerShell에서 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File build.ps1`을 실행한다. build/practice.jks는 로컬 테스트 서명용이다. 같은 기기에 업데이트 설치하려면 보관해야 한다. 공개 배포용 키는 별도 관리한다.

build/Kiosk.apk를 USB로 태블릿에 복사하고 파일 앱에서 열어 설치한다. 설치 권한 요청이 표시되면 해당 파일 앱에만 허용하고 설치 후 해제한다. 비행기 모드에서 시작, 옵션 수정, 카드 제거, 더치페이, 영수증, 120초 자동 초기화 및 시스템 뒤로 가기를 확인한다.
