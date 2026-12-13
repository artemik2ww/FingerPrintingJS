import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'main-input',
  styleUrl: './main-input.css',
  templateUrl: './main-input.html',
})
export class MainInput {
  @Input() type_input = 'text';
  @Input() title = '';
  @Input() placeholder = '';
  @Input() control: FormControl<string> = new FormControl('', {
    nonNullable: true,
  });
  @Input() alert?: string;
}
