import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';

import { Listado } from './listado';
import { Columna } from '../../interfaces/columna';
import { Accion } from '../../interfaces/accion';
import { TIPOS_DE_PRODUCTOS } from '../../interfaces/tipos-de-productos';

interface Fila {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  fecha: string;
  categoria: {
    nombre: string;
  };
}

describe('Listado', () => {
  let component: Listado<Fila>;
  let fixture: ComponentFixture<Listado<Fila>>;
  

  const columnas: Columna[] = [
    { campo: 'id', titulo: 'ID' },
    { campo: 'nombre', titulo: 'Nombre' },
    { campo: 'precio', titulo: 'Precio', tipo: 'moneda', alinear: 'end' },
    { campo: 'stock', titulo: 'Stock', alinear: 'end' },
    { campo: 'fecha', titulo: 'Fecha', tipo: 'fecha' },
    { campo: 'categoria.nombre', titulo: 'Categoría' }
  ];

  const datos: Fila[] = [
    {
      id: 1,
      nombre: 'TECLADO MECANICO REDRAGON KUMARA',
      precio: 34990,
      stock: 15, 
      fecha: '2024-01-15T12:30:00',
      categoria: {
        nombre: TIPOS_DE_PRODUCTOS.PERIFERICOS
      }
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Listado]
    }).compileComponents();

    fixture = TestBed.createComponent(Listado<Fila>);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('columnas', columnas);
    fixture.componentRef.setInput('datos', datos);

    fixture.detectChanges();
  });


  it('debe mostrar el indicador de carga cuando está cargando', () => {
    fixture.componentRef.setInput('cargando', true);
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('.spinner-border')).not.toBeNull();
    expect(elemento.textContent).toContain('Cargando información...');
    expect(elemento.querySelector('table')).toBeNull();
  });


  it('debe mostrar un mensaje cuando no hay registros', () => {
    fixture.componentRef.setInput('datos', []);
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('.bi-inbox')).not.toBeNull();
    expect(elemento.textContent).toContain('No hay registros para mostrar.');
    expect(elemento.querySelector('table')).toBeNull();
  });


  it('debe mostrar las columnas y los datos recibidos', () => {
    const elemento = fixture.nativeElement as HTMLElement;

    // Encabezado
    expect(elemento.textContent).toContain('ID');
    expect(elemento.textContent).toContain('Nombre');
    expect(elemento.textContent).toContain('Precio');
    expect(elemento.textContent).toContain('Stock');
    expect(elemento.textContent).toContain('Fecha');
    expect(elemento.textContent).toContain('Categoría');

    // Valor
    expect(elemento.textContent).toContain('1');
    expect(elemento.textContent).toContain('TECLADO MECANICO REDRAGON KUMARA');
    expect(elemento.textContent).toContain('$34,990');
    expect(elemento.textContent).toContain('15');
    expect(elemento.textContent).toContain('15/01/2024 12:30');
    expect(elemento.textContent).toContain(TIPOS_DE_PRODUCTOS.PERIFERICOS);
  });


  it('debe mostrar un guion cuando el valor de una columna es null', () => {
    fixture.componentRef.setInput('columnas', [
      { campo: 'descripcion', titulo: 'Descripción' }
    ]);

    fixture.componentRef.setInput('datos', [
      { descripcion: null } as unknown as Fila
    ]);

    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('tbody')?.textContent).toContain('—');
  });


  it('debe alinear a la derecha las columnas configuradas con end', () => {
    const elemento = fixture.nativeElement as HTMLElement;

    const encabezado = Array.from(
      elemento.querySelectorAll('th')
    ).find(th => th.textContent?.includes('Precio'));

    expect(encabezado?.classList.contains('text-end')).toBe(true);
  });



  it('debe obtener correctamente un valor anidado', () => {
    const resultado = component.valor(datos[0], {
      campo: 'categoria.nombre',
      titulo: 'Categoría'
    });

    expect(resultado).toBe(TIPOS_DE_PRODUCTOS.PERIFERICOS);
  });


  it('debe retornar null cuando la propiedad no existe', () => {
    const resultado = component.valor(datos[0], {
      campo: 'categoria.inexistente',
      titulo: 'Categoría'
    });

    expect(resultado).toBeNull();
  });


  it('debe mostrar las acciones configuradas', () => {
    const acciones: Accion[] = [
      {
        id: 'editar',
        titulo: 'Editar',
        icono: 'bi bi-pencil',
        clase: 'btn-primary'
      }
    ];

    fixture.componentRef.setInput('acciones', acciones);
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.textContent).toContain('Acciones');
    expect(elemento.querySelector('button[title="Editar"]')).not.toBeNull();
  });


  it('debe emitir la acción seleccionada junto con la fila', () => {
    const acciones: Accion[] = [
      {
        id: 'editar',
        titulo: 'Editar',
        icono: 'bi bi-pencil',
        clase: 'btn-primary'
      }
    ];

    fixture.componentRef.setInput('acciones', acciones);
    fixture.detectChanges();

    let resultado: { accionId: string; fila: Fila } | undefined;

    component.ejecutarAccion.subscribe(valor => {
      resultado = valor;
    });

    const boton = fixture.nativeElement.querySelector('button[title="Editar"]') as HTMLButtonElement;

    boton.click();

    expect(resultado).toEqual({
      accionId: 'editar',
      fila: datos[0]
    });
  });


  it('debe deshabilitar Anterior cuando está en la primera página', () => {
    fixture.componentRef.setInput('paginaActual', 0);
    fixture.detectChanges();

    const botones = fixture.nativeElement.querySelectorAll('button');

    expect(botones[0].disabled).toBe(true);
  });


  it('debe deshabilitar Siguiente cuando está en la última página', () => {
    fixture.componentRef.setInput('paginaActual', 2);
    fixture.componentRef.setInput('totalPaginas', 3);
    fixture.detectChanges();

    const botones = fixture.nativeElement.querySelectorAll('button');

    expect(botones[1].disabled).toBe(true);
  });


  it('debe emitir la página anterior', () => {
    fixture.componentRef.setInput('paginaActual', 1);
    fixture.detectChanges();

    let paginaEmitida: number | undefined;

    component.cambiarPagina.subscribe(pagina => {
      paginaEmitida = pagina;
    });

    const botones = fixture.nativeElement.querySelectorAll('button');

    (botones[0] as HTMLButtonElement).click();

    expect(paginaEmitida).toBe(0);
  });


  it('debe emitir la página siguiente', () => {
    fixture.componentRef.setInput('paginaActual', 0);
    fixture.componentRef.setInput('totalPaginas', 3);
    fixture.detectChanges();

    let paginaEmitida: number | undefined;

    component.cambiarPagina.subscribe(pagina => {
      paginaEmitida = pagina;
    });

    const botones = fixture.nativeElement.querySelectorAll('button');

    (botones[1] as HTMLButtonElement).click();

    expect(paginaEmitida).toBe(1);
  });


  it('debe mostrar el total de registros y la página actual', () => {
    fixture.componentRef.setInput('totalElementos', 15);
    fixture.componentRef.setInput('paginaActual', 1);
    fixture.componentRef.setInput('totalPaginas', 3);
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.textContent).toContain('Total registros: 15');
    expect(elemento.textContent).toContain('Página 2 de 3');
  });

});

