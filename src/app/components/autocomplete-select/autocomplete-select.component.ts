import {
  Component,
  ChangeDetectionStrategy,
  computed,
  ElementRef,
  HostListener,
  input,
  output,
  signal,
  viewChild,
  effect,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * A reusable autocomplete select/combobox component.
 */
@Component({
  selector: 'app-autocomplete-select',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './autocomplete-select.component.html',
  styleUrl: './autocomplete-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutocompleteSelectComponent {
  // --- Inputs / Outputs ---
  options = input.required<{ value: string; label: string }[]>();
  value = input<string | null>(null);
  placeholder = input<string>('Select an option');
  prefix = input<string | null>(null);
  valueChange = output<string>();

  // --- Internal State Signals ---
  isOpen = signal(false);
  filterTerm = signal('');
  activeIndex = signal(0); // For keyboard navigation

  // --- Element References ---
  wrapper = viewChild.required<ElementRef<HTMLDivElement>>('wrapper');
  list = viewChild<ElementRef<HTMLUListElement>>('list');
  inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  // --- Computed Signals (Derived State) ---

  /** The text to show in the input box */
  private readonly selectedOptionLabel = computed(() => {
    return this.options().find((opt) => opt.value === this.value())?.label || '';
  });

  /** The list of options to show in the dropdown */
  readonly filteredOptions = computed(() => {
    const term = this.filterTerm().toLowerCase();
    if (!term) return this.options(); // Show all if no filter

    return this.options().filter((opt) => opt.label.toLowerCase().includes(term));
  });

  // --- Lifecycle & Event Handlers ---

  constructor() {
    // An effect that reacts to changes in the selectedOptionLabel.
    // The selectedOptionLabel signal will change when the [value] input changes.
    effect(() => {
      // Get the label that matches the current [value]
      const newLabel = this.selectedOptionLabel();

      // Only update the input text if the user is NOT actively typing
      // (i.e., the dropdown is closed). This prevents overwriting the
      // user's text as they type.
      if (!this.isOpen()) {
        this.filterTerm.set(newLabel);
      }
    });
  }

  /** Detects clicks *outside* the component to close the dropdown */
  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (this.isOpen() && !this.wrapper().nativeElement.contains(event.target as Node)) {
      this.abortSelection();
    }
  }

  /** Focuses the input when the wrapper is clicked */
  onWrapperClick() {
    this.inputEl()?.nativeElement.focus();
  }

  onFilterTermChange(term: string) {
    this.filterTerm.set(term);
    this.isOpen.set(true);
    this.activeIndex.set(0); // Reset keyboard active index
  }

  openDropdown() {
    this.isOpen.set(true);
    this.activeIndex.set(0);
  }

  /**
   * Public method to both open the dropdown and focus the input.
   */
  public openAndFocus(): void {
    this.openDropdown();
    // We can focus the input directly, it's always visible
    this.inputEl()?.nativeElement.focus();
  }

  closeDropdown() {
    this.isOpen.set(false);
    // Reset the input text to the selected value's label
    this.filterTerm.set(this.selectedOptionLabel());
    this.activeIndex.set(0);
  }

  selectOption(value: string) {
    // 1. Find the label for the selected value
    const selectedLabel = this.options().find((opt) => opt.value === value)?.label || '';

    // 2. Set the input text immediately
    this.filterTerm.set(selectedLabel);

    // 3. Emit the change to the parent
    this.valueChange.emit(value);

    // 4. Close the dropdown without resetting the text
    this.isOpen.set(false);
    this.activeIndex.set(0);
  }

  /** Aborts the selection and resets the text to the last valid value */
  abortSelection() {
    this.isOpen.set(false);
    this.filterTerm.set(this.selectedOptionLabel());
    this.activeIndex.set(0);
  }

  onMouseenter(index: number) {
    this.activeIndex.set(index);
  }

  onKeydown(event: KeyboardEvent) {
    if (!this.isOpen()) {
      if (event.key === 'Enter' || event.key === 'ArrowDown') {
        this.openDropdown();
        event.preventDefault();
      }
      return;
    }

    switch (event.key) {
      case 'Enter': {
        // Select the active option
        const activeOption = this.filteredOptions()[this.activeIndex()];
        if (activeOption) {
          this.selectOption(activeOption.value);
        }
        event.preventDefault();
        break;
      }
      case 'ArrowDown':
        // Move active index down
        this.activeIndex.update((i) => (i + 1) % this.filteredOptions().length);
        this.scrollActiveIntoView();
        event.preventDefault();
        break;
      case 'ArrowUp':
        // Move active index up
        this.activeIndex.update(
          (i) => (i - 1 + this.filteredOptions().length) % this.filteredOptions().length
        );
        this.scrollActiveIntoView();
        event.preventDefault();
        break;
      case 'Escape':
        // Close dropdown
        this.abortSelection();
        event.preventDefault();
        break;
    }
  }

  /** Ensures the highlighted item is visible when using arrow keys */
  private scrollActiveIntoView() {
    // We use setTimeout to wait for the DOM to update
    setTimeout(() => {
      // Here, this.list() is correct because it's optional
      const listEl = this.list()?.nativeElement;
      if (!listEl) return;

      const activeEl = listEl.querySelector('li.active');
      activeEl?.scrollIntoView({ block: 'nearest' });
    }, 0);
  }
}
