import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  HostListener,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export interface OperatorOption {
  value: string;
  label: string;
}

export interface OperatorSelection {
  operator: string;
  type: 'string' | 'number';
}

@Component({
  selector: 'app-operator-select',
  standalone: true,
  imports: [],
  templateUrl: './operator-select.component.html',
  styleUrl: './operator-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OperatorSelectComponent {
  // --- Inputs ---
  stringOperators = input.required<OperatorOption[]>();
  numberOperators = input.required<OperatorOption[]>();
  /** The currently selected operator value */
  value = input<string | null>(null);
  /** The type ('string' or 'number') associated with the currently selected operator */
  currentType = input.required<'string' | 'number'>();

  // --- Outputs ---
  selectionChange = output<OperatorSelection>();

  // --- Internal State ---
  isOpen = signal(false);
  activeTab = signal<'string' | 'number'>('string'); // Default to string tab
  private wrapperRef = viewChild.required<ElementRef>('wrapper');

  // --- Computed State ---
  /** The label of the currently selected operator */
  readonly selectedLabel = computed(() => {
    const allOperators = [...this.stringOperators(), ...this.numberOperators()];
    return allOperators.find((op) => op.value === this.value())?.label || 'Select operator';
  });

  /** The list of operators to display based on the active tab */
  readonly currentOperators = computed(() => {
    return this.activeTab() === 'string' ? this.stringOperators() : this.numberOperators();
  });

  // --- Effects ---
  constructor() {
    // When the input type changes (e.g., user selects a number attribute),
    // automatically switch the active tab to match.
    effect(() => {
      this.activeTab.set(this.currentType());
    });
  }

  // --- Event Handlers ---
  toggleDropdown() {
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      // When opening, ensure the active tab matches the current operator's type
      this.activeTab.set(this.currentType());
    }
  }

  closeDropdown() {
    this.isOpen.set(false);
  }

  selectOperator(operator: OperatorOption, type: 'string' | 'number') {
    // Emit combined event with operator and type
    this.selectionChange.emit({ operator: operator.value, type });
    this.closeDropdown();
  }

  switchTab(tab: 'string' | 'number', event: MouseEvent) {
    event.stopPropagation(); // Prevent tab click from closing dropdown
    this.activeTab.set(tab);
  }

  /** Detects clicks *outside* the component to close the dropdown */
  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (this.isOpen() && !this.wrapperRef().nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }
}
