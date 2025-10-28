import { AttributeFilter } from '../models/funnel.models';

/**
 * Dispatched to fetch the event definitions from the API.
 */
export class FetchEventDefinitions {
  static readonly type = '[Funnel] Fetch Event Definitions';
}

/**
 * Dispatched to add a new, blank step to the end of the funnel.
 */
export class AddFunnelStep {
  static readonly type = '[Funnel] Add Step';
}

/**
 * Dispatched to remove a specific step from the funnel.
 */
export class RemoveFunnelStep {
  static readonly type = '[Funnel] Remove Step';
  constructor(public stepId: string) {}
}

/**
 * Dispatched to duplicate a step and insert it below the original.
 */
export class DuplicateFunnelStep {
  static readonly type = '[Funnel] Duplicate Step';
  constructor(public stepId: string) {}
}

/**
 * Dispatched when the user selects a new event for a step.
 */
export class SetEventForStep {
  static readonly type = '[Funnel] Set Event For Step';
  constructor(
    public stepId: string,
    public eventName: string
  ) {}
}

/**
 * Dispatched to add a new, blank attribute filter to a step.
 */
export class AddAttributeToStep {
  static readonly type = '[Funnel] Add Attribute';
  constructor(public stepId: string) {}
}

/**
 * Dispatched when any part of an attribute filter changes (name, operator, value).
 */
export class UpdateAttributeFilter {
  static readonly type = '[Funnel] Update Attribute Filter';
  constructor(
    public stepId: string,
    public filter: AttributeFilter
  ) {}
}

/**
 * Dispatched to remove a specific attribute filter from a step.
 */
export class RemoveAttributeFromStep {
  static readonly type = '[Funnel] Remove Attribute Filter';
  constructor(
    public stepId: string,
    public filterId: string
  ) {}
}

/**
 * Dispatched to reset the entire funnel back to a single, blank step.
 */
export class DiscardFilters {
  static readonly type = '[Funnel] Discard Filters';
}
