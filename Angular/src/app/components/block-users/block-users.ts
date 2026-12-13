import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl } from '@angular/forms';

import { Button } from '../../shared/components/button/button';
import { MainInput } from '../../shared/components/main-input/main-input';
import { Select } from '../../shared/components/select/select';
import { DatePipe } from '../../shared/date-pipe';
import { SelectOption, UserRecord } from '../../shared/interfaces/interfaces';
import { FingerprintService } from '../../shared/services/fingerprint.service';
import { UserService } from '../../shared/services/user.service';
import { BlockSignals } from '../block-signals/block-signals';

@Component({
  imports: [BlockSignals, Button, DatePipe, MainInput, Select],
  selector: 'app-block-users',
  styleUrl: './block-users.css',
  templateUrl: './block-users.html',
})
export class BlockUsers implements OnInit {
  private readonly userService = inject(UserService);
  private readonly fingerprintService = inject(FingerprintService);

  readonly users = signal<UserRecord[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal('');
  readonly expandedId = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);
  readonly copyMessage = signal('');
  readonly deleteError = signal('');

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly osControl = new FormControl('all', { nonNullable: true });
  readonly sortControl = new FormControl('lastSeenDesc', {
    nonNullable: true,
  });

  readonly osOptions: SelectOption[] = [
    { name: 'Все', value: 'all' },
    { name: 'Windows', value: 'Windows' },
    { name: 'macOS', value: 'macOS' },
    { name: 'Linux', value: 'Linux' },
    { name: 'Android', value: 'Android' },
    { name: 'iOS', value: 'iOS' },
    { name: 'Другое', value: 'Другое' },
  ];

  readonly sortOptions: SelectOption[] = [
    { name: 'Сначала новые', value: 'lastSeenDesc' },
    { name: 'Сначала старые', value: 'lastSeenAsc' },
    { name: 'Больше визитов', value: 'visitsDesc' },
    { name: 'Меньше визитов', value: 'visitsAsc' },
  ];

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers = (): void => {
    this.isLoading.set(true);
    this.error.set('');
    this.deleteError.set('');

    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Не удалось загрузить список. Проверьте, что backend запущен.');
        this.isLoading.set(false);
      },
    });
  };

  getFilteredUsers(): UserRecord[] {
    const query = this.searchControl.value.trim().toLowerCase();
    const selectedOs = this.osControl.value;
    const sort = this.sortControl.value;

    const filtered = this.users().filter((user) => {
      const matchesSearch =
        !query ||
        user.visitorId.toLowerCase().includes(query) ||
        user.signals.userAgent.toLowerCase().includes(query);

      const matchesOs =
        selectedOs === 'all' ||
        this.fingerprintService.getOS(user.signals.userAgent) === selectedOs;

      return matchesSearch && matchesOs;
    });

    switch (sort) {
      case 'lastSeenAsc':
        return filtered.sort((first, second) => first.lastSeenAt.localeCompare(second.lastSeenAt));
      case 'visitsDesc':
        return filtered.sort((first, second) => second.visits - first.visits);
      case 'visitsAsc':
        return filtered.sort((first, second) => first.visits - second.visits);
      default:
        return filtered.sort((first, second) => second.lastSeenAt.localeCompare(first.lastSeenAt));
    }
  }

  getBrowser(user: UserRecord): string {
    return this.fingerprintService.getBrowser(user.signals.userAgent);
  }

  getOS(user: UserRecord): string {
    return this.fingerprintService.getOS(user.signals.userAgent);
  }

  getScreen(user: UserRecord): string {
    const { screenWidth, screenHeight } = user.signals;

    if (screenWidth === null || screenHeight === null) {
      return 'недоступно';
    }

    return `${screenWidth} × ${screenHeight}`;
  }

  getTimezone(user: UserRecord): string {
    return user.signals.timezone || 'недоступно';
  }

  shortId(visitorId: string): string {
    return `${visitorId.slice(0, 12)}…${visitorId.slice(-4)}`;
  }

  toggleDetails(id: string): void {
    this.expandedId.update((currentId) => (currentId === id ? null : id));
  }

  async copyVisitorId(visitorId: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(visitorId);
      this.copyMessage.set('Скопировано');
    } catch {
      this.copyMessage.set('Не удалось скопировать');
    }

    window.setTimeout(() => {
      this.copyMessage.set('');
    }, 2000);
  }

  deleteUser(user: UserRecord): void {
    const confirmed = window.confirm(`Удалить запись ${this.shortId(user.visitorId)}?`);

    if (!confirmed) {
      return;
    }

    this.deletingId.set(user.id);
    this.deleteError.set('');

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.update((users) => users.filter((item) => item.id !== user.id));
        this.deletingId.set(null);

        if (this.expandedId() === user.id) {
          this.expandedId.set(null);
        }
      },
      error: () => {
        this.deleteError.set('Не удалось удалить запись.');
        this.deletingId.set(null);
      },
    });
  }
}
