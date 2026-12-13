import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'main-button',
  styleUrl: './button.css',
  templateUrl: './button.html',
})
export class Button {
  @Input() title = '';
  @Input() type_button = 'button';
  @Input() type_css = false;
  @Input() disabled = false;
  @Input() action: () => void = () => {};
}
