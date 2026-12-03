import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { PlatoForm } from './plato-form';

describe('PlatoForm', () => {
  let component: PlatoForm;
  let fixture: ComponentFixture<PlatoForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatoForm],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatoForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
