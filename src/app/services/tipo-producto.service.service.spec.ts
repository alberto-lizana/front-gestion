import { TestBed } from '@angular/core/testing';
import { TipoProductoService } from './tipo-producto.service.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TipoProductoResponse } from '../interfaces/tipo-producto-response';
import { environment } from '../../environments/environment';
import { TIPOS_DE_PRODUCTOS } from '../interfaces/tipos-de-productos';

describe('TipoProductoServiceService', () => {

  let httpMock: HttpTestingController;
  
  let service: TipoProductoService;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(TipoProductoService);

    httpMock = TestBed.inject(HttpTestingController);
  
  });

  it('debe obtener todos los tipos de productos', () => {

    const mockResponse: TipoProductoResponse[] = [
      {
        id: 1,
        nombre: TIPOS_DE_PRODUCTOS.PERIFERICOS,
        descripcion: 'TECLADOS, MOUSE, AUDIFONOS Y OTROS PERIFERICOS'
      },
      {
        id: 2,
        nombre: TIPOS_DE_PRODUCTOS.ALMACENAMIENTO,
        descripcion: 'UNIDADES SSD Y OTROS DISPOSITIVOS DE ALMACENAMIENTO'
      },
      {
        id: 3,
        nombre: TIPOS_DE_PRODUCTOS.GABINETES,
        descripcion: 'GABINETES PARA COMPUTADORES DE ESCRITORIO'
      }
    ];

    service.obtenerTodos().subscribe((tiposProducto) => {
      expect(tiposProducto).toEqual(mockResponse);
      expect(tiposProducto.length).toBe(3);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/tipo-producto/obtener-todos`);

    expect(req.request.method).toBe('GET');

    req.flush(mockResponse, { status: 200, statusText: 'OK' });

  });

});
