import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { SeguimientoPedidoComponent } from './seguimiento-pedido.component';
import { PedidoService } from '../../servicios/pedido.service';
import { UsuarioService } from '../../servicios/usuario.service';

describe('SeguimientoPedidoComponent', () => {
  let component: SeguimientoPedidoComponent;
  let fixture: ComponentFixture<SeguimientoPedidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeguimientoPedidoComponent, HttpClientTestingModule],
      providers: [PedidoService, UsuarioService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeguimientoPedidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});