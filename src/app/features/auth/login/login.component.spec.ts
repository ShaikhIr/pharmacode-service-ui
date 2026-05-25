import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { MessageService } from 'primeng/api';
import { of } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthFacade } from '@core/auth/auth.facade';
import { provideTranslateStub } from '@testing/translate-stub';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authSpy: jasmine.SpyObj<Pick<AuthFacade, 'login' | 'busy'>>;

  beforeEach(async () => {
    authSpy = jasmine.createSpyObj<Pick<AuthFacade, 'login' | 'busy'>>(
      'AuthFacade',
      ['login'],
      { busy: () => false } as Pick<AuthFacade, 'busy'>,
    );
    authSpy.login.and.returnValue(of() as ReturnType<AuthFacade['login']>);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideAnimations(),
        MessageService,
        provideTranslateStub(),
        { provide: AuthFacade, useValue: authSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('starts with an invalid form', () => {
    expect(component['form'].invalid).toBe(true);
  });

  it('does not submit when the form is invalid', () => {
    component['submit']();
    expect(authSpy.login).not.toHaveBeenCalled();
  });

  it('marks all fields as touched on invalid submit so errors render', () => {
    component['submit']();
    expect(component['form'].get('identifier')?.touched).toBe(true);
    expect(component['form'].get('password')?.touched).toBe(true);
  });

  it('calls AuthFacade.login with the form value when valid', () => {
    component['form'].setValue({
      identifier: 'jane.doe',
      password: 'Str0ngP@ss',
      remember: true,
    });
    component['submit']();
    expect(authSpy.login).toHaveBeenCalledOnceWith(
      { identifier: 'jane.doe', password: 'Str0ngP@ss' },
      '/dashboard',
    );
  });
});
