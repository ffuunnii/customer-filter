# Customer Filter Application

This project is an Angular application that allows users to build and configure multi-step customer event funnels. It provides a user interface for selecting events and refining them with specific attribute filters, mimicking functionality often found in analytics or marketing automation platforms.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.18.

## Core Functionality

* **Funnel Steps:** Users can add multiple steps to define a sequence of customer actions.
* **Event Selection:** Each step requires selecting a customer event (e.g., `page_visit`, `purchase`) from a predefined list fetched dynamically. An autocomplete component allows for easy filtering and selection.
* **Attribute Filtering:** Events can be refined by adding attribute filters (e.g., `location equals London`, `total_price greater than 100`).
* **Dynamic Operators:** A custom operator selection component allows users to choose appropriate operators (like `equals`, `contains`, `greater than`, `in between`) based on attribute type (string/number), including the ability to switch between types.
* **Step Management:** Users can duplicate existing steps or delete steps.
* **Data Output:** The final configured funnel data structure can be logged to the console via the "Apply filters" button.
* **Reset:** The entire funnel configuration can be discarded and reset to a blank state.

## State Management with NGXS

This application uses [NGXS](https://www.ngxs.io/) (version ^19.0.0) for state management, adopting the Redux pattern within the Angular ecosystem.

**Why NGXS?**

* **Explicit Actions:** Promotes clear definitions of all possible state changes.
* **Predictable State:** Centralized state makes application data flow easy to understand and debug.
* **Type Safety:** Leverages TypeScript for robust state and action definitions.
* **Selectors:** Provides an efficient way to query and derive data from the state.
* **Plugin Ecosystem:** Supports plugins like the Redux DevTools for easier debugging.

**State Structure (`FunnelStateModel`)**

The application state is managed within `FunnelState` and has the following structure:

* `eventDefinitions: EventDefinition[]`: An array holding the definitions of all available events and their attributes, fetched from an external source.
* `funnelSteps: FunnelStep[]`: An array representing the user-configured funnel. Each step contains its selected event and an array of applied attribute filters.
* `status: 'loading' | 'loaded' | 'error'`: Tracks the status of fetching the initial `eventDefinitions`.

**Data Models**

* `EventDefinition`: Defines an available event type (e.g., `page_visit`) and its possible `AttributeDefinition`s.
* `AttributeDefinition`: Defines a filterable property of an event (e.g., `location`, `total_price`) and its data type (`string` or `number`).
* `FunnelStep`: Represents a single step configured by the user, containing its unique ID, selected `eventName`, and an array of `AttributeFilter`s.
* `AttributeFilter`: Represents a specific filter applied to a step, including its unique ID, selected attribute `name`, chosen `operator`, filter `value` (which can be a single value or an array for 'in between'), and the effective data `type`.

**Key Actions (`funnel.actions.ts`)**

* `FetchEventDefinitions`: Triggers fetching the event list from the API.
* `AddFunnelStep`, `RemoveFunnelStep`, `DuplicateFunnelStep`: Manage the funnel steps array.
* `SetEventForStep`: Updates the selected event for a specific step.
* `AddAttributeToStep`, `RemoveAttributeFromStep`: Manage the attribute filters within a step.
* `UpdateAttributeFilter`: Updates the details (name, operator, value, type) of a specific attribute filter.
* `DiscardFilters`: Resets the funnel state to its initial default.

**Selectors (`funnel.state.ts`)**

* `FunnelState.eventDefinitions`: Selects the list of available event definitions.
* `FunnelState.funnelSteps`: Selects the current array of configured funnel steps.
* `FunnelState.status`: Selects the current loading status.

## Technical Stack

* **Angular:** ^19.2.0
* **NGXS Store:** ^19.0.0
* **NGXS DevTools Plugin:** ^19.0.0
* **TypeScript:** ~5.7.2
* **lodash-es:** ^4.17.21 (Used for deep cloning)
* **uuid:** ^13.0.0 (Used for generating unique IDs)
* **ESLint + Angular ESLint + TypeScript ESLint:** For code linting and quality.

## Available Scripts

In the project directory, you can run:

* `npm start` or `ng serve`: Runs the app in development mode. Open `http://localhost:4200/` to view it in the browser. The app will automatically reload if you change any source files.
* `npm run build` or `ng build`: Builds the app for production to the `dist/` folder.
* `npm run watch` or `ng build --watch --configuration development`: Builds the app in development mode and watches for changes.
* `npm run test` or `ng test`: Launches the Karma test runner to execute unit tests.
* `npm run lint` or `ng lint`: Runs ESLint to analyze the code for potential errors and style issues.
* `npm run format`: Uses Prettier to automatically format the code.

## Future Improvements

* Implement step renaming functionality (pencil icon).
* Filter out steps or attributes with `null` values before logging on "Apply filters".
* Add a clear ("x") button to the autocomplete select components.
* Implement data integrity warnings (e.g., duplicate attributes with conflicting values within a step).
* Add functionality to save/restore the funnel state or prompt the user before losing changes on refresh/close.
* Enhance error handling (e.g., display user-friendly messages for API fetch failures).
* Prevent clearing attributes if the user re-selects the *same* event in a step.
* Add autofill/suggestion functionality for attribute filter values based on context.
* Implement internationalization (i18n) support.
* Add undo/redo functionality for funnel modifications.
* Recreate the funnel step from JSON file
* Debounce attribute filter value update
* Add attribute filter value type array
* Visual Enhancements: Draw connecting lines between applied attribute filters within a step.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.