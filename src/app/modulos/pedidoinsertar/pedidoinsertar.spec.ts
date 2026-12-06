import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Pedidoinsertar } from './pedidoinsertar';

describe('Pedidoinsertar', () => {
  let component: Pedidoinsertar;
  let fixture: ComponentFixture<Pedidoinsertar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pedidoinsertar],
    }).compileComponents();

    fixture = TestBed.createComponent(Pedidoinsertar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
