import { Injectable, inject } from '@angular/core';
import { State, Action, StateContext, Selector } from '@ngxs/store';
import {
  EventDefinition,
  FunnelStep,
  createInitialStep,
  createNewAttributeFilter,
  AttributeFilter,
} from '../models/funnel.models';
import {
  AddAttributeToStep,
  AddFunnelStep,
  DiscardFilters,
  DuplicateFunnelStep,
  FetchEventDefinitions,
  RemoveAttributeFromStep,
  RemoveFunnelStep,
  SetEventForStep,
  UpdateAttributeFilter,
} from './funnel.actions';
import { EventDataService } from '../services/event-data.service';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import * as _ from 'lodash-es';

/**
 * Defines the shape of our application's state.
 */
export interface FunnelStateModel {
  eventDefinitions: EventDefinition[];
  funnelSteps: FunnelStep[];
  status: 'loading' | 'loaded' | 'error';
}

@State<FunnelStateModel>({
  name: 'funnel',
  defaults: {
    eventDefinitions: [],
    funnelSteps: [createInitialStep()],
    status: 'loading', // Start in a loading state
  },
})
@Injectable()
export class FunnelState {
  private eventService = inject(EventDataService);

  // --- SELECTORS (for reading state data) ---

  @Selector()
  static eventDefinitions(state: FunnelStateModel): EventDefinition[] {
    return state.eventDefinitions;
  }

  @Selector()
  static funnelSteps(state: FunnelStateModel): FunnelStep[] {
    return state.funnelSteps;
  }

  @Selector()
  static status(state: FunnelStateModel): FunnelStateModel['status'] {
    return state.status;
  }

  // --- ACTION HANDLERS (for writing state data) ---

  @Action(FetchEventDefinitions)
  fetchEventDefinitions(ctx: StateContext<FunnelStateModel>) {
    // Uses the service to get data, then patches the state on success or error
    return this.eventService.getEvents().pipe(
      tap((definitions) => {
        ctx.patchState({
          eventDefinitions: definitions,
          status: 'loaded',
        });
      }),
      catchError((error) => {
        console.error('Failed to fetch event definitions', error);
        ctx.patchState({ status: 'error' });
        return of(null); // Return an empty observable to complete the action
      })
    );
  }

  @Action(AddFunnelStep)
  addFunnelStep(ctx: StateContext<FunnelStateModel>) {
    const state = ctx.getState();
    ctx.patchState({
      funnelSteps: [...state.funnelSteps, createInitialStep()],
    });
  }

  @Action(RemoveFunnelStep)
  removeFunnelStep(ctx: StateContext<FunnelStateModel>, action: RemoveFunnelStep) {
    let updatedSteps = ctx.getState().funnelSteps.filter((step) => step.id !== action.stepId);

    // If all steps are removed, add a new blank one
    if (updatedSteps.length === 0) {
      updatedSteps = [createInitialStep()];
    }
    ctx.patchState({ funnelSteps: updatedSteps });
  }

  @Action(DuplicateFunnelStep)
  duplicateFunnelStep(ctx: StateContext<FunnelStateModel>, action: DuplicateFunnelStep) {
    const state = ctx.getState();
    const stepToDuplicate = state.funnelSteps.find((step) => step.id === action.stepId);
    if (!stepToDuplicate) return;

    // Use lodash-es for a deep clone
    const duplicatedStep = _.cloneDeep(stepToDuplicate);
    // Give the new step and its attributes new unique IDs
    duplicatedStep.id = createInitialStep().id; // Uses uuid() from our model
    duplicatedStep.attributes.forEach(
      (attr: AttributeFilter) => (attr.id = createNewAttributeFilter().id) // Uses uuid() from our model
    );

    const index = state.funnelSteps.findIndex((step) => step.id === action.stepId);

    // Insert the duplicated step right after the original
    const updatedSteps = [
      ...state.funnelSteps.slice(0, index + 1),
      duplicatedStep,
      ...state.funnelSteps.slice(index + 1),
    ];

    ctx.patchState({ funnelSteps: updatedSteps });
  }

  @Action(SetEventForStep)
  setEventForStep(ctx: StateContext<FunnelStateModel>, action: SetEventForStep) {
    // When a new event is selected, we also clear all its attributes
    const updatedSteps = ctx
      .getState()
      .funnelSteps.map((step) =>
        step.id === action.stepId ? { ...step, eventName: action.eventName, attributes: [] } : step
      );
    ctx.patchState({ funnelSteps: updatedSteps });
  }

  @Action(AddAttributeToStep)
  addAttributeToStep(ctx: StateContext<FunnelStateModel>, action: AddAttributeToStep) {
    const updatedSteps = ctx.getState().funnelSteps.map((step) =>
      step.id === action.stepId
        ? {
            ...step,
            attributes: [...step.attributes, createNewAttributeFilter()],
          }
        : step
    );
    ctx.patchState({ funnelSteps: updatedSteps });
  }

  @Action(UpdateAttributeFilter)
  updateAttributeFilter(ctx: StateContext<FunnelStateModel>, action: UpdateAttributeFilter) {
    const updatedSteps = ctx.getState().funnelSteps.map((step) => {
      if (step.id !== action.stepId) return step;

      // Find and replace the specific attribute filter that was changed
      const updatedAttributes = step.attributes.map((attr) =>
        attr.id === action.filter.id ? action.filter : attr
      );
      return { ...step, attributes: updatedAttributes };
    });
    ctx.patchState({ funnelSteps: updatedSteps });
  }

  @Action(RemoveAttributeFromStep)
  removeAttributeFromStep(ctx: StateContext<FunnelStateModel>, action: RemoveAttributeFromStep) {
    const updatedSteps = ctx.getState().funnelSteps.map((step) => {
      if (step.id !== action.stepId) return step;

      // Filter out the attribute that was removed
      const updatedAttributes = step.attributes.filter((attr) => attr.id !== action.filterId);
      return { ...step, attributes: updatedAttributes };
    });
    ctx.patchState({ funnelSteps: updatedSteps });
  }

  @Action(DiscardFilters)
  discardFilters(ctx: StateContext<FunnelStateModel>) {
    // Resets the funnel to a single blank step
    ctx.patchState({
      funnelSteps: [createInitialStep()],
    });
  }
}