/*

TestBed.createComponent()
  Crea el componente
    ComponentFixture:
      Es un entorno de pruebas que Angular proporciona para trabajar con un componente.
      Permite acceder al componente, interactuar con él, consultar el HTML que genera y controlar cuándo se actualiza la vista.
      Cuando creas un ComponentFixture, tienes acceso a varias propiedades y métodos:

        1.- componentInstance: (Acceder a la instnacia y lógica TypeScript)
          Es la instancia de la clase TypeScript del componente.
          Permite acceder a sus propiedades, métodos y lógica interna.
          En otras palabras, es como tener acceso al objeto del componente para comprobar o modificar su comportamiento durante las pruebas.
          Representa la instancia de la clase TypeScript. Puedes acceder a sus variables, signals, computed, métodos, inputs y outputs, entre otras cosas.

        2.- nativeRef: (Acceder al HTML renderizado)
          Es el elemento HTML que representa al componente en el DOM de pruebas.
          Permite consultar e interactuar con los elementos HTML que Angular ha renderizado.
          Por ejemplo:
            - Consultar si existe un botón.
            - Comprobar el texto de un elemento.
            - Verificar si un elemento está visible.
            - Consultar atributos HTML.

          Representa el elemento HTML del componente. Puedes comprobar qué se está mostrando y cómo se está renderizando.

        3.- componentRef: (Acceder a la referencia del componente administrada por Angular)
          Es una referencia de Angular al componente creado.
          Permite acceder a funcionalidades propias del sistema de componentes de Angular, como configurar sus inputs y trabajar con su ciclo de vida.
          A diferencia de componentInstance, que permite acceder directamente a la instancia de la clase, componentRef proporciona acceso a la referencia administrada por Angular.

        4.- detectChanges(): (Ejecutar la detección de cambios y actualizar la vista)
          Es un método que le indica a Angular que ejecute la detección de cambios.
          Su función es sincronizar el estado actual del componente con la vista HTML.
          Por ejemplo, si durante una prueba modificas una propiedad del componente, Angular no necesariamente actualizará el HTML inmediatamente.
          Al ejecutar detectChanges(), Angular comprueba los cambios y actualiza la vista cuando corresponde.



      componentInstance: accedes directamente al objeto TypeScript real del componente.

      componentRef: tienes una referencia de Angular a ese mismo componente, con funcionalidades para administrarlo.
        Se puede entender como un acceso directo al componente real, administrado por angular 

      nativeElement: accedes a su representación HTML.


*/