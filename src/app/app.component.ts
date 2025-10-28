import { Component, ChangeDetectionStrategy, OnInit, inject, viewChildren } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngxs/store';
import { Observable } from 'rxjs';
import { FunnelState, FunnelStateModel } from './store/funnel.state';
import {
  AddFunnelStep,
  DiscardFilters,
  DuplicateFunnelStep,
  FetchEventDefinitions,
  RemoveFunnelStep,
} from './store/funnel.actions';
import { EventDefinition, FunnelStep } from './models/funnel.models';
import { FunnelStepComponent } from './components/funnel-step/funnel-step.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, FunnelStepComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  private store = inject(Store);

  private stepComponents = viewChildren(FunnelStepComponent);

  readonly steps$: Observable<FunnelStep[]> = this.store.select(FunnelState.funnelSteps);
  readonly definitions$: Observable<EventDefinition[]> = this.store.select(
    FunnelState.eventDefinitions
  );
  readonly status$: Observable<FunnelStateModel['status']> = this.store.select(FunnelState.status);

  ngOnInit() {
    // When the app loads, dispatch the action to fetch our event data
    this.store.dispatch(new FetchEventDefinitions());
  }

  onAddStep() {
    this.store.dispatch(new AddFunnelStep());

    // Use setTimeout to wait for Angular to render the new component
    setTimeout(() => {
      // Get the updated list of step components
      const currentSteps = this.stepComponents();
      // Get the last component in the list (the one just added)
      const newStepComponent = currentSteps[currentSteps.length - 1];
      // If it exists, call its focus method
      newStepComponent?.focusEventSelect();
    }, 0); // Timeout 0 waits for the next event loop tick
  }

  onDeleteStep(stepId: string) {
    this.store.dispatch(new RemoveFunnelStep(stepId));
  }

  onDuplicateStep(stepId: string) {
    this.store.dispatch(new DuplicateFunnelStep(stepId));
  }

  onApplyFilters() {
    // log the final data model to the console
    const dataModel = this.store.snapshot().funnel.funnelSteps;
    console.log(JSON.stringify(dataModel, null, 2));
  }

  onDiscardFilters() {
    this.store.dispatch(new DiscardFilters());
  }
}
