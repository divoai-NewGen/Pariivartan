export class AccountPageTurn {
  constructor(canvas: HTMLCanvasElement);
  play(onSwap: () => void, onFinish: () => void): Promise<void>;
  cancel(): void;
  dispose(): void;
}
