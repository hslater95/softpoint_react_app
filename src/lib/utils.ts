import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function countNums(value: string): number[] {
  const nums: number[] = [];
  for (let i = 0; i < value.length; i++) {
    const valueNum = Number(value[i]);
    if (Number.isNaN(valueNum)) {
      continue;
    }
    if (Number(valueNum)) {
      nums.push(valueNum);
    } else if (value[i] == '0') {
      nums.push(0);
    }
  }
  return nums;
}

export function handlePlaceholder(num: number): string {
  if (num <= 6) {
    switch (num) {
      case 1:
        return '0';
      case 2:
        return '00';
      case 3:
        return '(000)';
      case 4:
        return '(000) 0';
      case 5:
        return '(000) 00';
      case 6:
        return '(000) 000';
      default:
        return '(000) 000';
    }
  }
  const zeros = Array.from({ length: num - 6 })
    .fill('0')
    .join('');
  return `(000) 000-${zeros}`;
}

export function formatPhoneNumber(nums: number[]): string {
  if (nums.length < 3) {
    return String(nums.join(''));
  }
  const firstNumGroup = `(${String(nums.slice(0, 3).join(''))})`;
  if (nums.length === 3) {
    return firstNumGroup;
  }
  const secondNumGroup = `${String(nums.slice(3, 6).join(''))}`;
  if (nums.length < 7) {
    return `${firstNumGroup} ${secondNumGroup}`;
  }
  const thirdNumGroup = `${String(nums.slice(6).join(''))}`;
  return `${firstNumGroup} ${secondNumGroup}-${thirdNumGroup}`;
}

export function countryCodeToFlagEmoji(code: string): string {
  const A = 0x1f1e6;
  const unknownCountryCodeFlags = [
    'TP',
    'CS',
    'TB',
    'GK',
    'MJ',
    'RN',
    'RI',
    'OD',
    'NN',
    'KV',
  ];
  if (code.length !== 2 || unknownCountryCodeFlags.some((cf) => cf === code)) {
    return '🏳️';
  }
  const first = code.toUpperCase().charCodeAt(0) - 65 + A;
  const second = code.toUpperCase().charCodeAt(1) - 65 + A;
  return String.fromCodePoint(first, second);
}
