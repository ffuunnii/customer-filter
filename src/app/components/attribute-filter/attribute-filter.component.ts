import {
  Component,
  ChangeDetectionStrategy,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AttributeDefinition, AttributeFilter, EventDefinition } from '../../models/funnel.models';
import { AutocompleteSelectComponent } from '../autocomplete-select/autocomplete-select.component';
import {
  OperatorSelectComponent,
  OperatorSelection,
} from '../operator-select/operator-select.component';

@Component({
  selector: 'app-attribute-filter',
  standalone: true,
  imports: [FormsModule, AutocompleteSelectComponent, OperatorSelectComponent],
  templateUrl: './attribute-filter.component.html',
  styleUrl: './attribute-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttributeFilterComponent {
  private autocomplete = viewChild.required(AutocompleteSelectComponent);
  // --- INPUTS ---
  /** The filter object this component represents */
  filter = input.required<AttributeFilter>();
  /** True if this is not the first filter in the list (shows "AND") */
  isSubsequent = input.required<boolean>();
  /** The name of the parent step's event (e.g., "page_visit") */
  stepEventName = input.required<string | null>();
  /** The complete list of all event definitions */
  eventDefinitions = input.required<EventDefinition[]>();

  // --- OUTPUTS ---
  /** Emits the full, updated filter object when it changes */
  filterChanged = output<AttributeFilter>();
  /** Emits when the delete button is clicked */
  delete = output<void>();

  // --- LOCAL STATE ---
  readonly stringOperators = signal([
    { value: 'equals', label: 'Equals' },
    { value: 'does not equal', label: 'Does not equal' },
    { value: 'contains', label: 'Contains' },
    { value: 'does not contain', label: 'Does not contain' },
  ]);

  readonly numberOperators = signal([
    { value: 'equal to', label: 'Equal to' },
    { value: 'in between', label: 'In between' },
    { value: 'less than', label: 'Less than' },
    { value: 'greater than', label: 'Greater than' },
  ]);

  /** Helper getter to safely access the value as an array for the 'in between' operator */
  get inBetweenValue(): (string | number | null)[] {
    // We know if operator is 'in between', value should be an array (or null initially)
    const value = this.filter().value;
    if (Array.isArray(value)) {
      // Ensure it always has at least two elements for safe access in template
      return [value[0] ?? null, value[1] ?? null];
    }
    // Return a default array if value isn't an array yet (e.g., initially null)
    return [null, null];
  }

  // --- COMPUTED SIGNALS (Derived State) ---

  /** Gets the list of attributes available for the selected event */
  readonly attributesForEvent = computed<AttributeDefinition[]>(() => {
    const eventName = this.stepEventName();
    if (!eventName) return [];

    const eventDef = this.eventDefinitions().find((e: EventDefinition) => e.name === eventName);
    return eventDef ? eventDef.attributes : [];
  });

  /** Formats the attributes for the autocomplete component */
  readonly attributeOptions = computed(() => {
    return this.attributesForEvent().map((a: AttributeDefinition) => ({
      value: a.name,
      label: a.name,
    }));
  });

  /** Gets the full definition for the currently selected attribute (to know its type) */
  // Now relies on filter().type, which can be changed by the operator select
  readonly selectedAttributeDef = computed(() => {
    const filterName = this.filter().name;
    if (!filterName) return null;
    // Return a definition that matches the *current* filter type
    return {
      name: filterName,
      type: this.filter().type, // Use the potentially overridden type
    } as AttributeDefinition;
  });

  // --- EVENT HANDLERS ---

  /**
   * Public method for the parent to call,
   * which will open this component's dropdown.
   */
  public focusAttributeSelect(): void {
    this.autocomplete().openAndFocus();
  }

  /** When the attribute name (e.g., "location") changes */
  onNameChange(newName: string) {
    const attrDef = this.attributesForEvent().find((a) => a.name === newName);
    const originalType = attrDef?.type || 'string'; // Get the attribute's inherent type

    // Set the default operator based on the original type
    let defaultOperator: string;
    if (originalType === 'number') {
      defaultOperator = this.numberOperators()[0].value;
    } else {
      defaultOperator = this.stringOperators()[0].value;
    }

    this.filterChanged.emit({
      ...this.filter(),
      name: newName,
      type: originalType, // Start with the attribute's original type
      operator: defaultOperator,
      value: null,
    });
  }

  onOperatorSelectionChange(selection: OperatorSelection) {
    const { operator, type } = selection;
    const isBetween = operator === 'in between';

    // Emit a single update with the new operator AND type, and reset value
    this.filterChanged.emit({
      ...this.filter(),
      operator: operator,
      type: type, // the type from the event
      value: isBetween ? [null, null] : null, // Reset value
    });
  }

  /** When the value input changes */
  onValueChange(newValue: string | number | null, index: 0 | 1 | null = null) {
    let finalValue: string | number | null | (string | number | null)[];

    // Handle the special case for the "in between" operator
    if (index !== null) {
      finalValue = [this.inBetweenValue[0], this.inBetweenValue[1]];
      finalValue[index] = newValue;
    } else {
      finalValue = newValue;
    }

    this.filterChanged.emit({
      ...this.filter(),
      value: finalValue,
    });
  }
}
