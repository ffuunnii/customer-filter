import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { NgxsModule } from '@ngxs/store';
import { FunnelState } from './store/funnel.state';
import { NgxsReduxDevtoolsPluginModule } from '@ngxs/devtools-plugin';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withFetch()), // Provides modern HttpClient
    importProvidersFrom(
      NgxsModule.forRoot(
        [FunnelState], // Registers the state
        {
          developmentMode: true, // Enables Redux Devtools in development
        }
      ),
      NgxsReduxDevtoolsPluginModule.forRoot({
        disabled: false,
      })
    ),
  ],
};
