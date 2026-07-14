import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';

// ================= SOCKET.IO (notifications temps réel) =================
@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket?: Socket;
  event$ = new Subject<{ type: string; data: any }>();

  connect() {
    const token = localStorage.getItem('token');
    if (!token || this.socket?.connected) return;
    this.socket = io(environment.serverUrl, { auth: { token } });
    // Événements émis par le backend
    // TOUS les événements émis par le backend
    ['notification', 'notification:new', 'reservation:new', 'reservation:status',
     'reservation:paid', 'message:new', 'document:expired'].forEach((ev) => {
      this.socket!.on(ev, (data: any) => this.event$.next({ type: ev, data }));
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = undefined;
  }
}
