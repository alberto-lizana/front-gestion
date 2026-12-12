
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductoModal } from './producto-modal';
import { ProductoService } from '../../services/producto.service';
import { TipoProductoService } from '../../services/tipo-producto.service.service';
import { of, throwError } from 'rxjs';
import { TIPOS_DE_PRODUCTOS } from '../../interfaces/tipos-de-productos';

describe('ProductoModal', () => {
  let component: ProductoModal;
  let fixture: ComponentFixture<ProductoModal>;

  const tiposMock = [
    {
      id: 1,
      nombre: TIPOS_DE_PRODUCTOS.PERIFERICOS,
      descripcion: 'Dispositivos externos'
    },
    {
      id: 2,
      nombre: TIPOS_DE_PRODUCTOS.MONITORES,
      descripcion: 'Monitores'
    }
  ];

  const productoRespuestaMock = {
    id: 1,
    nombre: 'Teclado mecánico',
    precio: 25000,
    stock: 10,
    tipoProducto: tiposMock[0]
  };

  const productoMock = {
    modificar: vi.fn(),
    crear: vi.fn()
  };

  const tipoProductoMock = {
    obtenerTodos: vi.fn().mockReturnValue(of([]))
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    tipoProductoMock.obtenerTodos.mockReturnValue(of([]));
    productoMock.crear.mockReturnValue(of(void 0));
    productoMock.modificar.mockReturnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [ProductoModal],
      providers: [
        { provide: ProductoService, useValue: productoMock },
        { provide: TipoProductoService, useValue: tipoProductoMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('debe cargar los tipos de producto correctamente', () => {
    tipoProductoMock.obtenerTodos.mockReturnValue(of(tiposMock));

    component.cargarTiposProducto();

    expect(tipoProductoMock.obtenerTodos).toHaveBeenCalled();
    expect(component.tipos()).toEqual(tiposMock);
  });


  it('debe mostrar un error cuando falla la carga de tipos de producto', () => {
    tipoProductoMock.obtenerTodos.mockReturnValue(throwError(() => 
      new Error('Error de servidor'))
    );

    component.cargarTiposProducto();

    expect(component.error()).toBe('No se pudieron cargar los tipos de producto.');
  });

  it('debe mostrar los tipos de producto en el select', () => {
    component.tipos.set(tiposMock);
    fixture.detectChanges();

    const opciones = fixture.nativeElement.querySelectorAll('#tipo option');

    expect(opciones.length).toBe(3);
    expect(opciones[1].textContent.trim()).toBe(tiposMock[0].nombre);
    expect(opciones[2].textContent.trim()).toBe(tiposMock[1].nombre);
  });


  it('debe consultar los tipos de producto al inicializar el componente', () => {
    expect(tipoProductoMock.obtenerTodos).toHaveBeenCalled();
  });


  it('debe inicializar el formulario vacío cuando no recibe un producto', () => {
    expect(component.form.getRawValue()).toEqual({
      nombre: '',
      precio: null,
      stock: null,
      nombreTipoProducto: ''
    });
  });

  it('debe cargar los datos del producto recibido en el formulario', () => {
    fixture.componentRef.setInput('producto', productoRespuestaMock);
    fixture.detectChanges();

    expect(component.form.getRawValue()).toEqual({
      nombre: productoRespuestaMock.nombre,
      precio: productoRespuestaMock.precio,
      stock: productoRespuestaMock.stock,
      nombreTipoProducto: productoRespuestaMock.tipoProducto.nombre
    });
  });

  it('debe dejar vacío el tipo de producto cuando no está asignado', () => {
    fixture.componentRef.setInput('producto', {
      ...productoRespuestaMock,
      tipoProducto: null
    });
    fixture.detectChanges();

    expect(component.form.controls.nombreTipoProducto.value).toBe('');
  });

  it('debe limpiar el formulario cuando el producto recibido cambia a null', () => {
    fixture.componentRef.setInput('producto', productoRespuestaMock);
    fixture.detectChanges();

    fixture.componentRef.setInput('producto', null);
    fixture.detectChanges();

    expect(component.form.getRawValue()).toEqual({
      nombre: '',
      precio: null,
      stock: null,
      nombreTipoProducto: ''
    });
  });

  it('debe limpiar el error cuando cambia el producto recibido', () => {
    component.error.set('Error anterior');

    fixture.componentRef.setInput('producto', productoRespuestaMock);
    fixture.detectChanges();

    expect(component.error()).toBeNull();
  });


  it('debe invalidar el nombre cuando está vacío', () => {
    component.form.controls.nombre.setValue('');

    expect(component.form.controls.nombre.hasError('required')).toBe(true);
  });


  it('debe invalidar el nombre cuando tiene menos de 3 caracteres', () => {
    component.form.controls.nombre.setValue('PC');

    expect(component.form.controls.nombre.hasError('minlength')).toBe(true);
  });


  it('debe invalidar el nombre cuando supera los 125 caracteres', () => {
    component.form.controls.nombre.setValue('A'.repeat(126));

    expect(component.form.controls.nombre.hasError('maxlength')).toBe(true);
  });


  it('debe aceptar un nombre entre 3 y 125 caracteres', () => {
    component.form.controls.nombre.setValue('Teclado');

    expect(component.form.controls.nombre.valid).toBe(true);
  });


  it('debe invalidar el precio cuando está vacío', () => {
    component.form.controls.precio.setValue(null);

    expect(component.form.controls.precio.hasError('required')).toBe(true);
  });


  it('debe invalidar el precio cuando es menor que 1', () => {
    component.form.controls.precio.setValue(0);

    expect(component.form.controls.precio.hasError('min')).toBe(true);
  });


  it('debe invalidar el stock cuando está vacío', () => {
    component.form.controls.stock.setValue(null);

    expect(component.form.controls.stock.hasError('required')).toBe(true);
  });


  it('debe invalidar el stock cuando es menor que 1', () => {
    component.form.controls.stock.setValue(0);

    expect(component.form.controls.stock.hasError('min')).toBe(true);
  });


  it('debe invalidar el stock cuando supera 999', () => {
    component.form.controls.stock.setValue(1000);

    expect(component.form.controls.stock.hasError('max')).toBe(true);
  });


  it('debe invalidar el tipo de producto cuando está vacío', () => {
    component.form.controls.nombreTipoProducto.setValue('');

    expect(
      component.form.controls.nombreTipoProducto.hasError('required')
    ).toBe(true);
  });


  it('debe considerar válido el formulario cuando todos los datos son correctos', () => {
    component.form.setValue({
      nombre: 'Teclado mecánico',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    expect(component.form.valid).toBe(true);
  });


  it('debe retornar false cuando el campo inválido no está tocado ni modificado', () => {
    expect(component.invalido('nombre')).toBe(false);
  });


  it('debe retornar true cuando el campo inválido fue tocado', () => {
    component.form.controls.nombre.markAsTouched();

    expect(component.invalido('nombre')).toBe(true);
  });


  it('debe retornar true cuando el campo inválido fue modificado', () => {
    const control = component.form.controls.nombre;

    control.setValue('PC');
    control.markAsDirty();

    expect(control.invalid).toBe(true);
    expect(control.dirty).toBe(true);

    expect(component.invalido('nombre')).toBe(true);
  });


  it('debe retornar false cuando el campo es válido', () => {
    component.form.controls.nombre.setValue('Teclado');
    component.form.controls.nombre.markAsTouched();

    expect(component.invalido('nombre')).toBe(false);
  });


  it('debe aplicar la clase is-invalid al campo inválido en el HTML', () => {
    const control = component.form.controls.nombre;

    // El campo inicia vacío y es inválido por sus validadores.
    expect(control.invalid).toBe(true); 

    control.markAsTouched();
    fixture.detectChanges();

    const campo = fixture.nativeElement.querySelector('#nombre');

    expect(campo.classList.contains('is-invalid')).toBe(true);
  });


  it('no debe guardar cuando el formulario es inválido', () => {
    component.guardar();

    expect(productoMock.crear).not.toHaveBeenCalled();
    expect(productoMock.modificar).not.toHaveBeenCalled();

    expect(component.form.controls.nombre.touched).toBe(true);
    expect(component.form.controls.precio.touched).toBe(true);
    expect(component.form.controls.stock.touched).toBe(true);
    expect(component.form.controls.nombreTipoProducto.touched).toBe(true);
  });


  it('debe crear un producto cuando el formulario es válido y no existe un producto recibido', () => {
    component.form.setValue({
      nombre: '  Teclado mecánico  ',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(productoMock.crear).toHaveBeenCalledWith({
      nombre: 'Teclado mecánico',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    expect(productoMock.modificar).not.toHaveBeenCalled();
  });


  it('debe modificar un producto cuando recibe uno existente', () => {
    fixture.componentRef.setInput('producto', productoRespuestaMock);
    fixture.detectChanges();

    component.form.setValue({
      nombre: 'Teclado actualizado',
      precio: 30000,
      stock: 15,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(productoMock.modificar).toHaveBeenCalledWith({
      id: productoRespuestaMock.id,
      nombre: 'Teclado actualizado',
      precio: 30000,
      stock: 15,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    expect(productoMock.crear).not.toHaveBeenCalled();
  });


  it('debe activar guardando mientras se procesa la operación', () => {
    productoMock.crear.mockReturnValue(
      new (class extends Object {
        subscribe = vi.fn();
      })() as never
    );

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.guardando()).toBe(true);
  });


  it('debe desactivar guardando y emitir guardado cuando la creación es exitosa', () => {
    const guardadoSpy = vi.fn();
    component.guardado.subscribe(guardadoSpy);

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.guardando()).toBe(false);
    expect(guardadoSpy).toHaveBeenCalled();
  });


  it('debe eliminar el error anterior antes de guardar', () => {
    component.error.set('Error anterior');

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBeNull();
  });


  it('debe mostrar un error de conexión cuando el servidor no está disponible', () => {
    productoMock.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBe('No se pudo conectar con el servidor.');
    expect(component.guardando()).toBe(false);
  });


  it('debe mostrar un error de permisos cuando el servidor responde 403', () => {
    productoMock.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 403 }))
    );

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBe(
      'No tienes permiso para realizar esta operación.'
    );
  });


  it('debe mostrar los errores de validación recibidos del servidor', () => {
    productoMock.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: { errores: ['Nombre duplicado', 'Stock inválido'] }
      }))
    );

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBe('Nombre duplicado Stock inválido');
  });


  it('debe mostrar el mensaje recibido del servidor', () => {
    productoMock.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: { mensaje: 'No se pudo registrar el producto' }
      }))
    );

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBe('No se pudo registrar el producto');
  });


  it('debe mostrar un mensaje genérico cuando el servidor no entrega detalles del error', () => {
    productoMock.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    component.form.setValue({
      nombre: 'Teclado',
      precio: 25000,
      stock: 10,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBe('No se pudo guardar el producto.');
  });


  it('debe mostrar el mensaje de error en el HTML', () => {
    component.error.set('Error de prueba');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('[role="alert"]');

    expect(alerta.textContent.trim()).toBe('Error de prueba');
  });


  it('debe emitir cancelado al presionar el botón Cancelar', () => {
    const canceladoSpy = vi.fn();
    component.cancelado.subscribe(canceladoSpy);

    const botones = fixture.nativeElement.querySelectorAll('button');
    const botonCancelar = botones[1];

    botonCancelar.click();

    expect(canceladoSpy).toHaveBeenCalled();
  });


  it('debe emitir cancelado al presionar el botón de cerrar', () => {
    const canceladoSpy = vi.fn();
    component.cancelado.subscribe(canceladoSpy);

    const botonCerrar = fixture.nativeElement.querySelector('.btn-close');

    botonCerrar.click();

    expect(canceladoSpy).toHaveBeenCalled();
  });


  it('debe deshabilitar los botones mientras se está guardando', () => {
    component.guardando.set(true);
    fixture.detectChanges();

    const botones = fixture.nativeElement.querySelectorAll('button');

    expect(botones[0].disabled).toBe(true);
    expect(botones[1].disabled).toBe(true);
    expect(botones[2].disabled).toBe(true);
  });


  it('debe mostrar el spinner mientras se está guardando', () => {
    component.guardando.set(true);
    fixture.detectChanges();

    const spinner = fixture.nativeElement.querySelector('.spinner-border');

    expect(spinner).not.toBeNull();
  });


  it('no debe mostrar el spinner cuando no se está guardando', () => {
    component.guardando.set(false);
    fixture.detectChanges();

    const spinner = fixture.nativeElement.querySelector('.spinner-border');

    expect(spinner).toBeNull();
  });


  it('debe ejecutar guardar al enviar el formulario', () => {
    const guardarSpy = vi.spyOn(component, 'guardar');

    const formulario = fixture.nativeElement.querySelector('form');
    formulario.dispatchEvent(new Event('submit'));

    expect(guardarSpy).toHaveBeenCalled();
  });


  it('debe mostrar un error cuando falla la modificación del producto', () => {
    fixture.componentRef.setInput('producto', productoRespuestaMock);
    fixture.detectChanges();

    productoMock.modificar.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 403 }))
    );

    component.form.setValue({
      nombre: 'Teclado actualizado',
      precio: 30000,
      stock: 15,
      nombreTipoProducto: TIPOS_DE_PRODUCTOS.PERIFERICOS
    });

    component.guardar();

    expect(component.error()).toBe('No tienes permiso para realizar esta operación.');
    expect(component.guardando()).toBe(false);
  });

});
