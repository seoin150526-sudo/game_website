// 전체 화면 켜기/끄기
// 브라우저의 전체 화면 기능을 직접 쓴다. 반드시 버튼 클릭 같은 "사용자 입력" 안에서 불러야 한다.
// (브라우저는 사용자가 누르지 않았는데 화면을 가득 채우는 것을 막는다)

export function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

// onFail: 전체 화면을 쓸 수 없을 때 불린다 (지원하지 않는 브라우저, 앱 안의 미리보기 창 등)
export function toggleFullscreen(onFail) {
  if (isFullscreen()) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    return;
  }

  const target = document.getElementById('game') || document.documentElement;
  const request = target.requestFullscreen || target.webkitRequestFullscreen;
  const enabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!request || !enabled) {
    onFail();
    return;
  }

  let answered = false;
  const result = request.call(target, { navigationUI: 'hide' });
  if (result && typeof result.then === 'function') {
    result.then(
      () => {
        answered = true;
      },
      () => {
        answered = true;
        onFail();
      },
    );
  }
  // 어떤 환경은 요청을 거절하지도 받아들이지도 않고 그냥 무시한다. 잠시 뒤에도 안 켜졌으면 실패로 본다.
  setTimeout(() => {
    if (!answered && !isFullscreen()) onFail();
  }, 1500);
}

// 전체 화면이 켜지거나 꺼질 때마다 callback을 부른다. 돌려받은 함수를 부르면 감시를 멈춘다.
export function onFullscreenChange(callback) {
  const handler = () => callback(isFullscreen());
  document.addEventListener('fullscreenchange', handler);
  document.addEventListener('webkitfullscreenchange', handler);
  return () => {
    document.removeEventListener('fullscreenchange', handler);
    document.removeEventListener('webkitfullscreenchange', handler);
  };
}
