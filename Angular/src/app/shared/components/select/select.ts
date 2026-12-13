import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { SelectOption } from '../../interfaces/interfaces';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-select',
  styleUrl: './select.css',
  templateUrl: './select.html',
})
export class Select {
  @Input() title = '';
  @Input() options: SelectOption[] = [];
  @Input() control: FormControl<string> = new FormControl('', {
    nonNullable: true,
  });
  @Input() alert?: string;
}
