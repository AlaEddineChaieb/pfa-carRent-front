import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService, AuthService } from '../core/services/api.services';
import { Message } from '../core/models';
import { StateComponent } from './state.component';

// ================= CONVERSATION (partagé client / agence) =================
@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, StateComponent],
  template: `
  <div class="page" style="max-width:760px">
    <div class="page-header"><h1><i class="fas fa-comments"></i> Conversation</h1></div>
    <app-state [loading]="loading" [error]="error"></app-state>

    <div class="card chat" *ngIf="!loading">
      <div class="msgs">
        <p class="state-message" *ngIf="messages.length===0" style="padding:1rem">Démarrez la conversation 👋</p>
        <div class="msg" *ngFor="let m of messages" [class.mine]="isMine(m)">
          <p>{{ m.content }}</p>
          <small>{{ m.createdAt | date:'dd/MM HH:mm' }}</small>
        </div>
      </div>
      <div class="composer">
        <input [(ngModel)]="draft" placeholder="Écrivez votre message..." (keyup.enter)="send()">
        <button class="btn btn-gold" (click)="send()" [disabled]="sending || !draft.trim()">
          <i class="fas fa-paper-plane"></i></button>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .chat { display:flex; flex-direction:column; height:62vh; padding:1rem; }
    .msgs { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:.55rem; padding:.4rem; }
    .msg { max-width:72%; background:var(--bg-dark); border:1px solid var(--border); border-radius:.9rem; padding:.6rem .9rem; align-self:flex-start; }
    .msg.mine { align-self:flex-end; background:rgba(212,175,55,.14); border-color:rgba(212,175,55,.4); }
    .msg p { font-size:.88rem; }
    .msg small { color:var(--muted); font-size:.68rem; }
    .composer { display:flex; gap:.6rem; margin-top:.9rem; }
    .composer input { flex:1; background:var(--bg-dark); border:1px solid var(--border); border-radius:2rem; color:var(--text); padding:.65rem 1.1rem; outline:none; font-family:inherit; }
    .composer input:focus { border-color:var(--gold); }
  `]
})
export class MessagesComponent implements OnInit {
  private svc = inject(MessageService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);

  otherId = ''; messages: Message[] = [];
  loading = false; error = ''; sending = false; draft = '';

  ngOnInit() {
    this.otherId = this.route.snapshot.paramMap.get('userId') || '';
    this.load();
  }
  load() {
    this.loading = true;
    this.svc.conversation(this.otherId).subscribe({
      next: (l) => { this.messages = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  isMine(m: Message) {
    const senderId = typeof m.sender === 'string' ? m.sender : m.sender?._id;
    return senderId === this.auth.user?._id;
  }
  send() {
    if (!this.draft.trim()) return;
    this.sending = true;
    this.svc.send({ receiver: this.otherId, content: this.draft.trim() }).subscribe({
      next: (m) => { this.messages.push(m); this.draft = ''; this.sending = false; },
      error: (err) => { alert(err.error?.message || 'Erreur envoi'); this.sending = false; }
    });
  }
}
