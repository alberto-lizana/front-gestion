import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductoModal } from './producto-modal';
import { ProductoService } from '../../services/producto.service';
import { TipoProductoService } from '../../services/tipo-producto.service.service';
import { of } from 'rxjs';

describe('ProductoModal', () => {
  let component: ProductoModal;
  let fixture: ComponentFixture<ProductoModal>;

  const productoMock = {
    modificar: vi.fn(),
    crear: vi.fn()
  };

  const tipoProductoMock = {
    obtenerTodos: vi.fn().mockReturnValue(of([]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductoModal],
      providers: [
        { provide: ProductoService, useValue: productoMock },
        { provide: TipoProductoService, useValue: tipoProductoMock}
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


});