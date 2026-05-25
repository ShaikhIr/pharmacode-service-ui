import { TestBed } from '@angular/core/testing';
import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  it('starts not-loading', () => {
    expect(service.isLoading()).toBe(false);
  });

  it('reports loading while at least one request is in flight', () => {
    service.start();
    expect(service.isLoading()).toBe(true);
    service.start();
    service.stop();
    expect(service.isLoading()).toBe(true);
    service.stop();
    expect(service.isLoading()).toBe(false);
  });

  it('clamps in-flight count at zero', () => {
    service.stop();
    service.stop();
    expect(service.isLoading()).toBe(false);
  });
});
