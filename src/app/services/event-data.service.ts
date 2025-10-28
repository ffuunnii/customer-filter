import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  EventDefinition,
  ApiResponse,
  ApiEvent,
  ApiProperty,
  AttributeDefinition,
} from '../models/funnel.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EventDataService {
  private http = inject(HttpClient);

  /**
   * Fetches the event definitions and transforms them into our app's data model.
   */
  getEvents(): Observable<EventDefinition[]> {
    // 1. Tell http.get to expect the 'ApiResponse' shape { events: [...] }
    return this.http.get<ApiResponse>(environment.eventsApiUrl).pipe(
      // 2. Use the 'map' operator to transform the data
      map((response) => {
        // 3. Map the 'events' array
        return response.events.map((apiEvent: ApiEvent) => {
          // 4. Map the 'properties' array for each event
          const attributes = apiEvent.properties.map((apiProperty: ApiProperty) => {
            // 5. Transform API { property: '...', type: '...' }
            //    to our app's model { name: '...', type: '...' }
            return {
              name: apiProperty.property,
              type: apiProperty.type,
            } as AttributeDefinition;
          });

          // 6. Transform API { type: '...' } to our app's { name: '...' }
          return {
            name: apiEvent.type,
            attributes: attributes,
          } as EventDefinition;
        });
      })
    );
  }
}
