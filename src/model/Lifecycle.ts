// 生命週期回調函數
class Lifecycle {
  // 渲染前的回調
  #beforeRenderCallback: any;
  // 渲染後的回調
  #renderedCallback: any;
  // 更新前的回調
  #beforeUpdateCallback: any;
  // 更新後的回調
  #updatedCallback: any;
  // 銷毀前的回調
  #beforeDestroyCallback: any;
  // 銷毀後的回調
  #destroyedCallback: any;

  // 開始時間
  #startAt: any;
  // 渲染時間
  #renderSec: any;
  // 更新計時器
  #updateTimer: any;

  // 構造函數，初始化生命週期回調
  constructor(body: Record<string, void | null> = {}) {
    this.#beforeRenderCallback = body.before_render || void 0;
    this.#renderedCallback = body.rendered || void 0;
    this.#beforeUpdateCallback = body.before_update || void 0;
    this.#updatedCallback = body.updated || void 0;
    this.#beforeDestroyCallback = body.before_destroy || void 0;
    this.#destroyedCallback = body.destroyed || void 0;
  }

  // 執行前置動作
  async #beforeAction(cb: any) {
    return new $Promise((res, _) => {
      res(cb() === false ? false : true);
    });
  }

  // 執行後置動作
  #afterAction(cb: any, sec: number) {
    cb(sec);
  }

  // 渲染方法
  async render(cb: () => Promise<any>) {
    // 記錄開始時間
    this.#startAt = $Date.now();

    // 執行渲染前的回調（如果存在）
    if (this.#beforeRenderCallback != null && (await this.#beforeAction(this.#beforeRenderCallback)) === false) {
      return;
    }

    // 執行渲染回調
    await cb();

    // 計算渲染時間
    this.#renderSec = $Date[_now]() - this.#startAt;

    // console.log("render time:", this.#renderSec / 1000);

    // 執行渲染後的回調（如果存在）
    if (this.#renderedCallback == null) {
      return;
    }

    this.#afterAction(this.#renderedCallback, this.#renderSec / 1000);
  }

  // 更新方法
  async update(cb: () => Promise<any>) {
    // 清除之前的更新計時器
    clearTimeout(this.#updateTimer);

    this.#updateTimer = $setTimeout(async () => {
      // 記錄開始時間
      this.#startAt = $Date.now();

      // 執行更新前的回調（如果存在）
      if (this.#beforeUpdateCallback != null && (await this.#beforeAction(this.#beforeUpdateCallback)) === false) {
        return;
      }

      // 執行更新回調
      await cb();

      // 計算更新時間
      this.#renderSec = $Date[_now]() - this.#startAt;

      // console.log("update time:", this.#renderSec / 1000);

      // 執行更新後的回調（如果存在）
      if (this.#updatedCallback == null) {
        return;
      }

      this.#afterAction(this.#updatedCallback, this.#renderSec / 1000);
    }, 0);
  }

  // 銷毀方法
  async destroy(cb: () => Promise<any>) {
    // 記錄開始時間
    this.#startAt = $Date.now();

    // 執行銷毀前的回調（如果存在）
    if (this.#beforeDestroyCallback != null && (await this.#beforeAction(this.#beforeDestroyCallback)) === false) {
      return;
    }

    // 執行銷毀回調
    await cb();

    // 計算銷毀時間
    this.#renderSec = $Date[_now]() - this.#startAt;

    // console.log("destroy time:", this.#renderSec / 1000);

    // 執行銷毀後的回調（如果存在）
    if (this.#destroyedCallback == null) {
      return;
    }

    // 執行銷毀後的回調（如果存在）
    this.#afterAction(this.#destroyedCallback, this.#renderSec / 1000);
  }
}
