import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { CanjeDTOList } from '../../../models/CanjeDTOList';
import { RecompensaDTOList } from '../../../models/RecompensaDTOList';
import { UsuariosDTOList } from '../../../models/UsuariosDTOList';
import { Canjeservice } from '../../../services/canjeservice';
import { RecompensaService } from '../../../services/recompensaservice';
import { UsuariosService } from '../../../services/usuariosservice';

@Component({
  selector: 'app-canjebuscarcomponent',
  imports: [
    DatePipe,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './canjebuscarcomponent.html',
  styleUrl: './canjebuscarcomponent.css',
})
export class Canjebuscarcomponent implements OnInit {
  dataSource: CanjeDTOList[] = [];
  displayedColumns: string[] = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];

  estadoSeleccionado: string | null = null;
  buscado: boolean = false;

  estados = [
    { value: 'PENDIENTE', viewValue: 'Pendiente' },
    { value: 'COMPLETADO', viewValue: 'Completado' },
    { value: 'CANCELADO', viewValue: 'Cancelado' },
  ];

  // Para mostrar nombres en vez de ids (FK)
  listaUsuarios: UsuariosDTOList[] = [];
  listaRecompensas: RecompensaDTOList[] = [];

  constructor(
    private cS: Canjeservice,
    private uS: UsuariosService,
    private rS: RecompensaService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.uS.list().subscribe({
      next: data => {
        this.listaUsuarios = data;
        this.cdr.detectChanges();
      },
    });
    this.rS.list().subscribe({
      next: data => {
        this.listaRecompensas = data;
        this.cdr.detectChanges();
      },
    });
  }

  notificar(texto: string, tipo: 'exito' | 'advertencia' | 'error'): void {
    this.snackBar.open(texto, 'Cerrar', {
      duration: 4000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['noti-' + tipo],
    });
  }

  buscarPorEstado(): void {
    if (this.estadoSeleccionado === null) {
      this.dataSource = [];
      this.notificar('Campo obligatorio, seleccione un estado', 'advertencia');
      return;
    }

    this.cS.searchByEstado(this.estadoSeleccionado).subscribe({
      next: data => {
        this.dataSource = data;
        this.buscado = true;
        if (data.length === 0) {
          this.notificar('No se encontraron canjes con ese estado', 'advertencia');
        }
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Error al buscar canjes', err);
        this.dataSource = [];
        this.notificar('Error al realizar la búsqueda', 'error');
        this.cdr.detectChanges();
      },
    });
  }

  nombreUsuario(id: number): string {
    return this.listaUsuarios.find(u => u.id_usuario === id)?.nombre ?? '#' + id;
  }

  nombreRecompensa(id: number): string {
    return this.listaRecompensas.find(r => r.idRecompensa === id)?.nombre ?? '#' + id;
  }

  // PENDIENTE / COMPLETADO / CANCELADO -> clase del chip
  claseEstado(estado: string): string {
    const e = (estado ?? '').toLowerCase();
    if (e.startsWith('cancel')) return 'chip-estado chip-cancelado';
    if (e.startsWith('pend')) return 'chip-estado chip-pendiente';
    return 'chip-estado chip-completado';
  }
}
