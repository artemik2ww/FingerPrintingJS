import { DatePipe } from './date-pipe';

describe('DatePipe', () => {
  const pipe = new DatePipe();

  it('форматирует дату в dd.MM.yyyy HH:mm', () => {
    expect(pipe.transform('2026-01-02T03:04:00')).toBe('02.01.2026 03:04');
    expect(pipe.transform('2026-12-31T23:59:00')).toBe('31.12.2026 23:59');
  });

  it('возвращает прочерк для пустого значения', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
    expect(pipe.transform('')).toBe('—');
  });

  it('возвращает прочерк для невалидной даты', () => {
    expect(pipe.transform('не дата')).toBe('—');
  });
});
