import { v4 as uuid } from 'uuid';

// --- API Response Interfaces ---
// These match the raw JSON data
export interface ApiProperty {
  property: string;
  type: 'string' | 'number';
}

export interface ApiEvent {
  type: string;
  properties: ApiProperty[];
}

export interface ApiResponse {
  events: ApiEvent[];
}

// --- Application Model Interfaces ---
export interface AttributeDefinition {
  name: string;
  type: 'string' | 'number';
}

export interface EventDefinition {
  name: string;
  attributes: AttributeDefinition[];
}

// --- State Model Interfaces ---
// These models represent our application's state
export interface AttributeFilter {
  id: string;
  name: string | null;
  operator: string | null;
  value: string | number | null | (string | number | null)[];
  type: 'string' | 'number';
}

export interface FunnelStep {
  id: string;
  eventName: string | null;
  attributes: AttributeFilter[];
}

// --- UTILITY FUNCTIONS ---

export const createInitialStep = (): FunnelStep => ({
  id: uuid(),
  eventName: null,
  attributes: [],
});

export const createNewAttributeFilter = (): AttributeFilter => ({
  id: uuid(),
  name: null,
  operator: null,
  value: null,
  type: 'string',
});
