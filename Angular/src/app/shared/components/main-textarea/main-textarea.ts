import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'main-textarea',
  styleUrl: './main-textarea.css',
  templateUrl: './main-textarea.html',
})
export class MainTextarea {
  @Input() title = '';
  @Input() placeholder = '';
  @Input() control: FormControl<string> = new FormControl('', {
    nonNullable: true,
  });
  @Input() alert?: string;
}
