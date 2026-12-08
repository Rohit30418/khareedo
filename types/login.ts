export interface loginType {
  email: string;
  password: string;
}

export type LoginErrors = Partial<
  Record<keyof loginType, string>
>;