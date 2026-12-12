import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { Productos } from './productos';
import { AuthService } from '../../services/auth.service';
import { ProductoService } from '../../services/producto.service';
import { ROLES } from '../../interfaces/roles';
import { Pagina } from '../../interfaces/pagina';
import { ProductoResponse } from '../../interfaces/producto-response';
import { Listado } from '../../components/listado/listado';
import { ProductoModal } from '../../components/producto-modal/producto-modal';
import { TIPOS_DE_PRODUCTOS } from '../../interfaces/tipos-de-productos';

describe('Productos', () => {
  let fixture: ComponentFixture<Productos>;
  let component: Productos;

  let authMock: { hasAnyRole: ReturnType<typeof vi.fn> };
  let productoServiceMock: {
    obtenerTodos: ReturnType<typeof vi.fn>;
    borrar: ReturnType<typeof vi.fn>;
  };

  const tipoProducto = {
    id: 1,
    nombre: TIPOS_DE_PRODUCTOS.CONSOLAS
  }

  const producto = {
    id: 7,
    nombre: 'PlayStation 5',
    precio: 1000000,
    stock: 5,
    tipoProducto: tipoProducto,
    fechaCreacion: '2024-01-15T10:00:00'
  } as unknown as ProductoResponse;

  const paginaMock = {
    contenido: [producto],
    paginaActual: 0,
    totalPaginas: 3,
    totalElementos: 11
  } as unknown as Pagina<ProductoResponse>;

  const paginaCon = (paginaActual: number, totalElementos: number) =>
    ({
      ...(paginaMock as object),
      paginaActual,
      totalElementos
    }) as unknown as Pagina<ProductoResponse>;

  const crear = (puedeGestionar = true) => {
    authMock.hasAnyRole.mockReturnValue(puedeGestionar);
    fixture = TestBed.createComponent(Productos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  const html = () => fixture.nativeElement as HTMLElement;

  const botonPorTexto = (texto: string) =>
    Array.from(html().querySelectorAll('button')).find((b) =>
      b.textContent?.includes(texto)
    ) as HTMLButtonElement | undefined;

  const elListado = () => fixture.debugElement.query(By.directive(Listado));
  const elModal = () => fixture.debugElement.query(By.directive(ProductoModal));

  const leer = (el: DebugElement, propiedad: string): unknown => {
    const v = (el.componentInstance as Record<string, unknown>)[propiedad];
    return typeof v === 'function' ? (v as () => unknown)() : v;
  };

  beforeEach(async () => {
    authMock = { hasAnyRole: vi.fn() };

    productoServiceMock = {
      obtenerTodos: vi.fn().mockReturnValue(of(paginaMock)),
      borrar: vi.fn().mockReturnValue(of(null))
    };

    await TestBed.configureTestingModule({
      imports: [Productos],
      providers: [
        { provide: AuthService, useValue: authMock },
        { provide: ProductoService, useValue: productoServiceMock },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debería crear el componente', () => {
    crear();

    expect(component).toBeTruthy();
  });


  describe('permisos y acciones', () => {
    it('puedeGestionar debería consultar los roles ADMIN y GESTION_INVENTARIO', () => {
      crear(true);

      expect(component.puedeGestionar()).toBe(true);
      expect(authMock.hasAnyRole).toHaveBeenCalledWith(ROLES.ADMIN, ROLES.GESTION_INVENTARIO);
    });


    it('debería devolver acciones modificar y borrar cuando puede gestionar', () => {
      crear(true);

      expect(component.acciones().map((a) => a.id)).toEqual(['modificar', 'borrar']);
    });


    it('no debería tener acciones cuando no puede gestionar', () => {
      crear(false);

      expect(component.puedeGestionar()).toBe(false);
      expect(component.acciones()).toEqual([]);
    });
  });


  describe('estado inicial', () => {
    it('debería iniciar con listado y modal ocultos y sin datos', () => {
      crear();

      expect(component.mostrarListado()).toBe(false);
      expect(component.mostrarModal()).toBe(false);
      expect(component.productoSeleccionado()).toBeNull();
      expect(component.pagina()).toBeNull();
      expect(component.cargando()).toBe(false);
      expect(component.error()).toBeNull();
      expect(component.tamanio()).toBe(5);
      expect(elListado()).toBeNull();
      expect(elModal()).toBeNull();
    });


    it('no debería llamar al servicio al iniciar', () => {
      crear();

      expect(productoServiceMock.obtenerTodos).not.toHaveBeenCalled();
    });
  });


  describe('obtenerTodos / ocultarListado', () => {
    it('obtenerTodos debería mostrar el listado y cargar la página 0 con el tamaño actual', () => {
      crear();

      component.obtenerTodos();

      expect(component.mostrarListado()).toBe(true);
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(0, 5);
      expect(component.pagina()).toEqual(paginaMock);
      expect(component.cargando()).toBe(false);
    });


    it('ocultarListado debería ocultar el listado y limpiar la página', () => {
      crear();
      component.obtenerTodos();

      component.ocultarListado();

      expect(component.mostrarListado()).toBe(false);
      expect(component.pagina()).toBeNull();
    });
  });


  describe('cargar', () => {
    it('debería marcar cargando mientras espera y limpiar el error previo', () => {
      crear();
      component.error.set('Error anterior');
      const respuesta$ = new Subject<Pagina<ProductoResponse>>();
      productoServiceMock.obtenerTodos.mockReturnValue(respuesta$);

      component.cargar(2);

      expect(component.cargando()).toBe(true);
      expect(component.error()).toBeNull();
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(2, 5);

      respuesta$.next(paginaMock);

      expect(component.cargando()).toBe(false);
      expect(component.pagina()).toEqual(paginaMock);
    });


    it('debería mostrar un mensaje de error si falla la carga', () => {
      crear();
      productoServiceMock.obtenerTodos.mockReturnValue(
        throwError(() => new HttpErrorResponse({ status: 500 }))
      );

      component.cargar(0);
      fixture.detectChanges();

      expect(component.error()).toBe('No se pudieron cargar los productos.');
      expect(component.cargando()).toBe(false);
      expect(html().querySelector('.alert-danger')?.textContent).toContain('No se pudieron cargar los productos.');
    });
  });


  describe('cambiarTamanio', () => {
    it('debería actualizar el tamaño y recargar desde la página 0 con un valor válido', () => {
      crear();

      component.cambiarTamanio('20');

      expect(component.tamanio()).toBe(20);
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(0, 20);
    });


    it.each(['7', 'abc', '', '100'])('no debería hacer nada con el valor no permitido "%s"', (valor) => {
        crear();

        component.cambiarTamanio(valor);

        expect(component.tamanio()).toBe(5);
        expect(productoServiceMock.obtenerTodos).not.toHaveBeenCalled();
      }
    );
  });


  describe('ejecutarAccion', () => {
    it('modificar debería seleccionar el producto y abrir el modal', () => {
      crear();

      component.ejecutarAccion({ accionId: 'modificar', fila: producto });

      expect(component.productoSeleccionado()).toBe(producto);
      expect(component.mostrarModal()).toBe(true);
    });


    it('borrar debería llamar a eliminarProducto con la fila', () => {
      crear();
      const espia = vi.spyOn(component, 'eliminarProducto').mockImplementation(() => {});

      component.ejecutarAccion({ accionId: 'borrar', fila: producto });

      expect(espia).toHaveBeenCalledWith(producto);
      expect(component.mostrarModal()).toBe(false);
    });


    it('una acción desconocida no debería hacer nada', () => {
      crear();
      const espia = vi.spyOn(component, 'eliminarProducto').mockImplementation(() => {});

      component.ejecutarAccion({ accionId: 'otra', fila: producto });

      expect(espia).not.toHaveBeenCalled();
      expect(component.mostrarModal()).toBe(false);
      expect(component.productoSeleccionado()).toBeNull();
    });
  });


  describe('eliminarProducto', () => {
    it('debería pedir confirmación mencionando el nombre del producto', () => {
      crear();
      const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);

      component.eliminarProducto(producto);

      expect(confirmar).toHaveBeenCalledWith('¿Estás seguro de que deseas eliminar el producto "PlayStation 5"?');
    });


    it('no debería borrar si el usuario cancela', () => {
      crear();
      vi.spyOn(window, 'confirm').mockReturnValue(false);

      component.eliminarProducto(producto);

      expect(productoServiceMock.borrar).not.toHaveBeenCalled();
      expect(productoServiceMock.obtenerTodos).not.toHaveBeenCalled();
    });


    it('debería borrar por id y recargar el listado si el usuario confirma', () => {
      crear();
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.eliminarProducto(producto);

      expect(productoServiceMock.borrar).toHaveBeenCalledWith(7);
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledTimes(1);
    });


    it('debería limpiar el error previo antes de borrar', () => {
      crear();
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      productoServiceMock.borrar.mockReturnValue(new Subject());
      component.error.set('Error anterior');

      component.eliminarProducto(producto);

      expect(component.error()).toBeNull();
    });


    // [página actual, total de elementos, página esperada tras recargar] (tamaño = 5)
    it.each([
      [0, 10, 0], // sigue en la primera
      [1, 10, 1], // quedan 9 -> 2 páginas, se queda en la 1
      [1, 6, 0],  // borró el único elemento de la última página -> retrocede
      [2, 11, 1], // quedan 10 -> última página es la 1
    ])(
      'desde la página %i con %i elementos debería recargar la página %i',
      (paginaActual, totalElementos, esperada) => {
        crear();
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        component.pagina.set(paginaCon(paginaActual, totalElementos));

        component.eliminarProducto(producto);

        expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(esperada, 5);
      }
    );

    
    it('debería recargar la página 0 si no hay página cargada', () => {
      crear();
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      component.pagina.set(null);

      component.eliminarProducto(producto);

      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(0, 5);
    });


    describe('errores al borrar', () => {
      const borrarConError = (error: HttpErrorResponse) => {
        crear();
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        productoServiceMock.borrar.mockReturnValue(throwError(() => error));

        component.eliminarProducto(producto);
      };


      it('status 0 -> mensaje de conexión', () => {
        borrarConError(new HttpErrorResponse({ status: 0 }));

        expect(component.error()).toBe('No se pudo conectar con el servidor.');
      });


      it('status 403 -> mensaje de permisos', () => {
        borrarConError(new HttpErrorResponse({ status: 403 }));

        expect(component.error()).toBe('No tienes permiso para eliminar productos.');
      });


      it('otro status con "mensaje" del backend -> usa ese mensaje', () => {
        borrarConError(
          new HttpErrorResponse({ status: 409, error: { mensaje: 'Producto en uso' } })
        );

        expect(component.error()).toBe('Producto en uso');
      });


      it('otro status sin mensaje -> mensaje genérico', () => {
        borrarConError(new HttpErrorResponse({ status: 500 }));

        expect(component.error()).toBe('No se pudo eliminar el producto.');
      });


      it('no debería recargar el listado si falla el borrado', () => {
        borrarConError(new HttpErrorResponse({ status: 500 }));

        expect(productoServiceMock.obtenerTodos).not.toHaveBeenCalled();
      });
    });
  });


  describe('modal (lógica)', () => {
    it('abrirCrear debería abrir el modal sin producto seleccionado', () => {
      crear();
      component.productoSeleccionado.set(producto);

      component.abrirCrear();

      expect(component.productoSeleccionado()).toBeNull();
      expect(component.mostrarModal()).toBe(true);
    });


    it('cerrarModal debería cerrar el modal y limpiar la selección', () => {
      crear();
      component.ejecutarAccion({ accionId: 'modificar', fila: producto });

      component.cerrarModal();

      expect(component.mostrarModal()).toBe(false);
      expect(component.productoSeleccionado()).toBeNull();
    });


    it('alGuardar debería cerrar el modal y recargar la página actual si el listado está visible', () => {
      crear();
      component.mostrarListado.set(true);
      component.mostrarModal.set(true);
      component.pagina.set(paginaCon(2, 11));

      component.alGuardar();

      expect(component.mostrarModal()).toBe(false);
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(2, 5);
    });


    it('alGuardar solo debería cerrar el modal si el listado no está visible', () => {
      crear();
      component.mostrarModal.set(true);

      component.alGuardar();

      expect(component.mostrarModal()).toBe(false);
      expect(productoServiceMock.obtenerTodos).not.toHaveBeenCalled();
    });
  });


  describe('plantilla', () => {
    it('debería mostrar el botón "Nuevo producto" si puede gestionar', () => {
      crear(true);

      expect(botonPorTexto('Nuevo producto')).toBeDefined();
    });


    it('no debería mostrar el botón "Nuevo producto" si no puede gestionar', () => {
      crear(false);

      expect(botonPorTexto('Nuevo producto')).toBeUndefined();
      expect(botonPorTexto('Mostrar productos')).toBeDefined();
    });


    it('el botón "Nuevo producto" debería abrir el modal en modo crear', () => {
      crear();

      botonPorTexto('Nuevo producto')!.click();
      fixture.detectChanges();

      expect(component.mostrarModal()).toBe(true);
      expect(elModal()).not.toBeNull();
      expect(leer(elModal(), 'producto')).toBeNull();
    });


    it('el botón "Mostrar productos" debería mostrar el listado', () => {
      crear();

      botonPorTexto('Mostrar productos')!.click();
      fixture.detectChanges();

      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(0, 5);
      expect(elListado()).not.toBeNull();
    });


    it('no debería mostrar el alert de error si no hay error', () => {
      crear();

      expect(html().querySelector('.alert-danger')).toBeNull();
    });


    it('debería mostrar el alert con el mensaje de error', () => {
      crear();

      component.error.set('Algo falló');
      fixture.detectChanges();

      expect(html().querySelector('.alert-danger')?.textContent).toContain('Algo falló');
    });


    it('debería pasarle los datos y configuración al listado', () => {
      crear(true);
      component.obtenerTodos();
      fixture.detectChanges();

      const listado = elListado();
      expect(leer(listado, 'columnas')).toBe(component.columnas);
      expect(leer(listado, 'datos')).toEqual(paginaMock.contenido);
      expect(leer(listado, 'acciones')).toEqual(component.acciones());
      expect(leer(listado, 'cargando')).toBe(false);
      expect(leer(listado, 'paginaActual')).toBe(0);
      expect(leer(listado, 'totalPaginas')).toBe(3);
      expect(leer(listado, 'totalElementos')).toBe(11);
    });


    it('debería pasar valores por defecto al listado cuando aún no hay página', () => {
      crear();
      component.mostrarListado.set(true);
      fixture.detectChanges();

      const listado = elListado();
      expect(leer(listado, 'datos')).toEqual([]);
      expect(leer(listado, 'paginaActual')).toBe(0);
      expect(leer(listado, 'totalPaginas')).toBe(1);
      expect(leer(listado, 'totalElementos')).toBe(0);
    });


    it('debería mostrar una opción por cada tamaño disponible en el select', () => {
      crear();
      component.mostrarListado.set(true);
      fixture.detectChanges();

      const opciones = Array.from(html().querySelectorAll('#tamanio option')).map(
        (o) => o.textContent?.trim()
      );
      expect(opciones).toEqual(['5', '10', '20', '50']);
    });


    it('cambiar el select debería actualizar el tamaño y recargar', () => {
      crear();
      component.mostrarListado.set(true);
      fixture.detectChanges();
      const select = html().querySelector('#tamanio') as HTMLSelectElement;

      select.value = '20';
      select.dispatchEvent(new Event('change'));

      expect(component.tamanio()).toBe(20);
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(0, 20);
    });


    it('cuando el listado emite cambiarPagina debería cargar esa página', () => {
      crear();
      component.mostrarListado.set(true);
      fixture.detectChanges();

      elListado().triggerEventHandler('cambiarPagina', 2);

      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledWith(2, 5);
    });


    it('cuando el listado emite ejecutarAccion debería ejecutar la acción', () => {
      crear();
      component.mostrarListado.set(true);
      fixture.detectChanges();

      elListado().triggerEventHandler('ejecutarAccion', {
        accionId: 'modificar',
        fila: producto
      });
      fixture.detectChanges();

      expect(component.productoSeleccionado()).toBe(producto);
      expect(leer(elModal(), 'producto')).toBe(producto);
    });


    it('cuando el modal emite cancelado debería cerrarse', () => {
      crear();
      component.abrirCrear();
      fixture.detectChanges();

      elModal().triggerEventHandler('cancelado', null);
      fixture.detectChanges();

      expect(component.mostrarModal()).toBe(false);
      expect(elModal()).toBeNull();
    });


    it('cuando el modal emite guardado debería cerrarse y recargar el listado', () => {
      crear();
      component.mostrarListado.set(true);
      component.abrirCrear();
      fixture.detectChanges();

      elModal().triggerEventHandler('guardado', null);
      fixture.detectChanges();

      expect(component.mostrarModal()).toBe(false);
      expect(productoServiceMock.obtenerTodos).toHaveBeenCalledTimes(1);
    });
  });
});

/*
  Subject es un tipo especial de Observable que podemos controlar manualmente.
  Un Subject nos permite crear un flujo de datos controlado por nosotros para utilizarlo en las pruebas.
  Y sí, podemos utilizar funcionalidades de RxJS como:
    - next(): emitir un valor.
    - error(): simular un error.
    - complete(): finalizar el Observable.
    - pipe(), tap(), map(), etc.: trabajar con él como cualquier Observable.
  

  of() vs Subject
    Tanto Subject como of() permiten trabajar con flujos de datos mediante Observables. Ambos se pueden utilizar en Angular para simular respuestas de servicios durante las pruebas unitarias.
    Sin embargo, tienen diferencias importantes en su funcionamiento y en el control que tenemos sobre las emisiones.
    
    1. ¿Qué es of()?
    of() es una función de creación de RxJS que permite crear un Observable a partir de uno o varios valores.
    Su principal característica es que emite automáticamente los valores proporcionados cuando alguien se suscribe a él.
    Una vez que termina de emitir todos los valores, el Observable se completa automáticamente.
    Esto significa que no necesitamos intervenir para que entregue su respuesta.
    En las pruebas unitarias resulta especialmente útil cuando queremos simular respuestas inmediatas de un servicio, sin necesidad de controlar el momento en que llegan.
    Por ejemplo, podemos simular que una consulta al backend devuelve correctamente una lista de productos. El componente recibe esa respuesta y ejecuta su lógica normalmente.
    
    En resumen: of() se utiliza cuando conocemos de antemano la respuesta que queremos simular y no necesitamos controlar manualmente cuándo se emite.
    
    2. ¿Qué es Subject?
    Subject es una clase de RxJS que representa un tipo especial de Observable.
    Su principal característica es que permite controlar manualmente las emisiones de datos. A diferencia de of(), no emite automáticamente una respuesta cuando alguien se suscribe.
    Nosotros decidimos cuándo emitir información y cuándo finalizar el flujo.

    Para ello dispone de tres métodos importantes:
    - next(valor): emite un valor y lo entrega a los suscriptores.
    - error(error): emite un error y termina el flujo.
    - complete(): finaliza el flujo sin emitir un error.

    Esto nos permite simular diferentes situaciones durante las pruebas: una respuesta que tarda en llegar, una operación que todavía no termina o una petición que finalmente falla.
    Además, como Subject es un Observable, podemos utilizarlo con las mismas operaciones habituales de RxJS, como subscribe(), pipe(), tap() y map().
    En resumen: Subject se utiliza cuando necesitamos controlar manualmente las emisiones y el comportamiento temporal de un Observable.

    Diferencias principales
    Característica	            of()	                                                Subject
    Tipo                      	Función de creación	                                  Clase
    Devuelve	                  Observable	                                          Un Subject que también es Observable
    Emisión	                    Automática al suscribirse	                            Manual mediante next()
    Control de emisiones	      Limitado	                                            Manual
    Finalización	              Automática	                                          Manual mediante complete()
    Emisión de errores	        Puede emitir errores mediante throwError()	          Mediante error()
    Uso habitual en pruebas	    Simular respuestas preparadas	                        Simular respuestas controladas

    of(): emisión automática
      1. Nos suscribimos.
      2. Emite inmediatamente.
      3. Ejecuta next() del suscriptor.
      4. Completa.

    Subject: emisión controlada
      1. Nos suscribimos.
      2. Espera sin emitir.
      3. Nosotros llamamos a next().
      4. Ejecuta next() del suscriptor.
      5. Nosotros decidimos cuándo completar.


  Característica	                    of()	                Subject
  Crea un Observable	                Sí	                  Sí
  Emite automáticamente	              Sí  	                No
  Permite usar next()	                No  	                Sí
  Permite usar error()	              No directamente	      Sí
  Permite usar complete()	            No directamente	      Sí
  Permite múltiples suscripciones	    Sí                  	Sí    
  Permite controlar las emisiones	    No manualmente	      Sí


  Necesidad	                                                  Utiliza
  Simular una respuesta exitosa	                              of()
  Simular una respuesta vacía	                                of()
  Simular un error del servidor	                              throwError()
  Controlar cuándo llega la respuesta	                        Subject
  Comprobar qué sucede mientras esperamos	                    Subject
  Simular varias emisiones	                                  Subject


  of() = tengo una respuesta preparada y quiero entregarla automáticamente.
  Subject = quiero decidir cuándo y qué emitir.

*/