import { TestBed } from '@angular/core/testing';
import { ProductoService } from './producto.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProductoResponse } from '../interfaces/producto-response';
import { TipoProductoResponse } from '../interfaces/tipo-producto-response';
import { ProductoRequest } from '../interfaces/producto-request';
import { ProductoModificarRequest } from '../interfaces/producto-modificar-request';
import { PageSpring, Pagina } from '../interfaces/pagina';

describe('ProductoService', () => {

  let httpMock: HttpTestingController;

  let service: ProductoService;

  const tipoProducto: TipoProductoResponse = {
    id: 1,
    nombre: 'Tipo Producto 1',
    descripcion: 'Descripción del Tipo Producto 1'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });


  it('debe obtener todos los productos paginados', () => {
    service = TestBed.inject(ProductoService);

    const pagina = 0;
    const tamanio = 5;

    const mockResponse: PageSpring<ProductoResponse> = {
      content: [
        {
          id: 1,
          nombre: 'Producto 1',
          precio: 25000,
          stock: 13,
          tipoProducto: tipoProducto,
          fechaCreacion: '2026-10-01T12:00:00Z',
          fechaActualizacion: '2026-10-02T12:00:00Z'
        }
      ],
      number: 0,
      size: 5,
      totalElements: 15,
      totalPages: 3
    };

    const mockResultado: Pagina<ProductoResponse> = {
      contenido: mockResponse.content,
      paginaActual: 0,
      tamanio: 5,
      totalElementos: 15,
      totalPaginas: 3
    };

    service.obtenerTodos(pagina, tamanio).subscribe((resultado) => {
      expect(resultado).toEqual(mockResultado);
    });

    const req = httpMock.expectOne((request) =>
      request.url === `${service['url']}/obtener-todos`
    );

    expect(req.request.method).toBe('GET');

    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('5');
    expect(req.request.params.get('sort')).toBe('id,asc');

    req.flush(mockResponse, 
      { status: 200, statusText: 'OK' }
    );
  });

  it('debe utilizar los valores predeterminados cuando faltan los datos de paginación', () => {
    service = TestBed.inject(ProductoService);

    const mockResponse: PageSpring<ProductoResponse> = {
      content: []
    };

    const mockResultado: Pagina<ProductoResponse> = {
      contenido: [],
      paginaActual: 0,
      tamanio: 5,
      totalElementos: 0,
      totalPaginas: 1
    };

    service.obtenerTodos(0, 5).subscribe(resultado => {
      expect(resultado).toEqual(mockResultado);
    });

    const req = httpMock.expectOne(`${service['url']}/obtener-todos?page=0&size=5&sort=id,asc`);

    req.flush(mockResponse);
  });


  it('debe utilizar los datos de page cuando están disponibles', () => {
    service = TestBed.inject(ProductoService);

    const mockResponse: PageSpring<ProductoResponse> = {
      content: [],
      page: {
        number: 2,
        size: 10,
        totalElements: 25,
        totalPages: 3
      }
    };

    const mockResultado: Pagina<ProductoResponse> = {
      contenido: [],
      paginaActual: 2,
      tamanio: 10,
      totalElementos: 25,
      totalPaginas: 3
    };

    service.obtenerTodos(0, 5).subscribe(resultado => {
      expect(resultado).toEqual(mockResultado);
    });

    const req = httpMock.expectOne(`${service['url']}/obtener-todos?page=0&size=5&sort=id,asc`);

    req.flush(mockResponse);
  });

  it('debe obtener el producto por su id', () => {
    service = TestBed.inject(ProductoService);

    const id = 1;

    const mockResponse: ProductoResponse = {
      id: 1,
      nombre: 'Producto 1',
      precio: 25000,
      stock: 13,
      tipoProducto: tipoProducto,
      fechaCreacion: '2026-10-01T12:00:00Z',
      fechaActualizacion: '2026-10-02T12:00:00Z'
    };

    service.obtenerPorId(id).subscribe((producto) => {
      expect(producto).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${service['url']}/obtener-${id}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse,
      { status: 200, statusText: 'OK' }
    );
  });


  it('debe crear un nuevo producto', () => {
    service = TestBed.inject(ProductoService)

    const mockRequest: ProductoRequest = {
      nombre: 'Producto 1',
      precio: 25000,
      stock: 13,
      nombreTipoProducto: 'Tipo Producto 1'
    }
    
    const mockResponse: ProductoResponse = {
      id: 1,
      nombre: 'Producto 1',
      precio: 25000,
      stock: 13,
      tipoProducto: tipoProducto,
      fechaCreacion: '2026-10-01T12:00:00Z',
      fechaActualizacion: '2026-10-02T12:00:00Z'
    }

    service.crear(mockRequest).subscribe((producto) => {
      expect(producto).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${service['url']}/crear`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockRequest);
    req.flush(mockResponse,
      { status: 201, statusText: 'CREATED' }
    );
  });


  it('debe modificar un producto existente', () => {
    service = TestBed.inject(ProductoService);

    const mockRequest: ProductoModificarRequest = {
      id: 1,
      nombre: 'Producto 1 modificado',
      precio: 30000,
      stock: 15,
      nombreTipoProducto: 'Tipo Producto 1'
    }

    const mockResponse: ProductoResponse = {
      id: 1,
      nombre: 'Producto 1 modificado',
      precio: 30000,
      stock: 15,
      tipoProducto: tipoProducto,
      fechaCreacion: '2026-10-01T12:00:00Z',
      fechaActualizacion: '2026-10-02T12:00:00Z'
    }

    service.modificar(mockRequest).subscribe((producto) => {
      expect(producto).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${service['url']}/modificar`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockRequest);
    req.flush(mockResponse,
      { status: 201, statusText: 'CREATED' }
    );
  });

  it('debe borrar un producto por su id', () => {
    service = TestBed.inject(ProductoService);

    const id = 1;

    service.borrar(id).subscribe();
    
    const req = httpMock.expectOne(`${service['url']}/borrar-${id}`);
    expect(req.request.method).toBe('DELETE');

    req.flush(null, {
      status: 204,
      statusText: 'No Content'
    });
  });

});

/*
  1. provideHttpClient():
     Registra y proporciona el cliente HTTP de Angular (HttpClient),
     que ProductoService necesita para realizar solicitudes HTTP.

  2. provideHttpClientTesting():
     Configura el cliente HTTP para trabajar en modo de pruebas.
     Permite interceptar las solicitudes y responderlas manualmente
     mediante HttpTestingController.

  En resumen:
  Uno proporciona el cliente HTTP y el otro permite simular
  las respuestas sin llamar al backend real.
*/