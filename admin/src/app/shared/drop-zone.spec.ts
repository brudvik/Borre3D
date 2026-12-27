/** @file Tests the check of files before they are sent. */
import { UploadLimits } from '../core/models';
import { refusal } from './drop-zone';

const LIMITS: UploadLimits = { maxFiles: 2, maxFileBytes: 10, maxTotalBytes: 15, extensions: ['.jpg'] };
const file = (name: string, size: number) => new File([new Uint8Array(size)], name);

describe('refusal', () => {
  it('accepts files within the limits', () => expect(refusal([file('Hus.JPG', 5)], LIMITS)).toBeNull());
  it('refuses other types', () => expect(refusal([file('a.exe', 5)], LIMITS)).toContain('format'));
  it('refuses large files', () => expect(refusal([file('a.jpg', 11)], LIMITS)).toContain('større'));
  it('refuses empty files', () => expect(refusal([file('a.jpg', 0)], LIMITS)).toContain('tom'));
  it('refuses too many files', () =>
    expect(refusal(Array(3).fill(file('a.jpg', 1)), LIMITS)).toContain('høyst'));
  it('refuses too much together', () =>
    expect(refusal([file('a.jpg', 9), file('b.jpg', 9)], LIMITS)).toContain('til sammen'));
});
