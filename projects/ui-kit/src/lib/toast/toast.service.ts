import { inject, Injectable, InjectionToken, OnDestroy, signal } from '@angular/core';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastOptions {
  title?: string;
  variant?: ToastVariant;
  /** Milliseconds before it closes by itself. `0` keeps it until it is dismissed. */
  duration?: number;
}

export interface Toast {
  readonly id: number;
  readonly message: string;
  readonly title?: string;
  readonly variant: ToastVariant;
  readonly duration: number;
}

export interface ToastConfig {
  /** Default time on screen in milliseconds. */
  duration: number;
  /** The most toasts shown at once. The oldest one goes when a new one would pass this. */
  maxVisible: number;
}

export const TOAST_CONFIG = new InjectionToken<Partial<ToastConfig>>('TOAST_CONFIG');

const DEFAULT_CONFIG: ToastConfig = { duration: 5000, maxVisible: 5 };

interface Timer {
  handle: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number;
}

/**
 * Shows toasts from anywhere in the app. Put one `<ui-toast-container />` in the root
 * component, then inject the service:
 *
 * ```ts
 * private readonly toasts = inject(ToastService);
 * save() {
 *   this.toasts.success('Project saved.');
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class ToastService implements OnDestroy {
  private readonly config: ToastConfig = {
    ...DEFAULT_CONFIG,
    ...inject(TOAST_CONFIG, { optional: true }),
  };
  private readonly items = signal<readonly Toast[]>([]);
  private readonly timers = new Map<number, Timer>();
  private nextId = 1;

  /** The toasts on screen, oldest first. */
  readonly toasts = this.items.asReadonly();

  /** Shows a toast and returns its id. */
  show(message: string, options: ToastOptions = {}): number {
    const toast: Toast = {
      id: this.nextId++,
      message,
      title: options.title,
      variant: options.variant ?? 'info',
      duration: Math.max(0, options.duration ?? this.config.duration),
    };
    const next = [...this.items(), toast];
    const overflow = next.slice(0, Math.max(0, next.length - this.config.maxVisible));
    overflow.forEach((old) => this.clearTimer(old.id));
    this.items.set(next.slice(overflow.length));
    if (toast.duration > 0) {
      this.timers.set(toast.id, { handle: null, remaining: toast.duration, startedAt: 0 });
      this.resume(toast.id);
    }
    return toast.id;
  }

  info(message: string, options?: Omit<ToastOptions, 'variant'>): number {
    return this.show(message, { ...options, variant: 'info' });
  }

  success(message: string, options?: Omit<ToastOptions, 'variant'>): number {
    return this.show(message, { ...options, variant: 'success' });
  }

  warning(message: string, options?: Omit<ToastOptions, 'variant'>): number {
    return this.show(message, { ...options, variant: 'warning' });
  }

  error(message: string, options?: Omit<ToastOptions, 'variant'>): number {
    return this.show(message, { ...options, variant: 'error' });
  }

  dismiss(id: number): void {
    this.clearTimer(id);
    this.items.update((list) => list.filter((toast) => toast.id !== id));
  }

  clear(): void {
    this.timers.forEach((_, id) => this.clearTimer(id));
    this.items.set([]);
  }

  /** Stops the countdown, for example while the pointer or focus is on the toast. */
  pause(id: number): void {
    const timer = this.timers.get(id);
    if (!timer?.handle) return;
    clearTimeout(timer.handle);
    timer.handle = null;
    timer.remaining -= Date.now() - timer.startedAt;
  }

  /** Continues a paused countdown with the time that was left. */
  resume(id: number): void {
    const timer = this.timers.get(id);
    if (!timer || timer.handle) return;
    timer.startedAt = Date.now();
    timer.handle = setTimeout(() => this.dismiss(id), Math.max(0, timer.remaining));
  }

  ngOnDestroy(): void {
    this.clear();
  }

  private clearTimer(id: number): void {
    const timer = this.timers.get(id);
    if (timer?.handle) clearTimeout(timer.handle);
    this.timers.delete(id);
  }
}
