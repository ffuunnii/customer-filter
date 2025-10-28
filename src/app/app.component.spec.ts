import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing'; // Import HttpClient testing module
import { provideHttpClient } from '@angular/common/http';
import { NgxsModule } from '@ngxs/store'; // Import NgxsModule
import { AppComponent } from './app.component';
import { FunnelState } from './store/funnel.state'; // Import your state

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AppComponent,
        NgxsModule.forRoot([FunnelState]), // Provide the real store with your state
      ],
      providers: [
        provideHttpClient(), // Provide HttpClient
        provideHttpClientTesting(), // Provide the testing backend for HttpClient
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  // We'll add more specific tests below this one
});
