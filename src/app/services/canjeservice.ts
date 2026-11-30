import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { CanjeDTOList } from '../models/CanjeDTOList'; // Ajusta la ruta de tus modelos
import { environment } from '../../environments/environment';
import { CanjePorUsuarioDTO } from '../models/CanjePorUsuarioDTO';


@Injectable({
  providedIn: 'root',
})
export class Canjeservice {
  private url = `${environment.base}/api/canjes`; 

  private listaCambio = new Subject<CanjeDTOList[]>();

  constructor(private http: HttpClient) {}

  list(): Observable<CanjeDTOList[]> {
    return this.http.get<CanjeDTOList[]>(this.url);
  }

  // Solo los canjes del usuario que inició sesión
  misCanjes(): Observable<CanjeDTOList[]> {
    return this.http.get<CanjeDTOList[]>(`${this.url}/mis-canjes`);
  }

  // Reciclador: cancela su canje pendiente y recupera los puntos
  cancelar(id: number): Observable<CanjeDTOList> {
    return this.http.put<CanjeDTOList>(`${this.url}/${id}/cancelar`, {});
  }

  // Operador/admin: entrega la recompensa y marca el canje como completado
  completar(id: number): Observable<CanjeDTOList> {
    return this.http.put<CanjeDTOList>(`${this.url}/${id}/completar`, {});
  }

  insert(canje: CanjeDTOList): Observable<any> {
    return this.http.post(this.url, canje);
  }

  listId(id: number): Observable<CanjeDTOList> {
    return this.http.get<CanjeDTOList>(`${this.url}/${id}`);
  }

  update(canje: CanjeDTOList): Observable<any> {
    return this.http.put(this.url, canje);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }

  setLista(listaNueva: CanjeDTOList[]) {
    this.listaCambio.next(listaNueva);
  }

  getLista(data: CanjeDTOList[]): Observable<CanjeDTOList[]> {
    return this.listaCambio.asObservable();
  }

  obtenerCantidadCanjesPorUsuario(): Observable<CanjePorUsuarioDTO[]> {
  return this.http.get<CanjePorUsuarioDTO[]>(`${this.url}/canjes-por-usuario`);}

  // Buscar canjes por estado: GET /api/canjes/buscar?estado=
  searchByEstado(estado: string): Observable<CanjeDTOList[]> {
    const params = new HttpParams().set('estado', estado);
    return this.http.get<CanjeDTOList[]>(`${this.url}/buscar`, { params });
  }

}

