export type MalaActionIconName =
  | 'volume'
  | 'volumeX'
  | 'vibrateOn'
  | 'vibrateOff'
  | 'reset';

export interface MalaActionIconProps {
  readonly name: MalaActionIconName;
  readonly color?: string;
  readonly size?: number;
}

export interface PathSpec {
  readonly d: string;
  readonly strokeWidth: number;
  readonly filled?: boolean;
}

export interface RectSpec {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx: number;
  readonly strokeWidth: number;
}

export interface IconSpec {
  readonly paths: ReadonlyArray<PathSpec>;
  readonly rect?: RectSpec;
}