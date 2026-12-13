import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { SelectOption } from '../../interfaces/interfaces';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'radio-group',
  styleUrl: './radio-group.css',
  templateUrl: './radio-group.html',
})
export class RadioGroup {
  @Input() control: FormControl<string> = new FormControl('', {
    nonNullable: true,
  });
  @Input() name = '';
  @Input() title = '';
  @Input() options: SelectOption[] = [];
}
