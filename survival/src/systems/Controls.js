// WASD 이동 입력.
// 키 이름(event.code)으로 읽기 때문에 한글 입력 상태에서도 W·A·S·D가 그대로 동작한다.
const MOVE_KEYS = {
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};

export default class Controls {
  constructor(scene) {
    this.held = { up: false, down: false, left: false, right: false };

    this.onKeyDown = (event) => this.setKey(event, true);
    this.onKeyUp = (event) => this.setKey(event, false);
    // 다른 창으로 전환했다가 돌아오면 키가 눌린 채로 남지 않게 모두 뗀다.
    this.onBlur = () => {
      Object.keys(this.held).forEach((dir) => {
        this.held[dir] = false;
      });
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    scene.events.once('shutdown', () => this.destroy());
  }

  setKey(event, isDown) {
    const dir = MOVE_KEYS[event.code];
    if (!dir) return;
    this.held[dir] = isDown;
    event.preventDefault();
  }

  // 이동 방향을 길이 1인 벡터로 돌려준다. 대각선도 길이가 1이라 속도가 빨라지지 않는다.
  getMoveVector() {
    const x = Number(this.held.right) - Number(this.held.left);
    const y = Number(this.held.down) - Number(this.held.up);
    const length = Math.hypot(x, y);
    return length === 0 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}
