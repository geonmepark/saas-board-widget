import { sha256 } from "js-sha256";

/**
 * 비밀번호를 SHA-256으로 해싱합니다.
 * @param password - 해싱할 비밀번호
 * @returns 해싱된 비밀번호
 */
export function hashPassword(password: string): string {
  return sha256(password);
}
