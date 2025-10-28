import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  input,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { AttributeFilter, EventDefinition, FunnelStep } from '../../models/funnel.models';
import {
  AddAttributeToStep,
  RemoveAttributeFromStep,
  SetEventForStep,
  UpdateAttributeFilter,
} from '../../store/funnel.actions';
import { AttributeFilterComponent } from '../attribute-filter/attribute-filter.component';
import { AutocompleteSelectComponent } from '../autocomplete-select/autocomplete-select.component';

@Component({
  selector: 'app-funnel-step',
  standalone: true,
  imports: [FormsModule, AttributeFilterComponent, AutocompleteSelectComponent],
  templateUrl: './funnel-step.component.html',
  styleUrl: './funnel-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FunnelStepComponent {
  private filterComponents = viewChildren(AttributeFilterComponent);

  // viewChild(AutocompleteSelectComponent) finds the first instance and
  // returns the component object by default
  private eventAutocomplete = viewChild.required(AutocompleteSelectComponent);

  // --- INPUTS ---
  /** The step object this component represents */
  step = input.required<FunnelStep>();
  /** The display number of the step (e.g., 1, 2, 3) */
  stepIndex = input.required<number>();
  /** The complete list of all event definitions (passed down to child) */
  eventDefinitions = input.required<EventDefinition[]>();

  // --- OUTPUTS ---
  /** Emits when the delete button is clicked */
  deleteStep = output<void>();
  /** Emits when the duplicate button is clicked */
  duplicateStep = output<void>();

  // --- STORE ---
  private store = inject(Store);

  // --- COMPUTED SIGNALS ---

  /** The display name of the step */
  readonly stepName = computed(() => this.step().eventName || 'Unnamed step');

  /** The list of event names for the dropdown */
  readonly eventOptions = computed(() => {
    return this.eventDefinitions().map((def) => ({
      value: def.name,
      label: def.name,
    }));
  });

  /**
   * Public method for the parent AppComponent to call,
   * which will open this component's event dropdown and focus the input.
   */
  public focusEventSelect(): void {
    this.eventAutocomplete().openAndFocus();
  }

  // --- EVENT HANDLERS (Dispatching to Store) ---

  /** When the user selects a new event (e.g., "page_visit") */
  onEventChange(eventName: string) {
    // Dispatches an action to the store to update this step's event
    this.store.dispatch(new SetEventForStep(this.step().id, eventName));
  }

  /** When the "Add attribute" button is clicked */
  onAddAttribute() {
    // Dispatches an action to add a blank attribute to this step
    this.store.dispatch(new AddAttributeToStep(this.step().id));

    // Use setTimeout to wait for Angular to render the new component
    setTimeout(() => {
      // Get the updated list of components
      const currentFilters = this.filterComponents();
      // Get the last component in the list (the one just added)
      const newFilterComponent = currentFilters[currentFilters.length - 1];
      // If it exists, call its focus method
      newFilterComponent?.focusAttributeSelect();
    }, 0); // Timeout 0 waits for the next event loop tick
  }

  /** When the child 'app-attribute-filter' emits a change */
  onFilterChanged(filter: AttributeFilter) {
    // Dispatches an action to update the specific attribute filter in the store
    this.store.dispatch(new UpdateAttributeFilter(this.step().id, filter));
  }

  /** When the child 'app-attribute-filter' emits a delete request */
  onFilterDelete(filterId: string) {
    // Dispatches an action to remove the specific attribute filter from the store
    this.store.dispatch(new RemoveAttributeFromStep(this.step().id, filterId));
  }
}
