import { TestBed } from '@angular/core/testing';
import { TOAST_CONFIG, ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [{ provide: TOAST_CONFIG, useValue: { duration: 1000, maxVisible: 3 } }],
    });
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    service.clear();
    vi.useRealTimers();
  });

  it('adds toasts with the right variant and removes them after their duration', () => {
    service.success('Saved.');
    service.error('Could not save.', { title: 'Error', duration: 3000 });

    expect(service.toasts().map((t) => t.variant)).toEqual(['success', 'error']);

    vi.advanceTimersByTime(1000);
    expect(service.toasts().map((t) => t.message)).toEqual(['Could not save.']);

    vi.advanceTimersByTime(2000);
    expect(service.toasts()).toEqual([]);
  });

  it('keeps a toast with duration 0 until it is dismissed', () => {
    const id = service.info('Sticky', { duration: 0 });

    vi.advanceTimersByTime(60_000);
    expect(service.toasts()).toHaveLength(1);

    service.dismiss(id);
    expect(service.toasts()).toEqual([]);
  });

  it('drops the oldest toast when more than maxVisible are shown', () => {
    ['1', '2', '3', '4'].forEach((m) => service.info(m));

    expect(service.toasts().map((t) => t.message)).toEqual(['2', '3', '4']);
  });

  it('pauses the countdown and resumes with the time that was left', () => {
    const id = service.info('Hover me');

    vi.advanceTimersByTime(600);
    service.pause(id);
    vi.advanceTimersByTime(5000);
    expect(service.toasts()).toHaveLength(1);

    service.resume(id);
    vi.advanceTimersByTime(399);
    expect(service.toasts()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(service.toasts()).toEqual([]);
  });
});
